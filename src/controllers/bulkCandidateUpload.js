import crypto from "crypto";
import fs from "fs";
import path from "path";
import ExcelJS from "exceljs";
import mongoose from "mongoose";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import cloudinary from "../config/cloudinary.js";
import { Grade } from "../models/Grade.js";
import { User } from "../models/user.js";
import { BulkCandidateUpload } from "../models/BulkCandidateUpload.js";
import { AssignTest } from "../models/AssignTest.js";
import { superadminConnection } from "../config/db.js";
import { normalizePhone } from "./studentAuth.js";

const HEADER_ALIASES = {
  name: ["name", "studentname", "candidatename", "fullname"],
  email: ["email", "emailaddress", "mail"],
  phone: ["phone", "phonenumber", "mobilenumber", "mobile", "contactnumber"],
};

function normalizeHeader(val) {
  if (val === null || val === undefined) return "";
  return String(val).trim().toLowerCase().replace(/[^a-z0-9]/g, "");
}

function normalizeCell(val) {
  if (val === null || val === undefined) return "";
  if (typeof val === "object" && val.text) return String(val.text).trim();
  if (typeof val === "number" && Number.isInteger(val)) return String(val);
  return String(val).trim();
}

const uploadToCloudinary = (fileBuffer, fileName, folder = "reckomate/bulk_candidate_uploads") => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "raw", public_id: fileName },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    uploadStream.end(fileBuffer);
  });
};

const getSuperadminCollection = (name) => {
  if (superadminConnection && superadminConnection.readyState === 1) {
    return superadminConnection.collection(name);
  }
  return null;
};

// Check if any email already exists in either OrgAdmin DB or SuperAdmin DB
async function findExistingEmails(emails) {
  if (!emails || emails.length === 0) return new Set();
  const lowerEmails = emails.map((e) => e.toLowerCase());
  const existing = new Set();

  const orgUsers = await User.find({ email: { $in: lowerEmails } }, { email: 1 });
  for (const u of orgUsers) {
    if (u.email) existing.add(u.email.toLowerCase());
  }

  const saUsersCol = getSuperadminCollection("users");
  if (saUsersCol) {
    try {
      const saUsers = await saUsersCol.find({ email: { $in: lowerEmails } }, { projection: { email: 1 } }).toArray();
      for (const u of saUsers) {
        if (u.email) existing.add(u.email.toLowerCase());
      }
    } catch (err) {
      console.warn("Error querying superadmin users for existing emails:", err.message);
    }
  }

  return existing;
}

// Add new students to upcoming assigned tests
async function addStudentsToUpcomingAssignedTests(adminId, organisationId, gradeId, newStudents) {
  if (!newStudents || newStudents.length === 0) return 0;
  try {
    const now = new Date();
    const upcomingAssignments = await AssignTest.find({
      organisation_id: organisationId,
      organisation_admin_id: String(adminId),
      grade_id: String(gradeId),
    });

    const upcomingIds = [];
    for (const assignment of upcomingAssignments) {
      if (assignment.scheduled_date && assignment.scheduled_time) {
        const [h, m] = String(assignment.scheduled_time || "00:00").split(":");
        const schedDate = new Date(assignment.scheduled_date);
        schedDate.setHours(parseInt(h, 10) || 0, parseInt(m, 10) || 0, 0, 0);
        if (schedDate > now) {
          upcomingIds.push(assignment._id);
        }
      }
    }

    if (upcomingIds.length === 0) return 0;

    const entries = newStudents.map((s) => ({
      student_id: String(s._id),
      student_name: s.name || "",
      student_email: s.email || "",
      status: "pending",
      attempt_id: null,
      started_at: null,
      submitted_at: null,
      result: null,
    }));

    const updateRes = await AssignTest.updateMany(
      { _id: { $in: upcomingIds } },
      {
        $push: { assigned_students: { $each: entries } },
        $inc: { assigned_student_count: entries.length },
        $set: { updated_at: now },
      }
    );

    return updateRes.modifiedCount || 0;
  } catch (err) {
    console.warn("Could not add students to upcoming tests:", err.message);
    return 0;
  }
}

