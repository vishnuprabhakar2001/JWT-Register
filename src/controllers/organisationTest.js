import mongoose from "mongoose";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import { Test } from "../models/Test.js";
import { Question } from "../models/Question.js";
import { QuestionSummary } from "../models/QuestionSummary.js";
import { OrganisationDocument } from "../models/OrganisationDocument.js";
import { AssignTest } from "../models/AssignTest.js";
import { Grade } from "../models/Grade.js";
import { Subject } from "../models/Subject.js";
import { fetchFilePayloads, buildContext } from "../utils/qdrantClient.js";
import {
  QUESTION_TYPES,
  DIFFICULTY_LEVELS,
  resolveQuestionTypes,
  resolveDifficultyLevels,
  resolveLanguage,
  generateAllInOne,
} from "../utils/questionGenerator.js";

function durationLabel(duration) {
  return duration ? `${duration} minutes` : "No time limit";
}

function buildTestResponse(test) {
  const typeNames = test.question_types || [];
  const levels = test.difficulty_levels || [];

  return {
    test_id: String(test._id),
    test_title: test.test_title,
    source_type: "data_source",
    duration: test.duration,
    duration_label: durationLabel(test.duration),
    file_id: test.file_id,
    file_name: test.file_name,
    grade_id: test.grade_id,
    grade: test.grade,
    section: test.section,
    grade_name: test.grade_name || test.grade,
    subject_id: test.subject_id,
    subject_name: test.subject_name,
    organisation_id: test.organisation_id,
    organisation_name: test.organisation_name,
    language: test.language,
    question_types: typeNames,
    difficulty_levels: levels,
    questions_per_type_per_level: test.num_questions,
    num_choices: test.num_choices,
    total_questions: test.total_questions,
    questions_source: test.questions_source,
    counts: test.counts,
    test_summary: {
      source_type: "Data Source",
      number_of_questions: test.total_questions,
      question_types: typeNames,
      duration: durationLabel(test.duration),
      difficulty_level: levels,
      language: test.language,
      grade: test.grade_name || test.grade,
      section: test.section,
      subject_name: test.subject_name,
      document_name: test.file_name,
    },
    questions: test.questions,
    study_summary: test.study_summary,
    created_by: test.created_by,
    created_by_name: test.created_by_name,
    created_by_role: test.created_by_role,
    created_at: test.created_at ? new Date(test.created_at).toISOString() : new Date().toISOString(),
  };
}

function questionBankIsComplete(docs, summaryDoc, { numQuestions, numChoices, language, mcqRequested }) {
  const byKey = {};
  for (const doc of docs) {
    byKey[`${doc.question_type_key}_${doc.difficulty_level}`] = doc;
  }

  for (const key of Object.keys(QUESTION_TYPES)) {
    for (const level of DIFFICULTY_LEVELS) {
      const doc = byKey[`${key}_${level}`];
      if (!doc) return false;
      const questions = doc.questions || [];
      if (questions.length !== numQuestions) return false;
      if (doc.language !== language) return false;
      if (key === "mcq" && mcqRequested && doc.num_choices !== numChoices) return false;
    }
  }

  return Boolean(summaryDoc && summaryDoc.summary && summaryDoc.summary.length > 0);
}

