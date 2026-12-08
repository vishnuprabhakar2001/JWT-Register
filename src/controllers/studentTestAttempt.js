import mongoose from "mongoose";
import ApiError from "../utils/ApiError.js";
import { AssignTest } from "../models/AssignTest.js";
import { Test } from "../models/Test.js";
import { StudentTestAttempt } from "../models/StudentTestAttempt.js";
import { OrganisationAdmin } from "../models/OrganisationAdmin.js";
import { QuestionSummary } from "../models/QuestionSummary.js";
import { gradeAnswer } from "../utils/answerGrader.js";
import {
  buildQuestionSnapshot,
  numberQuestions,
  shuffledCopy,
  toPublicQuestion,
} from "../utils/questionUtils.js";

const SUBMIT_GRACE_SECONDS = 120;

const formatDate = (val) => {
  if (!val) return null;
  const d = new Date(val);
  if (isNaN(d.getTime())) return null;
  return d.toISOString().split("T")[0];
};

const formatTime = (val) => {
  if (!val) return null;
  const d = new Date(val);
  if (isNaN(d.getTime())) return null;
  let hours = d.getUTCHours();
  const minutes = d.getUTCMinutes();
  const seconds = d.getUTCSeconds();
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  hours = hours ? hours : 12;
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)} ${ampm}`;
};

const formatDuration = (seconds) => {
  if (seconds === null || seconds === undefined) return null;
  const sec = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const remainingSecs = sec % 60;

  const parts = [];
  if (hrs > 0) parts.push(`${hrs} hr`);
  if (mins > 0) parts.push(`${mins} min`);
  if (remainingSecs > 0 || parts.length === 0) parts.push(`${remainingSecs} sec`);
  return parts.join(" ");
};

const resultTitle = (percentage) => {
  if (percentage >= 100) return "Excellent Work!";
  if (percentage >= 75) return "Great Job!";
  if (percentage >= 50) return "Good Effort!";
  return "Keep Practising!";
};

const resolveOrgName = async (assigned, student) => {
  if (assigned && assigned.organisation_name) return assigned.organisation_name;
  const adminId = student.organisation_admin_id || student.organisation_id;
  if (adminId && mongoose.Types.ObjectId.isValid(adminId)) {
    const admin = await OrganisationAdmin.findById(adminId);
    if (admin) return admin.organisation_name || admin.name || "";
  }
  return "";
};

export const startTest = async (assignedTestId, student, attemptType = "original") => {
  if (!mongoose.Types.ObjectId.isValid(assignedTestId)) {
    throw new ApiError(400, "Invalid Assigned Test ID.");
  }
  const studentId = String(student._id);
  const orgId = String(student.organisation_id || "");
  const normalizedAttemptType = attemptType === "retest" ? "retest" : "original";

  const assigned = await AssignTest.findOne({
    _id: assignedTestId,
    organisation_id: orgId,
    "assigned_students.student_id": studentId,
  });
  if (!assigned) {
    throw new ApiError(404, "Test is not assigned to you.");
  }

  const now = new Date();
  if (assigned.deadline_at && new Date(assigned.deadline_at) < now) {
    throw new ApiError(400, "The deadline for this test has already passed.");
  }

  if (normalizedAttemptType === "original" && assigned.scheduled_date) {
    const scheduledDt = new Date(`${assigned.scheduled_date}T${assigned.scheduled_time || "00:00"}:00`);
    if (now < scheduledDt) {
      throw new ApiError(403, "The test has not started yet. Please wait until the scheduled time.");
    }
  }

  const test = await Test.findById(assigned.test_id);
  if (!test) {
    throw new ApiError(404, "Test definition not found.");
  }

  const orgName = await resolveOrgName(assigned, student);

  if (normalizedAttemptType === "retest") {
    const originalAttempt = await StudentTestAttempt.findOne({
      assigned_test_id: assignedTestId,
      student_id: studentId,
      status: { $in: ["completed", "submitted"] },
      $or: [{ attempt_type: "original" }, { attempt_type: "test" }, { attempt_type: { $exists: false } }],
    });
    if (!originalAttempt) {
      throw new ApiError(400, "Original test attempt must be submitted before starting a retest.");
    }
  } else if (normalizedAttemptType === "original") {
    const alreadySubmitted = await StudentTestAttempt.findOne({
      assigned_test_id: assignedTestId,
      student_id: studentId,
      status: { $in: ["completed", "submitted"] },
      $or: [{ attempt_type: "original" }, { attempt_type: "test" }, { attempt_type: { $exists: false } }],
    });
    if (alreadySubmitted) {
      throw new ApiError(409, "The Main Test has already been submitted. Start a retest for practice.");
    }
  }

  // Check for existing active attempt (resume)
  let activeAttempt = await StudentTestAttempt.findOne({
    assigned_test_id: assignedTestId,
    student_id: studentId,
    attempt_type: { $in: [normalizedAttemptType, attemptType] },
    status: "in_progress",
  });

  let resumed = false;
  if (activeAttempt) {
    if (activeAttempt.deadline_at && new Date(activeAttempt.deadline_at) < now) {
      activeAttempt.status = "not_submitted";
      await activeAttempt.save();
      activeAttempt = null;
    } else {
      resumed = true;
    }
  }

  let attempt = activeAttempt;
  let questionsSnapshot = [];

  if (resumed && attempt) {
    questionsSnapshot = attempt.questions || [];
  } else {
    // Determine attempt number
    const count = await StudentTestAttempt.countDocuments({
      assigned_test_id: assignedTestId,
      student_id: studentId,
    });
    const attemptNumber = count + 1;

    const flatQuestions = buildQuestionSnapshot(test.toObject());
    const processedQuestions =
      normalizedAttemptType === "retest"
        ? numberQuestions(shuffledCopy(flatQuestions))
        : numberQuestions(flatQuestions);
    questionsSnapshot = processedQuestions;

    const durationMinutes = assigned.duration || test.duration || 30;
    const deadlineAt = new Date(now.getTime() + durationMinutes * 60 * 1000);

    attempt = await StudentTestAttempt.create({
      assigned_test_id: assignedTestId,
      test_id: String(test._id),
      student_id: studentId,
      student_name: student.name,
      student_email: student.email,
      organisation_id: orgId,
      attempt_number: attemptNumber,
      attempt_type: normalizedAttemptType,
      duration_minutes: durationMinutes,
      started_at: now,
      deadline_at: deadlineAt,
      status: "in_progress",
      questions: questionsSnapshot,
      answers: {},
      current_answers: {},
    });

    // Update student progress in assignment
    await AssignTest.updateOne(
      { _id: assignedTestId, "assigned_students.student_id": studentId },
      {
        $set: {
          "assigned_students.$.status": "in_progress",
          "assigned_students.$.attempt_id": String(attempt._id),
          "assigned_students.$.started_at": now,
        },
      }
    );
  }

  const deadline = attempt.deadline_at ? new Date(attempt.deadline_at) : null;
  const remainingSeconds = deadline ? Math.max(0, Math.floor((deadline.getTime() - now.getTime()) / 1000)) : null;
  const publicQuestions = questionsSnapshot.map(toPublicQuestion);

  const byType = {};
  const byLevel = {};
  for (const q of questionsSnapshot) {
    if (q.question_type) byType[q.question_type] = (byType[q.question_type] || 0) + 1;
    if (q.difficulty_level) byLevel[q.difficulty_level] = (byLevel[q.difficulty_level] || 0) + 1;
  }
  const overview = {
    total_questions: questionsSnapshot.length,
    by_question_type: byType,
    by_difficulty_level: byLevel,
  };

  const responsePayload = {
    success: true,
    message: resumed ? "Test resumed successfully." : "Test started successfully.",
    attempt_id: String(attempt._id),
    attempt_number: attempt.attempt_number,
    is_retest: attempt.attempt_type === "retest",
    attempt_type: attempt.attempt_type || "original",
    resumed,
    assigned_test_id: String(attempt.assigned_test_id),
    test_id: String(attempt.test_id),
    test_name: assigned.test_name || assigned.test_title || "",
    subject_name: test.subject_name || assigned.subject_name || "",
    organisation_name: orgName,
    grade_name: assigned.grade_name || assigned.grade || "",
    section: assigned.section || "",
    question_type: test.question_types || [],
    difficulty_levels: test.difficulty_levels || [],
    language: test.language || "",
    total_questions: overview.total_questions,
    questions_summary: overview,
    duration_minutes: attempt.duration_minutes,
    started_at: attempt.started_at ? new Date(attempt.started_at).toISOString() : new Date().toISOString(),
    deadline_at: deadline ? deadline.toISOString() : null,
    remaining_seconds: remainingSeconds,
    current_answers: attempt.current_answers || attempt.answers || {},
    questions: publicQuestions,
  };

  responsePayload.data = { ...responsePayload };
  return responsePayload;
};

export const submitTest = async (attemptId, payload, student) => {
  if (!mongoose.Types.ObjectId.isValid(attemptId)) {
    throw new ApiError(400, "Invalid Attempt ID.");
  }
  const studentId = String(student._id);

  const attempt = await StudentTestAttempt.findOne({
    _id: attemptId,
    student_id: studentId,
  });
  if (!attempt) {
    throw new ApiError(404, "Attempt not found.");
  }

  const test = await Test.findById(attempt.test_id);
  const assigned = await AssignTest.findById(attempt.assigned_test_id);

  if (attempt.status === "completed" || attempt.status === "submitted") {
    const allCorrect = attempt.percentage === 100;
    const retestAvailable = !allCorrect;
    const resp = {
      success: true,
      message: "This test was already submitted.",
      result_title: resultTitle(attempt.percentage || 0),
      student_name: student.name || attempt.student_name,
      attempt_id: String(attempt._id),
      attempt_number: attempt.attempt_number,
      assigned_test_id: String(attempt.assigned_test_id),
      test_name: test?.test_title || assigned?.test_name || "",
      completed_date: formatDate(attempt.submitted_at),
      completed_time: formatTime(attempt.submitted_at),
      percentage: Number(attempt.percentage || 0),
      correct_answers: `${attempt.correct_count || 0}/${attempt.total_questions || (attempt.questions ? attempt.questions.length : 0)}`,
      correct_count: Number(attempt.correct_count || 0),
      wrong_count: Number(attempt.wrong_count || 0),
      total_questions: Number(attempt.total_questions || (attempt.questions ? attempt.questions.length : 0)),
      time_taken: formatDuration(attempt.time_taken_seconds),
      time_taken_seconds: attempt.time_taken_seconds,
      all_answers_correct: allCorrect,
      retest_available: retestAvailable,
      wrong_questions: [],
      study_summary: test?.study_summary || null,
      evaluation: attempt.evaluation || attempt.results || [],
    };
    resp.data = { ...resp };
    return resp;
  }

  const now = new Date();
  const questionsSnapshot = attempt.questions || [];

  // Parse answers from payload
  const incomingAnswers = Array.isArray(payload?.answers)
    ? payload.answers
    : payload?.answers && typeof payload.answers === "object"
    ? Object.entries(payload.answers).map(([qid, ans]) => ({ question_id: qid, answer: ans }))
    : [];

  const answersMap = {};
  for (const item of incomingAnswers) {
    if (item && item.question_id) {
      answersMap[String(item.question_id)] = item.answer;
    }
  }

  const evaluation = [];
  let correctCount = 0;

  for (const q of questionsSnapshot) {
    const qid = String(q.question_id);
    const studentAnswer = answersMap[qid] !== undefined ? answersMap[qid] : (attempt.current_answers ? attempt.current_answers[qid] : null);
    const graded = gradeAnswer(q, studentAnswer);

    if (graded.is_correct) {
      correctCount++;
    }

    evaluation.push({
      question_no: q.question_no,
      question_id: q.question_id,
      question_type: q.question_type,
      difficulty_level: q.difficulty_level,
      question: q.question,
      options: q.options || [],
      your_answer: studentAnswer,
      answered: graded.answered,
      is_correct: graded.is_correct,
      match_score: graded.match_score,
      correct_answer: q.correct_answer,
    });
  }

  const totalQuestions = questionsSnapshot.length;
  const wrongCount = totalQuestions - correctCount;
  const percentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 10000) / 100 : 0;
  const allCorrect = totalQuestions > 0 && correctCount === totalQuestions;
  const retestAvailable = !allCorrect;

  const startedAt = attempt.started_at ? new Date(attempt.started_at) : now;
  let timeTaken = Math.max(0, Math.floor((now.getTime() - startedAt.getTime()) / 1000));
  if (attempt.duration_minutes) {
    timeTaken = Math.min(timeTaken, attempt.duration_minutes * 60);
  }

  attempt.status = "submitted";
  attempt.submitted_at = now;
  attempt.time_taken_seconds = timeTaken;
  attempt.correct_count = correctCount;
  attempt.wrong_count = wrongCount;
  attempt.total_questions = totalQuestions;
  attempt.percentage = percentage;
  attempt.is_perfect = allCorrect;
  attempt.current_answers = answersMap;
  attempt.answers = answersMap;
  attempt.evaluation = evaluation;
  attempt.results = evaluation;

  await attempt.save();

  // Update assignment summary
  if (assigned) {
    const studentIdx = assigned.assigned_students.findIndex((s) => s.student_id === studentId);
    if (studentIdx !== -1) {
      const entry = assigned.assigned_students[studentIdx];
      entry.attempts_count = (entry.attempts_count || 0) + 1;
      entry.best_percentage = Math.max(entry.best_percentage || 0, percentage);
      entry.status = "completed";
      entry.result = allCorrect ? "Pass" : percentage >= 50 ? "Pass" : "Fail";
      entry.submitted_at = now;
      assigned.markModified("assigned_students");
      await assigned.save();
    }
  }

  const wrongQuestions = evaluation.filter((e) => !e.is_correct);

  let studySummary = test?.study_summary;
  if (!studySummary && test?.file_id) {
    const summaryDoc = await QuestionSummary.findOne({ file_id: test.file_id });
    if (summaryDoc && summaryDoc.summary) {
      studySummary = summaryDoc.summary;
    }
  }

  const message = allCorrect
    ? "Test submitted successfully. All answers are correct."
    : retestAvailable
    ? "Test submitted successfully. Some answers are incorrect - a retest is available."
    : "Test submitted successfully.";

  const resp = {
    success: true,
    message,
    result_title: resultTitle(percentage),
    student_name: student.name || attempt.student_name,
    attempt_id: String(attempt._id),
    attempt_number: attempt.attempt_number,
    assigned_test_id: String(attempt.assigned_test_id),
    test_name: test?.test_title || assigned?.test_name || "",
    completed_date: formatDate(now),
    completed_time: formatTime(now),
    percentage,
    correct_answers: `${correctCount}/${totalQuestions}`,
    correct_count: correctCount,
    wrong_count: wrongCount,
    total_questions: totalQuestions,
    duration: formatDuration(timeTaken),
    time_taken: formatDuration(timeTaken),
    time_taken_seconds: timeTaken,
    all_answers_correct: allCorrect,
    retest_available: retestAvailable,
    wrong_questions: retestAvailable ? wrongQuestions : [],
    study_summary: retestAvailable ? studySummary : null,
    evaluation,
  };

  resp.data = { ...resp };
  return resp;
};

export const startStudentTest = async (req, res) => {
  const result = await startTest(
    req.params.assigned_test_id,
    req.current_student,
    "original"
  );
  return res.status(200).json(result);
};

export const startStudentRetest = async (req, res) => {
  const result = await startTest(
    req.params.assigned_test_id,
    req.current_student,
    "retest"
  );
  return res.status(200).json(result);
};

export const submitStudentTest = async (req, res) => {
  const result = await submitTest(
    req.params.attempt_id,
    req.body,
    req.current_student
  );
  return res.status(200).json(result);
};

export const getStudentTestHistory = async (req, res) => {
  const student = req.current_student;
  const studentId = String(student._id);
  const orgId = String(student.organisation_id || "");

  const attempts = await StudentTestAttempt.find({
    student_id: studentId,
  }).sort({ submitted_at: -1, started_at: -1 });

  const assignedTests = await AssignTest.find({
    organisation_id: orgId,
    "assigned_students.student_id": studentId,
  });

  const subjectMap = {};
  let totalCompletedTests = 0;
  let retestAvailableTests = 0;

  for (const a of assignedTests) {
    const sEntry = a.assigned_students.find((s) => s.student_id === studentId);
    const subKey = a.subject_id || a.subject_name || "General";

    if (!subjectMap[subKey]) {
      subjectMap[subKey] = {
        subject_id: a.subject_id || null,
        subject_name: a.subject_name || "General",
        total_assigned_tests: 0,
        attempted_tests: 0,
        completed_tests: 0,
        total_attempts: 0,
        retests_taken: 0,
        test_percentages: [],
        last_attended_at: null,
      };
    }

    const sub = subjectMap[subKey];
    sub.total_assigned_tests += 1;

    const attemptsCount = sEntry?.attempts_count || 0;
    if (attemptsCount > 0) {
      sub.attempted_tests += 1;
      sub.total_attempts += attemptsCount;
      sub.retests_taken += Math.max(0, attemptsCount - 1);

      if (sEntry.best_percentage !== undefined && sEntry.best_percentage !== null) {
        sub.test_percentages.push(sEntry.best_percentage);
      }

      if (sEntry.best_percentage === 100) {
        sub.completed_tests += 1;
        totalCompletedTests += 1;
      } else {
        retestAvailableTests += 1;
      }

      if (sEntry.submitted_at) {
        const subDate = new Date(sEntry.submitted_at);
        if (!sub.last_attended_at || subDate > sub.last_attended_at) {
          sub.last_attended_at = subDate;
        }
      }
    }
  }

  const subjectPerformance = Object.values(subjectMap).map((sub) => {
    const avgPct =
      sub.test_percentages.length > 0
        ? Math.round(
            (sub.test_percentages.reduce((sum, v) => sum + v, 0) / sub.test_percentages.length) * 100
          ) / 100
        : null;

    return {
      subject_id: sub.subject_id,
      subject_name: sub.subject_name,
      average_score_percentage: avgPct,
      total_assigned_tests: sub.total_assigned_tests,
      attempted_tests: sub.attempted_tests,
      completed_tests: sub.completed_tests,
      total_attempts: sub.total_attempts,
      retests_taken: sub.retests_taken,
      last_attended_date: formatDate(sub.last_attended_at),
      last_attended_time: formatTime(sub.last_attended_at),
      message: sub.attempted_tests > 0 ? null : "No completed assessment yet.",
    };
  });

  const scoredSubjects = subjectPerformance.filter((s) => s.average_score_percentage !== null);
  const overallAvg =
    scoredSubjects.length > 0
      ? Math.round(
          (scoredSubjects.reduce((sum, s) => sum + s.average_score_percentage, 0) / scoredSubjects.length) * 100
        ) / 100
      : null;

  let bestSubject = null;
  let lowestSubject = null;
  if (scoredSubjects.length > 0) {
    const sortedByPct = [...scoredSubjects].sort(
      (a, b) => b.average_score_percentage - a.average_score_percentage
    );
    bestSubject = {
      subject_id: sortedByPct[0].subject_id,
      subject_name: sortedByPct[0].subject_name,
      percentage: sortedByPct[0].average_score_percentage,
    };
    lowestSubject = {
      subject_id: sortedByPct[sortedByPct.length - 1].subject_id,
      subject_name: sortedByPct[sortedByPct.length - 1].subject_name,
      percentage: sortedByPct[sortedByPct.length - 1].average_score_percentage,
    };
  }

  const summary = {
    average_score_percentage: overallAvg,
    completed_tests: totalCompletedTests,
    total_attempts: attempts.length,
    total_subjects: Object.keys(subjectMap).length,
    retest_available_tests: retestAvailableTests,
    total_assigned_tests: assignedTests.length,
  };

  const responsePayload = {
    success: true,
    message: "Test history retrieved successfully.",
    student: {
      student_id: studentId,
      student_name: student.name,
      student_email: student.email,
    },
    summary,
    best_subject: bestSubject,
    lowest_subject: lowestSubject,
    subject_performance: subjectPerformance,
  };

  responsePayload.data = { ...responsePayload };
  return res.status(200).json(responsePayload);
};