function serializeUpload(doc) {
  return {
    id: String(doc._id),
    upload_id: String(doc._id),
    type: doc.type || "organisation",
    organisation_id: String(doc.organisation_id),
    file_id: doc.file_id,
    grade_id: String(doc.grade_id),
    grade: doc.grade,
    section: doc.section,
    file_name: doc.file_name,
    file_size: doc.file_size,
    status: doc.status,
    total_rows: doc.total_rows,
    imported_count: doc.imported_count,
    failed_count: doc.failed_count,
    errors: doc.errors || [],
    created_by: doc.created_by || "",
    created_by_name: doc.created_by_name || "Unknown",
    created_at: doc.created_at ? new Date(doc.created_at).toISOString() : new Date().toISOString(),
    updated_at: doc.updated_at ? new Date(doc.updated_at).toISOString() : null,
  };
}

const createBulkCandidateUploadHelper = async ({ grade_id, file, currentAdmin }) => {
  if (!file) {
    throw new ApiError(400, "Excel file is required.");
  }
  if (!mongoose.Types.ObjectId.isValid(grade_id)) {
    throw new ApiError(400, "Invalid Grade ID.");
  }

  const adminId = currentAdmin._id;
  const orgId = String(currentAdmin.organisation_id || adminId);

  const gradeDoc = await Grade.findOne({
    _id: grade_id,
    $or: [{ created_by: adminId }, { created_by: String(adminId) }],
  });
  if (!gradeDoc) {
    throw new ApiError(404, "Grade not found.");
  }

  // Parse Excel
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(file.buffer);
  const worksheet = workbook.worksheets[0];
  if (!worksheet) {
    throw new ApiError(400, "The Excel file is empty.");
  }

  // 1. Identify header row
  let nameCol = -1, emailCol = -1, phoneCol = -1, headerRowIdx = -1;

  worksheet.eachRow((row, rowNumber) => {
    if (headerRowIdx !== -1) return;
    const normalizedCells = [];
    row.eachCell((cell, colNumber) => {
      normalizedCells[colNumber] = normalizeHeader(cell.value);
    });

    for (let c = 1; c < normalizedCells.length; c++) {
      const cellVal = normalizedCells[c];
      if (!cellVal) continue;
      if (HEADER_ALIASES.name.includes(cellVal) && nameCol === -1) nameCol = c;
      if (HEADER_ALIASES.email.includes(cellVal) && emailCol === -1) emailCol = c;
      if (HEADER_ALIASES.phone.includes(cellVal) && phoneCol === -1) phoneCol = c;
    }

    if (nameCol !== -1 && emailCol !== -1 && phoneCol !== -1) {
      headerRowIdx = rowNumber;
    }
  });

  if (headerRowIdx === -1) {
    nameCol = 1; emailCol = 2; phoneCol = 3; headerRowIdx = 1;
  }

  const candidates = [];
  const errors = [];
  const seenEmails = new Set();
  let totalDataRows = 0;

  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber <= headerRowIdx) return;
    const nameVal = normalizeCell(row.getCell(nameCol).value);
    const emailVal = normalizeCell(row.getCell(emailCol).value).toLowerCase();
    const phoneVal = normalizeCell(row.getCell(phoneCol).value);

    if (!nameVal && !emailVal && !phoneVal) return;

    totalDataRows += 1;
    const rowErrors = [];

    if (!nameVal) rowErrors.push("Name is required.");
    if (!emailVal) {
      rowErrors.push("Email is required.");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      rowErrors.push("Invalid email address.");
    }
    if (!phoneVal) rowErrors.push("Phone is required.");

    if (emailVal) {
      if (seenEmails.has(emailVal)) {
        rowErrors.push("Duplicate email within the uploaded Excel file.");
      } else {
        seenEmails.add(emailVal);
      }
    }

    if (rowErrors.length > 0) {
      errors.push({
        row: rowNumber,
        email: emailVal,
        messages: rowErrors,
      });
      return;
    }

    candidates.push({
      row: rowNumber,
      name: nameVal,
      email: emailVal,
      phone: phoneVal,
    });
  });

  if (candidates.length === 0 && errors.length === 0) {
    throw new ApiError(400, "The Excel file is empty.");
  }

  // ALL-OR-NOTHING: Check existing emails in both databases
  const existingEmails = await findExistingEmails(candidates.map((c) => c.email));
  if (existingEmails.size > 0) {
    const duplicateList = candidates
      .filter((c) => existingEmails.has(c.email))
      .map((c) => ({
        row: c.row,
        email: c.email,
        message: "This student is already present in the database.",
      }));

    throw new ApiError(409, "Student(s) of this upload are already present in the database. No candidates were uploaded.", {
      duplicate_count: duplicateList.length,
      duplicates: duplicateList,
    });
  }

  const uploadId = new mongoose.Types.ObjectId();
  const fileId = crypto.randomUUID().replace(/-/g, "");
  const originalFilename = path.basename(file.originalname || "candidates.xlsx");
  const storedName = `${fileId}.xlsx`;

  // Upload Excel to Cloudinary
  let cloudinaryPublicId = "";
  try {
    const cRes = await uploadToCloudinary(file.buffer, storedName);
    cloudinaryPublicId = cRes.public_id;
  } catch (err) {
    console.warn("Cloudinary upload failed for Excel, storing locally:", err.message);
  }

  const now = new Date();
  const createdByName = currentAdmin.subadmin_name || currentAdmin.name || "Unknown";

  const uploadDocument = {
    _id: uploadId,
    organisation_admin_id: String(adminId),
    organisation_id: orgId,
    type: "organisation",
    file_id: fileId,
    grade_id: String(gradeDoc._id),
    grade: gradeDoc.grade,
    section: gradeDoc.section || "",
    file_name: originalFilename,
    stored_name: storedName,
    storage: cloudinaryPublicId ? "cloudinary" : "local",
    cloudinary_public_id: cloudinaryPublicId,
    file_path: "",
    file_size: file.size || file.buffer.length,
    status: "PROCESSING",
    total_rows: totalDataRows,
    imported_count: 0,
    failed_count: 0,
    errors: [...errors],
    created_by: String(adminId),
    created_by_name: createdByName,
    created_at: now,
    updated_at: now,
  };

  const saUploadsCol = getSuperadminCollection("bulk_candidate_uploads");
  const saUsersCol = getSuperadminCollection("users");

  // Insert initial upload record in both databases
  await BulkCandidateUpload.create(uploadDocument);
  if (saUploadsCol) {
    try {
      await saUploadsCol.insertOne({ ...uploadDocument });
    } catch (err) {
      console.warn("Could not insert bulk upload in superadmin DB:", err.message);
    }
  }

  let importedCount = 0;
  const insertedCandidateIds = [];
  const insertedCandidateDocs = [];

  for (const c of candidates) {
    const candidateId = new mongoose.Types.ObjectId();
    const candidateDoc = {
      _id: candidateId,
      name: c.name,
      email: c.email,
      phone: c.phone,
      role: "student",
      status: "active",
      type: "organisation",
      organisation_admin_id: String(adminId),
      organisation_id: orgId,
      grade_id: String(gradeDoc._id),
      grade: gradeDoc.grade,
      section: gradeDoc.section || "",
      file_id: fileId,
      source_upload_id: String(uploadId),
      created_by: adminId,
      created_by_name: createdByName,
      source: "organisation_bulk_upload",
      created_at: now,
      updated_at: now,
    };

    let insertedOrg = false;
    let insertedSa = false;

    try {
      await User.create(candidateDoc);
      insertedOrg = true;

      if (saUsersCol) {
        await saUsersCol.insertOne({ ...candidateDoc });
        insertedSa = true;
      }

      importedCount += 1;
      insertedCandidateIds.push(candidateId);
      insertedCandidateDocs.push(candidateDoc);
    } catch (insertErr) {
      if (insertedOrg) await User.deleteOne({ _id: candidateId });
      if (insertedSa && saUsersCol) await saUsersCol.deleteOne({ _id: candidateId });
      throw insertErr;
    }
  }

  const failedCount = errors.length;
  let finalStatus = "COMPLETED";
  if (failedCount > 0 && importedCount === 0) {
    finalStatus = "FAILED";
  } else if (failedCount > 0 && importedCount > 0) {
    finalStatus = "PARTIAL_SUCCESS";
  }

  const updateData = {
    status: finalStatus,
    imported_count: importedCount,
    failed_count: failedCount,
    errors: errors,
    updated_at: new Date(),
  };

  // Update in both databases
  await BulkCandidateUpload.updateOne({ _id: uploadId }, { $set: updateData });
  if (saUploadsCol) {
    try {
      await saUploadsCol.updateOne({ _id: uploadId }, { $set: updateData });
    } catch (err) {
      console.warn("Could not update bulk upload in superadmin DB:", err.message);
    }
  }

  // Add students to upcoming tests
  await addStudentsToUpcomingAssignedTests(adminId, orgId, String(gradeDoc._id), insertedCandidateDocs);

  const finalRecord = await BulkCandidateUpload.findById(uploadId);
  const serialized = serializeUpload(finalRecord);

  return {
    success: true,
    message: "Candidates uploaded and processed.",
    data: serialized,
  };
};

