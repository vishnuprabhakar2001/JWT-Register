import mongoose from "mongoose";
import ApiError from "../utils/ApiError.js";
import { AssignTest } from "../models/AssignTest.js";
import { Subject } from "../models/Subject.js";
import { StudentTestAttempt } from "../models/StudentTestAttempt.js";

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

const buildPerformance = (attempts) => {
  if (!attempts || attempts.length === 0) {
    return {
      status: null,
      message: "This test has not been attempted yet.",
      percentage_points: null,
    };
  }

  const latest = attempts[attempts.length - 1].percentage || 0;
  const previous = attempts.length > 1 ? attempts[attempts.length - 2].percentage || 0 : null;
  const points = previous !== null ? Math.round(Math.abs(latest - previous) * 100) / 100 : null;

  if (latest >= 100) {
    return {
      status: "Excellent",
      message: "All answers are correct. Excellent score in this attempt.",
      percentage_points: points,
    };
  }

  if (previous === null) {
    return { status: null, message: null, percentage_points: null };
  }

  if (latest > previous) {
    return {
      status: "Improving",
      message: "Performance has improved compared to the previous attempt.",
      percentage_points: points,
    };
  } else if (latest < previous) {
    return {
      status: "Needs improvement",
      message: "Score was lower than the previous attempt. More practice is recommended.",
      percentage_points: points,
    };
  } else {
    return {
      status: "No Change",
      message: "Same score as the previous attempt.",
      percentage_points: points,
    };
  }
};

export const getSubjectAttemptResults = async (req, res) => {
  const { subject_id } = req.params;
  const student = req.current_student;

  if (!mongoose.Types.ObjectId.isValid(subject_id)) {
    throw new ApiError(400, "Invalid Subject ID.");
  }
  const studentId = String(student._id);
  const orgId = String(student.organisation_id || "");

  const subject = await Subject.findById(subject_id);
  const subjectName = subject?.subject_name || subject?.name || "Subject";

  // Find all assigned tests for this subject
  const assignedTests = await AssignTest.find({
    organisation_id: orgId,
    subject_id,
    "assigned_students.student_id": studentId,
  });

  const assignedTestIds = assignedTests.map((a) => String(a._id));
  const attempts = await StudentTestAttempt.find({
    assigned_test_id: { $in: assignedTestIds },
    student_id: studentId,
    status: { $in: ["submitted", "completed"] },
  }).sort({ submitted_at: 1, attempt_number: 1 });

  const attemptsByAssignment = {};
  for (const att of attempts) {
    const aId = String(att.assigned_test_id);
    if (!attemptsByAssignment[aId]) attemptsByAssignment[aId] = [];
    attemptsByAssignment[aId].push(att);
  }

  const tests = [];
  let totalScoreSum = 0;
  let scoredTestCount = 0;
  let totalAttempts = 0;
  let totalRetests = 0;
  let completedCount = 0;

  for (const a of assignedTests) {
    const aId = String(a._id);
    const attList = attemptsByAssignment[aId] || [];

    const isAttempted = attList.length > 0;
    const isCompleted = attList.some((att) => att.percentage === 100 || att.is_perfect);
    if (isCompleted) completedCount++;

    totalAttempts += attList.length;
    totalRetests += Math.max(0, attList.length - 1);

    const latestAttempt = isAttempted ? attList[attList.length - 1] : null;
    if (latestAttempt) {
      totalScoreSum += latestAttempt.percentage;
      scoredTestCount++;
    }

    const attemptItems = attList.map((att, idx) => {
      const pos = idx + 1;
      const isOriginal = pos === 1;
      const totalQ = att.total_questions || (att.correct_count + (att.wrong_count || 0));
      return {
        attempt_id: String(att._id),
        attempt_number: pos,
        attempt_label: isOriginal ? "Original" : "Retest",
        is_retest: !isOriginal,
        retest_number: isOriginal ? null : pos - 1,
        percentage: Number(att.percentage || 0),
        marks: `${Math.round(att.percentage || 0)} %`,
        correct_answers: `${att.correct_count || 0}/${totalQ}`,
        correct_count: Number(att.correct_count || 0),
        wrong_count: Number(att.wrong_count || 0),
        total_questions: totalQ,
        submitted_at: att.submitted_at ? new Date(att.submitted_at).toISOString() : null,
        submitted_date: formatDate(att.submitted_at),
        submitted_time: formatTime(att.submitted_at),
        time_taken: formatDuration(att.time_taken_seconds),
        time_taken_seconds: att.time_taken_seconds,
      };
    });

    tests.push({
      assigned_test_id: aId,
      test_id: String(a.test_id || ""),
      test_name: a.test_name || a.test_title || "",
      is_attempted: isAttempted,
      is_completed: isCompleted,
      total_attempts: attList.length,
      retests_taken: Math.max(0, attList.length - 1),
      latest_percentage: latestAttempt ? latestAttempt.percentage : null,
      performance: buildPerformance(attList),
      attempts: attemptItems,
    });
  }

  const avgPct = scoredTestCount > 0 ? Math.round((totalScoreSum / scoredTestCount) * 100) / 100 : null;

  const summary = {
    subject_id,
    subject_name: subjectName,
    average_score_percentage: avgPct,
    total_assigned_tests: assignedTests.length,
    attempted_tests: scoredTestCount,
    completed_tests: completedCount,
    total_attempts: totalAttempts,
    total_retests: totalRetests,
    message: scoredTestCount > 0 ? null : "No completed assessment yet.",
  };

  const responsePayload = {
    success: true,
    message: "Subject result retrieved successfully.",
    student: {
      student_id: studentId,
      student_name: student.name,
    },
    subject: summary,
    tests,
  };

  responsePayload.data = { ...responsePayload };
  return res.status(200).json(responsePayload);
};
