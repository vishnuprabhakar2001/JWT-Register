import ApiResponse from "../utils/ApiResponse.js";
import { User } from "../models/user.js";
import { Grade } from "../models/Grade.js";
import { Subject } from "../models/Subject.js";
import { Test } from "../models/Test.js";
import { AssignTest } from "../models/AssignTest.js";
import { StudentTestAttempt } from "../models/StudentTestAttempt.js";
import { Material } from "../models/Material.js";
import { Reel } from "../models/Reel.js";
import { OrganisationDocument } from "../models/OrganisationDocument.js";

export const getOrganisationDashboard = async (req, res) => {
  const currentAdmin = req.current_admin;
  const adminId = String(currentAdmin._id);
  const orgId = String(currentAdmin.organisation_id || adminId);

  const days = parseInt(req.body?.last_days || 30, 10);
  const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const now = new Date();

  const [
    totalStudents,
    totalGrades,
    totalSubjects,
    totalTests,
    totalAssignedTests,
    totalMaterials,
    totalReels,
    totalDataSources,
    attempts,
    assignedTestsList,
  ] = await Promise.all([
    User.countDocuments({ organisation_id: orgId, role: "student", status: "active" }),
    Grade.countDocuments({ $or: [{ created_by: adminId }, { created_by: currentAdmin._id }] }),
    Subject.countDocuments({ $or: [{ created_by: adminId }, { created_by: currentAdmin._id }] }),
    Test.countDocuments({ organisation_admin_id: adminId }),
    AssignTest.countDocuments({ organisation_admin_id: adminId }),
    Material.countDocuments({ organisation_admin_id: adminId }),
    Reel.countDocuments({ organisation_admin_id: adminId }),
    OrganisationDocument.countDocuments({ organisation_admin_id: adminId }),
    StudentTestAttempt.find({
      submitted_at: { $gte: cutoffDate },
      status: "completed",
    }),
    AssignTest.find({
      organisation_admin_id: adminId,
    }).sort({ created_at: -1 }),
  ]);

  let activeCount = 0;
  let upcomingCount = 0;
  let completedCount = 0;
  let startedAssigned = 0;
  let startedCompleted = 0;
  const startedScores = [];

  const assignedTestRows = [];
  for (const a of assignedTestsList) {
    const students = a.assigned_students || [];
    const completed = students.filter((s) => s.status === "completed" || (s.attempts_count && s.attempts_count > 0));
    const scores = completed
      .map((s) => parseFloat(s.best_percentage || 0))
      .filter((sc) => !isNaN(sc));

    let status = "scheduled";
    const schedDate = a.scheduled_date ? new Date(`${a.scheduled_date}T${a.scheduled_time || "00:00"}:00Z`) : null;
    if (schedDate && schedDate > now) {
      status = "scheduled";
      upcomingCount++;
    } else if (a.status === "completed" || (students.length > 0 && completed.length === students.length)) {
      status = "completed";
      completedCount++;
    } else {
      status = "active";
      activeCount++;
    }

    if (status !== "scheduled") {
      startedAssigned += students.length;
      startedCompleted += completed.length;
      startedScores.push(...scores);
    }

    const avgScore = scores.length > 0 ? (scores.reduce((sum, val) => sum + val, 0) / scores.length).toFixed(1) + "%" : "0.0%";

    assignedTestRows.push({
      assigned_test_id: String(a._id),
      test_name: a.test_title || a.test_name,
      scheduled_date: a.scheduled_date,
      scheduled_time: a.scheduled_time,
      total_assigned_students: students.length,
      completed_students: completed.length,
      not_appeared_students: students.length - completed.length,
      average_score: avgScore,
      status,
    });
  }

  const totalAttempts = attempts.length;
  const passedAttempts = attempts.filter((a) => a.passed).length;
  const avgAttemptScore =
    totalAttempts > 0
      ? attempts.reduce((sum, a) => sum + (a.percentage || 0), 0) / totalAttempts
      : 0;

  const completionRate = startedAssigned > 0 ? ((startedCompleted / startedAssigned) * 100).toFixed(1) + "%" : "0.0%";
  const avgOverallScore = startedScores.length > 0 ? ((startedScores.reduce((a, b) => a + b, 0) / startedScores.length)).toFixed(1) + "%" : "0.0%";

  const data = {
    period: {
      last_days: days,
      label: `Last ${days} days`,
      from_date: cutoffDate.toISOString().split("T")[0],
      to_date: now.toISOString().split("T")[0],
    },
    summary: {
      total_candidates: totalStudents,
      total_tests_created: totalTests,
      active_tests: activeCount,
      upcoming_tests: upcomingCount,
      completed_tests: completedCount,
      test_completion_rate: completionRate,
      average_score: avgOverallScore,
      total_data_sources: totalDataSources,
    },
    assigned_tests: assignedTestRows,
    overview: {
      total_students: totalStudents,
      total_grades: totalGrades,
      total_subjects: totalSubjects,
      total_tests_created: totalTests,
      total_tests_assigned: totalAssignedTests,
      total_materials: totalMaterials,
      total_reels: totalReels,
      total_data_sources: totalDataSources,
    },
    performance: {
      period_days: days,
      total_attempts_submitted: totalAttempts,
      passed_attempts: passedAttempts,
      failed_attempts: totalAttempts - passedAttempts,
      pass_rate_percentage: totalAttempts > 0 ? Math.round((passedAttempts / totalAttempts) * 10000) / 100 : 0,
      average_score_percentage: Math.round(avgAttemptScore * 100) / 100,
    },
  };

  return res.status(200).json(new ApiResponse("Organisation dashboard retrieved successfully.", data));
};