const listBulkCandidateUploadsHelper = async (currentAdmin) => {
  const adminId = String(currentAdmin._id);
  const list = await BulkCandidateUpload.find({
    organisation_admin_id: adminId,
  }).sort({ created_at: -1 });

  const uploads = list.map(serializeUpload);
  return {
    success: true,
    message: "Bulk candidate uploads retrieved successfully.",
    data: {
      total: uploads.length,
      uploads,
    },
  };
};

const getBulkCandidateUploadHelper = async (uploadId, currentAdmin) => {
  if (!mongoose.Types.ObjectId.isValid(uploadId)) {
    throw new ApiError(400, "Invalid Upload ID.");
  }
  const adminId = String(currentAdmin._id);
  const upload = await BulkCandidateUpload.findOne({
    _id: uploadId,
    organisation_admin_id: adminId,
  });
  if (!upload) {
    throw new ApiError(404, "Candidate upload not found.");
  }

  const candidates = await User.find({
    source_upload_id: String(upload._id),
  });

  return {
    success: true,
    message: "Candidate upload details fetched successfully.",
    data: {
      ...serializeUpload(upload),
      candidates: candidates.map((c) => ({
        id: String(c._id),
        name: c.name,
        email: c.email,
        phone: c.phone,
        status: c.status,
      })),
    },
  };
};

