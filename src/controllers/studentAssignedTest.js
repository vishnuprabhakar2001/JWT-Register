import mongoose from "mongoose";
import ApiError from "../utils/ApiError.js";
import { AssignTest } from "../models/AssignTest.js";
import { Test } from "../models/Test.js";
import { QuestionSummary } from "../models/QuestionSummary.js";
import { StudentTestAttempt } from "../models/StudentTestAttempt.js";
import { OrganisationAdmin } from "../models/OrganisationAdmin.js";
import {
  buildQuestionSnapshot,
  numberQuestions,
  toPublicQuestion,
} from "../utils/questionUtils.js";

const resolveOrgName = async (assignedList, student) => {
  for (const a of assignedList) {
    if (a.organisation_name) return a.organisation_name;
  }
  const adminId = student.organisation_admin_id || student.organisation_id;
  if (adminId && mongoose.Types.ObjectId.isValid(adminId)) {
    const admin = await OrganisationAdmin.findById(adminId);
    if (admin) {
      return admin.organisation_name || admin.name || "";
    }
  }
  return "";
};

export const getStudentAssignedTests = async (req, res) => {
  const student = req.current_student;
  const studentId = String(student._id);
  const orgId = String(student.organisation_id || "");
  const now = new Date();

  const assigned = await AssignTest.find({
    organisation_id: orgId,
    "assigned_students.student_id": studentId,
  }).sort({ created_at: -1 });

  const orgName = await resolveOrgName(assigned, student);

  const items = [];
  let pendingCount = 0;
  let inProgressCount = 0;
  let completedCount = 0;
  let retestRequiredCount = 0;
  let todayCount = 0;
  let upcomingCount = 0;
  let totalAttemptsCount = 0;

  for (const a of assigned) {
    const studentEntry = a.assigned_students.find((s) => s.student_id === studentId);
    const latestAttempt = await StudentTestAttempt.findOne({
      assigned_test_id: String(a._id),
      student_id: studentId,
    }).sort({ attempt_number: -1 });

    const attemptsCount = studentEntry?.attempts_count || (latestAttempt ? latestAttempt.attempt_number : 0);
    const bestPercentage = studentEntry?.best_percentage || (latestAttempt?.percentage || 0);
    const allCorrect = bestPercentage === 100;
    const hasSubmitted = attemptsCount > 0;

    totalAttemptsCount += attemptsCount;

    let progressStatus = "pending";
    if (latestAttempt && latestAttempt.status === "in_progress") {
      progressStatus = "in_progress";
    } else if (hasSubmitted && allCorrect) {
      progressStatus = "completed";
    } else if (hasSubmitted) {
      progressStatus = "retest_required";
    }

    if (progressStatus === "pending") pendingCount++;
    else if (progressStatus === "in_progress") inProgressCount++;
    else if (progressStatus === "completed") completedCount++;
    else if (progressStatus === "retest_required") retestRequiredCount++;

    const retestAvailable = hasSubmitted && !allCorrect;
    const retestMessage = retestAvailable
      ? "Some answers were not correct. Retest is available until all answers are correct."
      : null;

    let scheduleStatus = "available";
    let isToday = false;
    if (a.scheduled_date) {
      const scheduledDt = new Date(`${a.scheduled_date}T${a.scheduled_time || "00:00"}:00`);
      const todayStr = now.toISOString().split("T")[0];
      if (a.scheduled_date === todayStr) {
        isToday = true;
        todayCount++;
      }
      if (now < scheduledDt) {
        scheduleStatus = "upcoming";
        upcomingCount++;
      }
    }

    const canStart = scheduleStatus === "available" && (progressStatus === "pending" || progressStatus === "retest_required");

    const myProgress = {
      status: progressStatus,
      attempt_id: latestAttempt ? String(latestAttempt._id) : null,
      attempt_number: latestAttempt ? latestAttempt.attempt_number : 0,
      attempts_count: attemptsCount,
      started_at: latestAttempt?.started_at || null,
      submitted_at: latestAttempt?.submitted_at || null,
      total_questions: latestAttempt?.total_questions || a.number_of_questions || 0,
      correct_count: latestAttempt?.correct_count || 0,
      wrong_count: latestAttempt?.wrong_count || 0,
      last_percentage: latestAttempt?.percentage || 0,
      best_percentage: bestPercentage,
      result: studentEntry?.result || (allCorrect ? "Pass" : null),
      has_submitted: hasSubmitted,
      all_answers_correct: allCorrect,
      retest_available: retestAvailable,
      retest_message: retestMessage,
      is_perfect_score: progressStatus === "completed",
    };

    items.push({
      _id: String(a._id),
      assigned_test_id: String(a._id),
      test_id: a.test_id,
      test_name: a.test_name || a.test_title || "",
      test_title: a.test_title || a.test_name || "",
      organisation_name: orgName,
      grade_id: a.grade_id,
      grade: a.grade_name || a.grade || "",
      grade_name: a.grade_name || a.grade || "",
      section: a.section || "",
      subject_id: a.subject_id,
      subject_name: a.subject_name || "",
      duration: a.duration,
      scheduled_date: isToday ? "Today" : a.scheduled_date || "",
      scheduled_time: a.scheduled_time || "",
      deadline_at: a.deadline_at,
      schedule_status: scheduleStatus,
      can_start: canStart,
      status: a.status,
      my_status: studentEntry?.status || "assigned",
      my_progress: myProgress,
      attempts_count: attemptsCount,
      best_percentage: bestPercentage,
      result: studentEntry?.result || null,
      latest_attempt_status: latestAttempt ? latestAttempt.status : null,
      latest_score: latestAttempt ? latestAttempt.score : null,
      created_at: a.created_at,
    });
  }

  return res.status(200).json({
    success: true,
    message: "Assigned tests retrieved successfully.",
    total_assigned_test: items.length,
    organisation_name: orgName,
    student: {
      student_id: studentId,
      student_name: student.name,
      student_email: student.email,
      grade: student.grade,
      section: student.section,
    },
    summary: {
      total_assigned_test: items.length,
      pending: pendingCount,
      in_progress: inProgressCount,
      completed: completedCount,
      retest_required: retestRequiredCount,
      today: todayCount,
      upcoming: upcomingCount,
      total_attempts: totalAttemptsCount,
    },
    data: items,
  });
};