export const createTestFromDataSource = async (req, res) => {
  const payload = req.body || {};
  const currentAdmin = req.current_admin || {};

  const fileId = (payload.file_id || "").trim();
  const testTitle = (payload.test_title || "").trim();

  if (!fileId || !testTitle) {
    throw new ApiError(400, "file_id and test_title are required.");
  }

  const typeKeys = resolveQuestionTypes(payload.question_types);
  const levels = resolveDifficultyLevels(payload.difficulty_levels);
  const language = resolveLanguage(payload.language || "English");
  const numQuestions = parseInt(payload.num_questions || 5, 10);
  const numChoices = parseInt(payload.num_choices || 4, 10);
  const mcqRequested = typeKeys.includes("mcq");

  const adminId = String(currentAdmin._id);
  const orgId = String(currentAdmin.organisation_id || adminId);
  const orgName = String(currentAdmin.organisation_name || "");

  // 1. Fetch document context from Qdrant or MongoDB fallback
  let payloads = [];
  try {
    payloads = await fetchFilePayloads(fileId, adminId);
  } catch (err) {
    console.warn("Qdrant fetch error:", err.message);
  }

  let context = "";
  let docMeta = null;

  if (payloads && payloads.length > 0) {
    context = buildContext(payloads);
    docMeta = payloads[0];
  } else {
    // Fallback to MongoDB OrganisationDocument
    const mongoDoc = await OrganisationDocument.findOne({
      file_id: fileId,
      organisation_admin_id: adminId,
    });
    if (!mongoDoc) {
      throw new ApiError(404, "Document not found for this file_id.");
    }
    context = (mongoDoc.chunks || []).join("\n\n").slice(0, 24000);
    docMeta = {
      grade_id: mongoDoc.grade_id,
      grade: mongoDoc.grade,
      section: mongoDoc.section,
      subject_id: mongoDoc.subject_id,
      subject_name: mongoDoc.subject_name,
      document_name: mongoDoc.document_name,
    };
  }

  if (!context || !context.trim()) {
    throw new ApiError(404, "No content found for this file.");
  }

  // 2. Fetch Grade and Subject details
  let grade = docMeta.grade || "";
  let section = docMeta.section || "";
  let subjectName = docMeta.subject_name || "";

  if (mongoose.Types.ObjectId.isValid(docMeta.grade_id)) {
    const gDoc = await Grade.findById(docMeta.grade_id);
    if (gDoc) {
      grade = gDoc.grade;
      section = gDoc.section || "";
    }
  }

  if (mongoose.Types.ObjectId.isValid(docMeta.subject_id)) {
    const sDoc = await Subject.findById(docMeta.subject_id);
    if (sDoc) {
      subjectName = sDoc.subject_name;
    }
  }

  const fileMeta = {
    file_id: fileId,
    file_name: docMeta.document_name || "document",
    grade_id: String(docMeta.grade_id || ""),
    grade: grade,
    section: section,
    grade_name: grade,
    subject_id: String(docMeta.subject_id || ""),
    subject_name: subjectName,
    organisation_id: orgId,
    organisation_name: orgName,
  };

  // 3. Check MongoDB question bank cache
  const cachedDocs = await Question.find({
    organisation_admin_id: adminId,
    file_id: fileId,
  });

  const cachedSummaryDoc = await QuestionSummary.findOne({
    organisation_admin_id: adminId,
    file_id: fileId,
  });

  const isComplete = questionBankIsComplete(cachedDocs, cachedSummaryDoc, {
    numQuestions,
    numChoices,
    language,
    mcqRequested,
  });

  let questionsSource = "database";
  let byKey = {};
  let studySummary = null;

  if (isComplete) {
    for (const doc of cachedDocs) {
      byKey[`${doc.question_type_key}_${doc.difficulty_level}`] = doc.questions;
    }
    studySummary = cachedSummaryDoc.summary;
  } else {
    // Call OpenAI
    questionsSource = "openai";
    const generated = await generateAllInOne({
      numQuestions,
      numChoices,
      language,
      context,
    });

    const { ok, failed, summary } = generated;
    studySummary = summary;

    // Save to Question collection
    for (const [keyLevel, qList] of Object.entries(ok)) {
      const [typeKey, level] = keyLevel.split("_");
      await Question.findOneAndUpdate(
        {
          organisation_admin_id: adminId,
          file_id: fileId,
          question_type_key: typeKey,
          difficulty_level: level,
        },
        {
          ...fileMeta,
          organisation_admin_id: adminId,
          question_type: QUESTION_TYPES[typeKey],
          question_type_key: typeKey,
          difficulty_level: level,
          language: language,
          num_choices: typeKey === "mcq" ? numChoices : null,
          total_questions: qList.length,
          questions: qList,
        },
        { upsert: true, new: true }
      );
    }

    // Save to QuestionSummary collection
    if (summary && summary.length > 0) {
      await QuestionSummary.findOneAndUpdate(
        {
          organisation_admin_id: adminId,
          file_id: fileId,
        },
        {
          ...fileMeta,
          organisation_admin_id: adminId,
          language: language,
          total_topics: summary.length,
          total_points: summary.reduce((acc, t) => acc + (t.points?.length || 0), 0),
          summary: summary,
        },
        { upsert: true, new: true }
      );
    }

    byKey = ok;

    // Check if requested types/levels succeeded
    for (const tKey of typeKeys) {
      for (const lvl of levels) {
        if (!byKey[`${tKey}_${lvl}`]) {
          const reason = failed[`${tKey}_${lvl}`] || "unknown error";
          throw new ApiError(502, `Question generation failed (${QUESTION_TYPES[tKey]} / ${lvl}): ${reason}. Please send the request again.`);
        }
      }
    }
  }

  // 4. Format requested questions and counts
  const questionsObj = {};
  const countsObj = {};
  let total = 0;

  for (const tKey of typeKeys) {
    const typeName = QUESTION_TYPES[tKey];
    questionsObj[typeName] = {};
    countsObj[typeName] = {};

    for (const lvl of levels) {
      const items = (byKey[`${tKey}_${lvl}`] || []).slice(0, numQuestions);
      questionsObj[typeName][lvl] = items;
      countsObj[typeName][lvl] = items.length;
      total += items.length;
    }
  }

  // 5. Create Test document
  const createdBy = String(currentAdmin.actor_id || adminId);
  const topics = studySummary || [];

  const newTest = await Test.create({
    organisation_admin_id: adminId,
    ...fileMeta,
    test_title: testTitle,
    source_type: "data_source",
    duration: payload.duration ? parseInt(payload.duration, 10) : null,
    language: language,
    question_types: typeKeys.map((k) => QUESTION_TYPES[k]),
    difficulty_levels: levels,
    num_questions: numQuestions,
    num_choices: mcqRequested ? numChoices : null,
    total_questions: total,
    total_marks: total * 2,
    counts: countsObj,
    questions: questionsObj,
    study_summary: topics.length > 0 ? {
      total_topics: topics.length,
      total_points: topics.reduce((acc, t) => acc + (t.points?.length || 0), 0),
      topics: topics,
    } : null,
    questions_source: questionsSource,
    created_by: createdBy,
    created_by_name: currentAdmin.name || currentAdmin.actor_name || "",
    created_by_role: currentAdmin.actor_role || "organisation_admin",
  });

  const responseData = buildTestResponse(newTest);
  return res.status(201).json(new ApiResponse("Test created successfully.", responseData));
};

