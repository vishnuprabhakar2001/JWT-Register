import mongoose from "mongoose";
import ApiError from "../utils/ApiError.js";
import { Test } from "../models/Test.js";
import { User } from "../models/user.js";
import { AssignTest } from "../models/AssignTest.js";
import { Notification } from "../models/Notification.js";

const serializeAssignedTest = (doc) => ({
  assigned_test_id: String(doc._id),
  test_id: doc.test_id,
  test_name: doc.test_name || doc.test_title || "",
  questions: doc.number_of_questions !== undefined ? doc.number_of_questions : (doc.questions || 0),
  source: doc.source_type || doc.source || "unknown",
  scheduled_date: doc.scheduled_date || "",
  scheduled_time: doc.scheduled_time || "",
  grade_id: doc.grade_id,
  grade_name: doc.grade_name || doc.grade || "",
  section: doc.section || "",
  organisation_id: doc.organisation_id,
  assigned_student_count: doc.assigned_student_count || (doc.assigned_students ? doc.assigned_students.length : 0),
  assigned_by: doc.assigned_by || "",
  assigned_by_name: doc.assigned_by_name || "",
  created_at: doc.created_at,
});

export const assignTest = async (req, res) => {
  const { test_id, scheduled_date, scheduled_time, duration } = req.body;
  const currentAdmin = req.current_admin;

  if (!test_id) {
    throw new ApiError(400, "test_id is required.");
  }
  if (!mongoose.Types.ObjectId.isValid(test_id)) {
    throw new ApiError(400, "Invalid Test ID.");
  }

  const adminId = String(currentAdmin._id);
  const orgId = String(currentAdmin.organisation_id || adminId);

  const test = await Test.findOne({ _id: test_id, organisation_admin_id: adminId });
  if (!test) {
    throw new ApiError(404, "Test not found in your organisation.");
  }

  const gradeId = String(test.grade_id || "");
  if (!gradeId) {
    throw new ApiError(400, "The selected test does not have a grade_id.");
  }

  const gradeName = String(test.grade_name || test.grade || "Unknown");
  const section = test.section || "";

  // Find all active students in the test's grade and organisation
  const studentQuery = {
    organisation_id: orgId,
    grade_id: gradeId,
    role: "student",
  };
  const students = await User.find(studentQuery).select("_id name email phone fcm_token").lean();
  if (!students || students.length === 0) {
    const gradeSection = section ? `${gradeName}, ${section}` : gradeName;
    throw new ApiError(
      404,
      `No students found for this (${gradeSection}), first upload the student details of this grade to assign the test.`
    );
  }

  const assignedStudents = students.map((s) => ({
    student_id: String(s._id),
    student_name: s.name || "",
    student_email: s.email || "",
    phone: s.phone || "",
    status: "pending",
    attempts_count: 0,
    best_percentage: 0,
    result: null,
    submitted_at: null,
  }));

  let deadlineAt = null;
  if (scheduled_date && scheduled_time) {
    try {
      deadlineAt = new Date(`${scheduled_date}T${scheduled_time}`);
    } catch {
      deadlineAt = new Date(Date.now() + (duration || test.duration || 30) * 60 * 1000);
    }
  } else {
    deadlineAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  }

  const numQuestions = test.total_questions || test.num_questions || test.number_of_questions || (test.questions ? test.questions.length : 0);
  const testTitle = test.test_title || test.title || test.test_name || "";

  const assigned = await AssignTest.create({
    test_id: String(test._id),
    test_title: testTitle,
    test_name: testTitle,
    file_id: test.file_id || "",
    grade_id: gradeId,
    grade: gradeName,
    grade_name: gradeName,
    section: section,
    subject_id: test.subject_id || "",
    subject_name: test.subject_name || "",
    number_of_questions: numQuestions,
    source_type: test.source_type || "unknown",
    duration: duration || test.duration || 30,
    scheduled_date: scheduled_date ? String(scheduled_date) : "",
    scheduled_time: scheduled_time ? String(scheduled_time) : "",
    deadline_at: deadlineAt,
    status: "active",
    assigned_students: assignedStudents,
    assigned_student_count: assignedStudents.length,
    assigned_by: String(currentAdmin.actor_id || adminId),
    assigned_by_role: currentAdmin.actor_role || "organisation_admin",
    assigned_by_name: currentAdmin.actor_name || currentAdmin.name || "",
    organisation_admin_id: adminId,
    organisation_id: orgId,
    created_by: adminId,
  });

  // Create notifications
  try {
    const notifications = students.map((s) => ({
      recipient_student_id: String(s._id),
      organisation_id: orgId,
      title: "New Test Assigned",
      body: `A new test "${testTitle}" has been assigned to you.`,
      type: "test_assigned",
      is_read: false,
      data: {
        assigned_test_id: String(assigned._id),
        test_id: String(test._id),
        test_title: testTitle,
      },
    }));
    await Notification.insertMany(notifications);
  } catch (err) {
    console.warn("Could not write test assignment notifications:", err.message);
  }

  return res.status(201).json({
    success: true,
    message: "Test assigned successfully.",
    data: {
      assigned_test_id: String(assigned._id),
      test_id: String(test._id),
      test_name: testTitle,
      questions: numQuestions,
      source: test.source_type || "unknown",
      scheduled_date: assigned.scheduled_date,
      scheduled_time: assigned.scheduled_time,
      grade_id: gradeId,
      grade_name: gradeName,
      section: section,
      assigned_student_count: assignedStudents.length,
      students: assignedStudents.map((s) => ({
        student_id: s.student_id,
        name: s.student_name,
        email: s.student_email,
        status: s.status,
      })),
    },
  });
};

export const getAllAssignedTests = async (req, res) => {
  const currentAdmin = req.current_admin;
  const adminId = String(currentAdmin._id);
  const orgId = String(currentAdmin.organisation_id || adminId);

  const filter = {
    organisation_admin_id: adminId,
  };
  if (currentAdmin.organisation_id) {
    filter.organisation_id = orgId;
  }

  const list = await AssignTest.find(filter).sort({ created_at: -1, _id: -1 });

  return res.status(200).json({
    success: true,
    message: "Assigned tests retrieved successfully.",
    data: {
      total: list.length,
      assigned_tests: list.map(serializeAssignedTest),
    },
  });
};

export const deleteAssignedTest = async (req, res) => {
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

  const result = await AssignTest.deleteOne(filter);
  if (result.deletedCount === 0) {
    throw new ApiError(404, "Assigned test not found in your organisation.");
  }

  return res.status(200).json({
    success: true,
    message: "Test deleted successfully.",
    data: {
      assigned_test_id,
    },
  });
};
