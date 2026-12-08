import mongoose from "mongoose";
import ApiError from "../utils/ApiError.js";
import { Subject } from "../models/Subject.js";
import { Grade } from "../models/Grade.js";

const ownerFilter = (currentAdmin) => {
  const adminId = currentAdmin._id;
  return {
    $or: [{ created_by: adminId }, { created_by: String(adminId) }],
  };
};

const serializeSubject = async (subject, currentAdmin) => {
  let gradeValue = null;
  let sectionValue = null;

  if (subject.grade && mongoose.Types.ObjectId.isValid(subject.grade)) {
    const gradeDoc = await Grade.findById(subject.grade);
    if (gradeDoc) {
      gradeValue = gradeDoc.grade;
      sectionValue = gradeDoc.section || null;
    }
  } else if (typeof subject.grade === "string") {
    gradeValue = subject.grade;
  }

  const creatorName =
    currentAdmin?.actor_name ||
    currentAdmin?.name ||
    currentAdmin?.organisation_name ||
    "Organisation Admin";

  return {
    id: String(subject._id),
    subject_name: subject.subject_name,
    grade: gradeValue,
    section: sectionValue,
    created_by: creatorName,
    created_at: subject.created_at ? new Date(subject.created_at).toISOString() : new Date().toISOString(),
    updated_at: subject.updated_at ? new Date(subject.updated_at).toISOString() : null,
  };
};

export const addSubject = async (req, res) => {
  const { body, current_admin } = req;
  const adminId = current_admin._id;
  const orgId = String(current_admin.organisation_id || adminId);

  if (!mongoose.Types.ObjectId.isValid(body.grade)) {
    throw new ApiError(400, "Invalid Grade ID.");
  }

  const grade = await Grade.findOne({
    _id: body.grade,
    ...ownerFilter(current_admin),
  });
  if (!grade) {
    throw new ApiError(404, "Grade not found.");
  }

  const existing = await Subject.findOne({
    subject_name: body.subject_name.trim(),
    grade: body.grade,
    ...ownerFilter(current_admin),
  });
  if (existing) {
    throw new ApiError(409, "Subject already exists for this grade.");
  }

  const newSubject = await Subject.create({
    subject_name: body.subject_name.trim(),
    grade: body.grade,
    organisation_admin_id: String(adminId),
    organisation_id: orgId,
    created_by: adminId,
  });

  const data = await serializeSubject(newSubject, current_admin);

  return res.status(201).json({
    success: true,
    message: "Subject created successfully",
    data,
  });
};

export const updateSubject = async (req, res) => {
  const { subject_id } = req.params;
  const { body, current_admin } = req;

  if (!mongoose.Types.ObjectId.isValid(subject_id)) {
    throw new ApiError(400, "Invalid Subject ID.");
  }

  const subject = await Subject.findOne({
    _id: subject_id,
    ...ownerFilter(current_admin),
  });
  if (!subject) {
    throw new ApiError(404, "Subject not found.");
  }

  if (body.subject_name) {
    subject.subject_name = body.subject_name.trim();
  }
  if (body.grade) {
    if (!mongoose.Types.ObjectId.isValid(body.grade)) {
      throw new ApiError(400, "Invalid Grade ID.");
    }
    const grade = await Grade.findOne({
      _id: body.grade,
      ...ownerFilter(current_admin),
    });
    if (!grade) {
      throw new ApiError(404, "Grade not found.");
    }
    subject.grade = body.grade;
  }

  await subject.save();

  const data = await serializeSubject(subject, current_admin);

  return res.status(200).json({
    success: true,
    message: "Subject updated successfully",
    data,
  });
};

export const getSubjectById = async (req, res) => {
  const { subject_id } = req.params;
  const current_admin = req.current_admin;

  if (!mongoose.Types.ObjectId.isValid(subject_id)) {
    throw new ApiError(400, "Invalid Subject ID.");
  }
  const subject = await Subject.findOne({
    _id: subject_id,
    ...ownerFilter(current_admin),
  });
  if (!subject) {
    throw new ApiError(404, "Subject not found.");
  }

  const data = await serializeSubject(subject, current_admin);

  return res.status(200).json({
    success: true,
    message: "Subject retrieved successfully",
    data,
  });
};

export const getAllSubjects = async (req, res) => {
  const list = await Subject.find(ownerFilter(req.current_admin)).sort({ created_at: -1 });

  const subjects = [];
  for (const s of list) {
    subjects.push(await serializeSubject(s, req.current_admin));
  }

  return res.status(200).json({
    success: true,
    message: "Subjects retrieved successfully",
    data: {
      total: subjects.length,
      subjects,
    },
  });
};

export const deleteSubject = async (req, res) => {
  const { subject_id } = req.params;
  const current_admin = req.current_admin;

  if (!mongoose.Types.ObjectId.isValid(subject_id)) {
    throw new ApiError(400, "Invalid Subject ID.");
  }
  const subject = await Subject.findOne({
    _id: subject_id,
    ...ownerFilter(current_admin),
  });
  if (!subject) {
    throw new ApiError(404, "Subject not found.");
  }

  const data = await serializeSubject(subject, current_admin);

  await Subject.deleteOne({
    _id: subject_id,
    ...ownerFilter(current_admin),
  });

  return res.status(200).json({
    success: true,
    message: "Subject deleted successfully",
    data,
  });
};
