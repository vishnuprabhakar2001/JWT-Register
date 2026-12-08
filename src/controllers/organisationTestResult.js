import mongoose from "mongoose";
import ApiError from "../utils/ApiError.js";
import { AssignTest } from "../models/AssignTest.js";
import { StudentTestAttempt } from "../models/StudentTestAttempt.js";

const lastFour = (val) => String(val || "").slice(-4);

const average = (arr) => {
  if (!arr || arr.length === 0) return 0.0;
  const sum = arr.reduce((acc, curr) => acc + curr, 0);
  return Math.round((sum / arr.length) * 100) / 100;
};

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

export const getAllTestResults = async (req, res) => {
  const currentAdmin = req.current_admin;
  const adminId = String(currentAdmin._id);
  const orgId = String(currentAdmin.organisation_id || adminId);

  const filter = {
    organisation_admin_id: adminId,
  };
  if (currentAdmin.organisation_id) {
    filter.organisation_id = orgId;
  }

  const assigned = await AssignTest.find(filter).sort({ created_at: -1, _id: -1 });

  const rows = [];
  const allScores = [];

  for (const assignment of assigned) {
    const students = assignment.assigned_students || [];

    const submitted = students.filter(
      (s) => Number(s.attempts_count || 0) > 0 || s.status === "completed" || s.submitted_at
    );

    const scores = [];
    let lastSubmitted = null;

    for (const s of submitted) {
      if (s.best_percentage !== undefined && s.best_percentage !== null) {
        scores.push(Number(s.best_percentage));
        allScores.push(Number(s.best_percentage));
      }
      if (s.submitted_at) {
        const subDate = new Date(s.submitted_at);
        if (!lastSubmitted || subDate > lastSubmitted) {
          lastSubmitted = subDate;
        }
      }
    }

    rows.push({
      assigned_test_id: String(assignment._id),
      test_id: lastFour(assignment.test_id),
      test_name: assignment.test_name || assignment.test_title || "",
      grade_name: assignment.grade_name || assignment.grade || "",
      section: assignment.section || "",
      scheduled_date: assignment.scheduled_date || "",
      scheduled_time: assignment.scheduled_time || "",
      test_submitted_date: formatDate(lastSubmitted),
      test_submitted_time: formatTime(lastSubmitted),
      total_assigned_students: students.length,
      completed_students: submitted.length,
      pending_students: students.length - submitted.length,
      average_score: average(scores),
    });
  }

  return res.status(200).json({
    success: true,
    message: "Test results retrieved successfully.",
    total_tests: rows.length,
    overall_average_score: average(allScores),
    data: rows,
  });
};

export const getAssignedTestResult = async (req, res) => {
  const { assigned_test_id } = req.params;
  const currentAdmin = req.current_admin;

  if (!mongoose.Types.ObjectId.isValid(assigned_test_id)) {
    throw new ApiError(400, "Invalid assigned test ID.");
  }
  const adminId = String(currentAdmin._id);
  const orgId = String(currentAdmin.organisation_id || adminId);

  const filter = {
    _id: assigned_test_id,
    organisation_admin_id: adminId,
  };
  if (currentAdmin.organisation_id) {
    filter.organisation_id = orgId;
  }

  const assignment = await AssignTest.findOne(filter);
  if (!assignment) {
    throw new ApiError(404, "Assigned test not found.");
  }

  const attempts = await StudentTestAttempt.find({
    assigned_test_id: String(assigned_test_id),
    status: { $in: ["submitted", "completed"] },
  }).select("-questions -evaluation").lean();

  const best = {};
  const attemptsCount = {};

  for (const attempt of attempts) {
    const key = String(attempt.student_id);
    attemptsCount[key] = (attemptsCount[key] || 0) + 1;

    const correctCount = Number(attempt.correct_count || attempt.correct_answers_count || 0);
    const timeTaken = Number(attempt.time_taken_seconds || 0);

    const currentBest = best[key];
    if (!currentBest) {
      best[key] = { ...attempt, correct_count: correctCount, time_taken_seconds: timeTaken };
    } else {
      const curCorrect = Number(currentBest.correct_count);
      const curTime = Number(currentBest.time_taken_seconds);
      if (correctCount > curCorrect || (correctCount === curCorrect && timeTaken < curTime)) {
        best[key] = { ...attempt, correct_count: correctCount, time_taken_seconds: timeTaken };
      }
    }
  }

  const students = assignment.assigned_students || [];
  const completedRows = [];
  const waitingRows = [];

  for (const student of students) {
    const studentId = String(student.student_id);
    const attempt = best[studentId];
    if (attempt) {
      completedRows.push({ student, attempt });
    } else {
      waitingRows.push(student);
    }
  }

  // highest score first, then the faster student
  completedRows.sort((a, b) => {
    if (b.attempt.correct_count !== a.attempt.correct_count) {
      return b.attempt.correct_count - a.attempt.correct_count;
    }
    return (a.attempt.time_taken_seconds || 0) - (b.attempt.time_taken_seconds || 0);
  });

  const ranking = [];
  let previousScore = null;
  let previousRank = 0;

  for (let i = 0; i < completedRows.length; i++) {
    const position = i + 1;
    const { student, attempt } = completedRows[i];
    const score = attempt.correct_count;
    const rank = score === previousScore ? previousRank : position;
    previousScore = score;
    previousRank = rank;

    const totalQuestions = attempt.total_questions || (attempt.correct_count + (attempt.wrong_count || 0));
    ranking.push({
      rank,
      participant_name: student.student_name || student.name || "",
      student_id: lastFour(student.student_id),
      score: `${attempt.correct_count}/${totalQuestions}`,
      percentage: Number(attempt.percentage || 0),
      attempts_taken: attemptsCount[String(student.student_id)] || 1,
      completion_status: "Completed",
      all_answers_correct: Boolean(attempt.is_perfect),
      completion_time: formatDuration(attempt.time_taken_seconds),
      completed_date: formatDate(attempt.submitted_at),
      completed_at: formatTime(attempt.submitted_at),
    });
  }

  for (const student of waitingRows) {
    ranking.push({
      rank: null,
      participant_name: student.student_name || student.name || "",
      student_id: lastFour(student.student_id),
      score: null,
      percentage: null,
      attempts_taken: 0,
      completion_status: student.status === "in_progress" ? "In Progress" : "Not Started",
      all_answers_correct: false,
      completion_time: null,
      completed_date: null,
      completed_at: null,
    });
  }

  const percentages = completedRows.map((pair) => Number(pair.attempt.percentage || 0));
  const top = completedRows.length > 0 ? completedRows[0].attempt : null;

  return res.status(200).json({
    success: true,
    message: "Student test results retrieved successfully.",
    test_name: assignment.test_name || assignment.test_title || "",
    test_id: lastFour(assignment.test_id),
    assigned_test_id: String(assigned_test_id),
    grade_name: assignment.grade_name || assignment.grade || "",
    section: assignment.section || "",
    total_participant: students.length,
    completed_participant: completedRows.length,
    average_score: average(percentages),
    highest_score: top
      ? {
          percentage: Number(top.percentage || 0),
          score: `${top.correct_count}/${top.total_questions || top.correct_count + (top.wrong_count || 0)}`,
        }
      : null,
    rankings: ranking,
  });
};