export const listTests = async (req, res) => {
  const adminId = String(req.current_admin._id);
  const tests = await Test.find({ organisation_admin_id: adminId }).sort({ created_at: -1 });

  const data = tests.map((t) => ({
    test_id: String(t._id),
    test_title: t.test_title,
    file_id: t.file_id,
    file_name: t.file_name,
    grade_id: t.grade_id,
    grade: t.grade,
    section: t.section,
    subject_id: t.subject_id,
    subject_name: t.subject_name,
    num_questions: t.num_questions,
    duration: t.duration,
    created_at: t.created_at,
  }));

  return res.status(200).json(new ApiResponse("Tests fetched successfully.", data));
};

export const getTest = async (req, res) => {
  const { test_id } = req.params;
  const adminId = String(req.current_admin._id);

  if (!mongoose.Types.ObjectId.isValid(test_id)) {
    throw new ApiError(400, "Invalid Test ID.");
  }
  const test = await Test.findOne({ _id: test_id, organisation_admin_id: adminId });
  if (!test) {
    throw new ApiError(404, "Test not found.");
  }

  const data = buildTestResponse(test);
  return res.status(200).json(new ApiResponse("Test fetched successfully.", data));
};

export const deleteTest = async (req, res) => {
  const { test_id } = req.params;
  const adminId = String(req.current_admin._id);

  if (!mongoose.Types.ObjectId.isValid(test_id)) {
    throw new ApiError(400, "Invalid Test ID.");
  }
  const result = await Test.deleteOne({ _id: test_id, organisation_admin_id: adminId });
  if (result.deletedCount === 0) {
    throw new ApiError(404, "Test not found.");
  }

  await AssignTest.deleteMany({ test_id });

  return res.status(200).json(new ApiResponse("Test deleted successfully."));
};

export default {
  createTestFromDataSource,
  listTests,
  getTest,
  deleteTest,
};