export const getStudentAssignedTestDetails = async (req, res) => {
  const { assigned_test_id } = req.params;
  const student = req.current_student;

  if (!mongoose.Types.ObjectId.isValid(assigned_test_id)) {
    throw new ApiError(400, "Invalid Assigned Test ID.");
  }
  const studentId = String(student._id);
  const orgId = String(student.organisation_id || "");

  const assigned = await AssignTest.findOne({
    _id: assigned_test_id,
    organisation_id: orgId,
    "assigned_students.student_id": studentId,
  });
  if (!assigned) {
    throw new ApiError(404, "Assigned test not found for this student.");
  }

  const test = await Test.findById(assigned.test_id);
  if (!test) {
    throw new ApiError(404, "Test definition not found.");
  }

  const orgName = await resolveOrgName([assigned], student);

  const flatQuestions = buildQuestionSnapshot(test.toObject());
  const numbered = numberQuestions(flatQuestions);
  const publicQuestions = numbered.map(toPublicQuestion);

  const studentEntry = assigned.assigned_students.find((s) => s.student_id === studentId);

  const data = {
    assigned_test_id: String(assigned._id),
    test_id: String(test._id),
    test_title: test.test_title || assigned.test_name || "",
    test_name: test.test_title || assigned.test_name || "",
    organisation_name: orgName,
    grade_id: assigned.grade_id,
    grade: assigned.grade_name || assigned.grade || "",
    grade_name: assigned.grade_name || assigned.grade || "",
    section: assigned.section || "",
    subject_id: assigned.subject_id,
    subject_name: assigned.subject_name || "",
    duration: assigned.duration,
    scheduled_date: assigned.scheduled_date,
    scheduled_time: assigned.scheduled_time,
    deadline_at: assigned.deadline_at,
    status: assigned.status,
    my_status: studentEntry?.status || "assigned",
    total_questions: publicQuestions.length,
    questions: publicQuestions,
  };

  return res.status(200).json({
    success: true,
    message: "Assigned test retrieved successfully.",
    organisation_name: orgName,
    data: data,
  });
};

export const getStudentStudySummary = async (req, res) => {
  const { assigned_test_id } = req.params;
  const student = req.current_student;

  if (!mongoose.Types.ObjectId.isValid(assigned_test_id)) {
    throw new ApiError(400, "Invalid Assigned Test ID.");
  }
  const studentId = String(student._id);
  const orgId = String(student.organisation_id || "");

  const assigned = await AssignTest.findOne({
    _id: assigned_test_id,
    organisation_id: orgId,
    "assigned_students.student_id": studentId,
  });
  if (!assigned) {
    throw new ApiError(404, "Assigned test not found for this student.");
  }

  const attempts = await StudentTestAttempt.find({
    student_id: studentId,
    organisation_id: orgId,
    assigned_test_id: String(assigned_test_id),
  });

  const submitted = attempts.filter((a) => a.status === "completed" || a.status === "submitted");
  if (submitted.length === 0) {
    throw new ApiError(
      403,
      "You have not attended this test yet. Please attend the test first. If your answers are not 100% correct, you will get the Study Summary for this test."
    );
  }

  if (submitted.some((a) => a.percentage === 100 || a.is_perfect)) {
    throw new ApiError(
      403,
      "You have answered all questions correctly (100%), so this test is completed and no Study Summary is available for it."
    );
  }

  const now = new Date();
  if (attempts.some((a) => a.status === "in_progress" && (!a.deadline_at || new Date(a.deadline_at) > now))) {
    throw new ApiError(
      403,
      "Your attempt for this test is still in progress. Submit it first. If your answers are not 100% correct, you will get the Study Summary after that."
    );
  }

  const test = await Test.findById(assigned.test_id);
  let studySummary = test?.study_summary;
  if (!studySummary && test?.file_id) {
    const summaryDoc = await QuestionSummary.findOne({ file_id: test.file_id });
    if (summaryDoc && summaryDoc.summary) {
      studySummary = summaryDoc.summary;
    }
  }

  if (!studySummary) {
    throw new ApiError(404, "Study summary is not available for this test.");
  }

  return res.status(200).json({
    success: true,
    message: "Study summary retrieved successfully.",
    data: {
      assigned_test_id: String(assigned_test_id),
      assigned_test_name: assigned.test_name || assigned.test_title || "",
      question_type: test?.question_types || [],
      difficulty_level: test?.difficulty_levels || [],
      study_summary: studySummary,
    },
  });
};