const downloadBulkCandidateUploadHelper = async (uploadId, currentAdmin) => {
  if (!mongoose.Types.ObjectId.isValid(uploadId)) {
    throw new ApiError(400, "Invalid Upload ID.");
  }
  const adminId = String(currentAdmin._id);
  const upload = await BulkCandidateUpload.findOne({
    _id: uploadId,
    organisation_admin_id: adminId,
  });
  if (!upload) {
    throw new ApiError(404, "Candidate upload not found.");
  }

  return {
    file_name: upload.file_name,
    cloudinary_public_id: upload.cloudinary_public_id,
  };
};

const updateBulkCandidateUploadHelper = async (uploadId, gradeId, currentAdmin) => {
  if (!mongoose.Types.ObjectId.isValid(uploadId)) {
    throw new ApiError(400, "Invalid Upload ID.");
  }
  if (!mongoose.Types.ObjectId.isValid(gradeId)) {
    throw new ApiError(400, "Invalid Grade ID.");
  }

  const adminId = currentAdmin._id;
  const gradeDoc = await Grade.findOne({
    _id: gradeId,
    $or: [{ created_by: adminId }, { created_by: String(adminId) }],
  });
  if (!gradeDoc) {
    throw new ApiError(404, "Grade not found.");
  }

  const upload = await BulkCandidateUpload.findOne({
    _id: uploadId,
    organisation_admin_id: String(adminId),
  });
  if (!upload) {
    throw new ApiError(404, "Candidate upload not found.");
  }

  upload.grade_id = String(gradeDoc._id);
  upload.grade = gradeDoc.grade;
  upload.section = gradeDoc.section || "";
  await upload.save();

  // Update in Superadmin
  const saUploadsCol = getSuperadminCollection("bulk_candidate_uploads");
  if (saUploadsCol) {
    try {
      await saUploadsCol.updateOne(
        { _id: new mongoose.Types.ObjectId(uploadId) },
        {
          $set: {
            grade_id: String(gradeDoc._id),
            grade: gradeDoc.grade,
            section: gradeDoc.section || "",
          },
        }
      );
    } catch {}
  }

  // Update candidates in both databases
  const candidateFilter = { source_upload_id: String(upload._id) };
  const candidateUpdate = {
    $set: {
      grade_id: String(gradeDoc._id),
      grade: gradeDoc.grade,
      section: gradeDoc.section || "",
    },
  };

  await User.updateMany(candidateFilter, candidateUpdate);

  const saUsersCol = getSuperadminCollection("users");
  if (saUsersCol) {
    try {
      await saUsersCol.updateMany(candidateFilter, candidateUpdate);
    } catch {}
  }

  return {
    success: true,
    message: "Upload grade updated successfully.",
    data: {
      upload_id: String(upload._id),
      grade_id: upload.grade_id,
      grade: upload.grade,
      section: upload.section,
    },
  };
};

