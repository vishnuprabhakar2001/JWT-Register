import mongoose from "mongoose";
import ApiError from "../utils/ApiError.js";
import { AssignTest } from "../models/AssignTest.js";
import { StudentTestAttempt } from "../models/StudentTestAttempt.js";

export const getLiveTestsOverview = async (req, res) => {
  const actor = req.current_user;
  const orgId = String(actor.organisation_id || actor._id);

  const activeTests = await AssignTest.find({
    organisation_id: orgId,
  }).sort({ created_at: -1 });

  let totalActiveParticipants = 0;
  let participantsCompleted = 0;
  let participantsInProgress = 0;

  const liveTests = [];
  for (const a of activeTests) {
    const students = a.assigned_students || [];
    const submitted = students.filter((s) => Number(s.attempts_count || 0) > 0 || s.status === "completed");
    const inProgress = students.filter((s) => s.status === "in_progress");

    totalActiveParticipants += students.length;
    participantsCompleted += submitted.length;
    participantsInProgress += inProgress.length;

    const topScore = submitted.reduce((max, s) => Math.max(max, Number(s.best_percentage || 0)), 0);

    liveTests.push({
      assigned_test_id: String(a._id),
      test_id: a.test_id,
      test_title: a.test_name || a.test_title || "",
      subject_name: a.subject_name || "",
      grade_name: a.grade_name || a.grade || "",
      grade: a.grade_name || a.grade || "",
      section: a.section || "",
      total_students: students.length,
      participated_count: submitted.length,
      in_progress_count: inProgress.length,
      top_score_percentage: topScore,
      scheduled_date: a.scheduled_date || "",
      scheduled_time: a.scheduled_time || "",
      deadline_at: a.deadline_at,
    });
  }

  const data = {
    live_tests_count: liveTests.length,
    total_active_participants: totalActiveParticipants,
    participants_completed: participantsCompleted,
    participants_in_progress: participantsInProgress,
    live_tests: liveTests,
  };

  return res.status(200).json({
    success: true,
    message: "Live tests overview retrieved successfully.",
    ...data,
    data,
  });
};

export const getIndividualLeaderboard = async (req, res) => {
  const { assigned_test_id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(assigned_test_id)) {
    throw new ApiError(400, "Invalid assigned test ID.");
  }

  const assigned = await AssignTest.findById(assigned_test_id);
  if (!assigned) {
    throw new ApiError(404, "Assigned test not found.");
  }

  const attempts = await StudentTestAttempt.find({
    assigned_test_id: String(assigned_test_id),
    status: { $in: ["submitted", "completed"] },
  }).sort({ correct_count: -1, time_taken_seconds: 1 });

  const studentMap = new Map();
  for (const att of attempts) {
    const sId = String(att.student_id);
    const existing = studentMap.get(sId);
    if (!existing || att.percentage > existing.percentage || 
       (att.percentage === existing.percentage && att.time_taken_seconds < existing.time_taken_seconds)) {
      studentMap.set(sId, {
        student_id: sId,
        student_name: att.student_name,
        score: att.score || att.correct_count,
        correct_count: att.correct_count,
        total_questions: att.total_questions,
        percentage: att.percentage,
        time_taken_seconds: att.time_taken_seconds,
        submitted_at: att.submitted_at,
      });
    }
  }

  const ranked = Array.from(studentMap.values()).sort((a, b) => {
    if (b.percentage !== a.percentage) {
      return b.percentage - a.percentage;
    }
    return (a.time_taken_seconds || 0) - (b.time_taken_seconds || 0);
  });

  const leaderboardEntries = ranked.map((item, index) => ({
    rank: index + 1,
    ...item,
  }));

  const students = assigned.assigned_students || [];
  const inProgressCount = students.filter((s) => s.status === "in_progress").length;
  const completedCount = leaderboardEntries.length;
  const pendingCount = Math.max(0, students.length - inProgressCount - completedCount);

  const data = {
    assigned_test_id: String(assigned._id),
    test_title: assigned.test_name || assigned.test_title || "Test",
    test_id: String(assigned.test_id || ""),
    grade_name: assigned.grade_name || assigned.grade || "",
    section: assigned.section || "",
    scheduled_date: assigned.scheduled_date || "",
    scheduled_time: assigned.scheduled_time || "",
    duration_minutes: assigned.duration || 30,
    status: assigned.status || "active",
    total_assigned: students.length,
    in_progress_count: inProgressCount,
    completed_count: completedCount,
    pending_count: pendingCount,
    leaderboard: leaderboardEntries,
  };

  return res.status(200).json({
    success: true,
    message: "Test leaderboard retrieved successfully.",
    ...data,
    data,
  });
};