const deleteBulkCandidateUploadHelper = async (uploadId, currentAdmin) => {
  if (!mongoose.Types.ObjectId.isValid(uploadId)) {
    throw new ApiError(400, "Invalid Upload ID.");
  }
  const adminId = String(currentAdmin._id);
  const upload = await BulkCandidateUpload.findOne({
    _id: uploadId,
    organisation_admin_id: adminId,
  });
  if (!upload) {
    throw new ApiError(404, "Candidate upload not found.");
  }

  const uploadObjectId = new mongoose.Types.ObjectId(uploadId);
  const candidateQuery = {
    source_upload_id: String(uploadId),
    type: "organisation",
  };

  // Delete candidates in both databases
  await User.deleteMany(candidateQuery);
  const saUsersCol = getSuperadminCollection("users");
  if (saUsersCol) {
    try {
      await saUsersCol.deleteMany(candidateQuery);
    } catch {}
  }

  // Delete upload record in both databases
  await BulkCandidateUpload.deleteOne({ _id: uploadObjectId });
  const saUploadsCol = getSuperadminCollection("bulk_candidate_uploads");
  if (saUploadsCol) {
    try {
      await saUploadsCol.deleteOne({ _id: uploadObjectId });
    } catch {}
  }

  return {
    success: true,
    message: "Upload and associated candidates deleted successfully.",
  };
};

const bulkDeleteCandidateUploadsHelper = async (uploadIds, currentAdmin) => {
  if (!Array.isArray(uploadIds) || uploadIds.length === 0) {
    throw new ApiError(400, "upload_ids array is required.");
  }
  const adminId = String(currentAdmin._id);
  const validIds = uploadIds.filter((id) => mongoose.Types.ObjectId.isValid(id));
  const validObjectIds = validIds.map((id) => new mongoose.Types.ObjectId(id));

  const uploads = await BulkCandidateUpload.find({
    _id: { $in: validObjectIds },
    organisation_admin_id: adminId,
  });

  const foundIds = uploads.map((u) => String(u._id));
  const candidateQuery = {
    source_upload_id: { $in: foundIds },
    type: "organisation",
  };

  await User.deleteMany(candidateQuery);
  const saUsersCol = getSuperadminCollection("users");
  if (saUsersCol) {
    try {
      await saUsersCol.deleteMany(candidateQuery);
    } catch {}
  }

  await BulkCandidateUpload.deleteMany({ _id: { $in: validObjectIds } });
  const saUploadsCol = getSuperadminCollection("bulk_candidate_uploads");
  if (saUploadsCol) {
    try {
      await saUploadsCol.deleteMany({ _id: { $in: validObjectIds } });
    } catch {}
  }

  return {
    success: true,
    message: "Candidate uploads deleted successfully.",
    data: {
      deleted_count: foundIds.length,
    },
  };
};

const deleteBulkCandidatesHelper = async (candidateIds, currentAdmin) => {
  if (!Array.isArray(candidateIds) || candidateIds.length === 0) {
    throw new ApiError(400, "candidate_ids array is required.");
  }
  const adminId = String(currentAdmin._id);
  const validIds = candidateIds.filter((id) => mongoose.Types.ObjectId.isValid(id));
  const validObjectIds = validIds.map((id) => new mongoose.Types.ObjectId(id));

  const deleteFilter = {
    _id: { $in: validObjectIds },
    organisation_admin_id: adminId,
  };

  const res = await User.deleteMany(deleteFilter);

  const saUsersCol = getSuperadminCollection("users");
  if (saUsersCol) {
    try {
      await saUsersCol.deleteMany(deleteFilter);
    } catch {}
  }

  return {
    success: true,
    message: "Candidates deleted successfully.",
    data: {
      deleted_count: res.deletedCount,
    },
  };
};

import { createCandidates as createCandidatesService } from "./singleCandidateUpload.js";

export const createBulkCandidateUpload = async (req, res) => {
  const result = await createBulkCandidateUploadHelper({
    grade_id: req.body.grade_id,
    file: req.file,
    currentAdmin: req.current_admin,
  });
  return res.status(200).json(new ApiResponse(result.message, result.data));
};

export const listBulkCandidateUploads = async (req, res) => {
  const result = await listBulkCandidateUploadsHelper(req.current_admin);
  return res.status(200).json(new ApiResponse(result.message, result.data));
};

export const downloadBulkCandidateUpload = async (req, res) => {
  const { upload_id } = req.params;
  const currentAdmin = req.current_admin;

  if (!mongoose.Types.ObjectId.isValid(upload_id)) {
    throw new ApiError(400, "Invalid Upload ID.");
  }
  const adminId = String(currentAdmin._id);
  const upload = await BulkCandidateUpload.findOne({
    _id: upload_id,
    organisation_admin_id: adminId,
  });
  if (!upload) {
    throw new ApiError(404, "Candidate upload not found.");
  }

  const fileName = upload.file_name || `candidates_${upload_id}.xlsx`;

  // Generate Excel workbook
  const candidates = await User.find({ source_upload_id: String(upload._id) });
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Candidates");
  worksheet.columns = [
    { header: "Name", key: "name", width: 25 },
    { header: "Email", key: "email", width: 30 },
    { header: "Phone", key: "phone", width: 20 },
  ];
  for (const c of candidates) {
    worksheet.addRow({ name: c.name, email: c.email, phone: c.phone });
  }
  const buffer = await workbook.xlsx.writeBuffer();

  res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);
  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  return res.send(buffer);
};

export const getBulkCandidateUploadErrors = async (req, res) => {
  const result = await getBulkCandidateUploadHelper(
    req.params.upload_id,
    req.current_admin
  );
  return res.status(200).json(new ApiResponse("Upload errors fetched.", null, {
    errors: result.data?.errors || [],
  }));
};

export const bulkDeleteCandidateUploads = async (req, res) => {
  const result = await bulkDeleteCandidateUploadsHelper(
    req.body.upload_ids,
    req.current_admin
  );
  return res.status(200).json(new ApiResponse(result.message, result.data, {
    deleted_count: result.deleted_count,
  }));
};

export const deleteBulkCandidates = async (req, res) => {
  const result = await deleteBulkCandidatesHelper(
    req.body.candidate_ids,
    req.current_admin
  );
  return res.status(200).json(new ApiResponse(result.message, result.data));
};

export const createCandidates = async (req, res) => {
  const result = await createCandidatesService({
    payload: req.body,
    currentAdmin: req.current_admin,
  });
  return res.status(200).json(new ApiResponse(result.message, result.data));
};

export const getBulkCandidateUpload = async (req, res) => {
  const result = await getBulkCandidateUploadHelper(
    req.params.upload_id,
    req.current_admin
  );
  return res.status(200).json(new ApiResponse(result.message, result.data));
};

export const updateBulkCandidateUpload = async (req, res) => {
  const result = await updateBulkCandidateUploadHelper(
    req.params.upload_id,
    req.body.grade_id,
    req.current_admin
  );
  return res.status(200).json(new ApiResponse(result.message, result.data));
};

export const deleteBulkCandidateUpload = async (req, res) => {
  const result = await deleteBulkCandidateUploadHelper(
    req.params.upload_id,
    req.current_admin
  );
  return res.status(200).json(new ApiResponse(result.message, result.data));
};

export default {
  createBulkCandidateUpload,
  listBulkCandidateUploads,
  downloadBulkCandidateUpload,
  getBulkCandidateUploadErrors,
  bulkDeleteCandidateUploads,
  deleteBulkCandidates,
  createCandidates,
  getBulkCandidateUpload,
  updateBulkCandidateUpload,
  deleteBulkCandidateUpload,
};
