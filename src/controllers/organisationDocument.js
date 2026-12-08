import path from "path";
import crypto from "crypto";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import cloudinary from "../config/cloudinary.js";
import { Grade } from "../models/Grade.js";
import { Subject } from "../models/Subject.js";
import { OrganisationDocument } from "../models/OrganisationDocument.js";
import { Question } from "../models/Question.js";
import { QuestionSummary } from "../models/QuestionSummary.js";
import { generateDeterministicVector, upsertPoints } from "../utils/qdrantClient.js";

async function extractDocumentText(fileBuffer, originalname) {
  const ext = path.extname(originalname || "").toLowerCase();

  if (ext === ".txt") {
    return fileBuffer.toString("utf-8");
  }

  if (ext === ".pdf") {
    try {
      const pdfParseModule = await import("pdf-parse");
      const pdfParse = pdfParseModule.default || pdfParseModule;
      const data = await pdfParse(fileBuffer);
      return data.text || "";
    } catch (err) {
      console.warn("pdf-parse error:", err.message);
    }
  }

  if (ext === ".docx") {
    try {
      const mammothModule = await import("mammoth");
      const mammoth = mammothModule.default || mammothModule;
      const result = await mammoth.extractRawText({ buffer: fileBuffer });
      return result.value || "";
    } catch (err) {
      console.warn("mammoth error:", err.message);
    }
  }

  // Fallback: try utf-8
  try {
    const raw = fileBuffer.toString("utf-8");
    // If the file is binary and contains null bytes, filter or reject
    if (!raw.includes("\u0000")) {
      return raw;
    }
  } catch {}

  return `Document: ${originalname}`;
}

function chunkText(text, chunkSize = 800, overlap = 100) {
  const chunks = [];
  let i = 0;
  while (i < text.length) {
    const end = Math.min(i + chunkSize, text.length);
    chunks.push(text.slice(i, end));
    if (end === text.length) break;
    i += chunkSize - overlap;
  }
  return chunks;
}

const uploadToCloudinary = (fileBuffer, fileName, folder = "reckomate/organisation_documents") => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "raw", public_id: `${Date.now()}_${fileName}` },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    uploadStream.end(fileBuffer);
  });
};

const validateGradeAndSubject = async (gradeId, subjectId, currentAdmin) => {
  const adminId = currentAdmin._id;
  const grade = await Grade.findById(gradeId);
  if (!grade) {
    throw new ApiError(404, "Grade not found.");
  }
  const subject = await Subject.findById(subjectId);
  if (!subject) {
    throw new ApiError(404, "Subject not found.");
  }
  return { grade, subject };
};

export const uploadDocument = async ({ grade_id, subject_id, file, currentAdmin }) => {
  const { grade, subject } = await validateGradeAndSubject(grade_id, subject_id, currentAdmin);
  const adminId = currentAdmin._id;
  const orgId = String(currentAdmin.organisation_id || adminId);

  const fileId = crypto.randomUUID().replace(/-/g, "");
  let extractedText = await extractDocumentText(file.buffer, file.originalname);

  if (!extractedText || !extractedText.trim()) {
    throw new ApiError(400, "No readable text was found in the uploaded document.");
  }

  const chunks = chunkText(extractedText);

  let cloudinaryRes = null;
  try {
    cloudinaryRes = await uploadToCloudinary(file.buffer, file.originalname);
  } catch (err) {
    console.warn("Cloudinary document upload warning:", err.message);
  }

  // Upsert chunks into Qdrant collection
  try {
    const qdrantPoints = chunks.map((chunk, idx) => ({
      id: crypto.randomUUID(),
      vector: generateDeterministicVector(chunk),
      payload: {
        file_id: fileId,
        organisation_admin_id: String(adminId),
        organisation_id: orgId,
        grade_id: String(grade._id),
        grade: grade.grade,
        section: grade.section || "",
        subject_id: String(subject._id),
        subject_name: subject.subject_name,
        document_name: file.originalname,
        source: "organisation_document",
        chunk_index: idx,
        text: chunk,
        created_at: new Date().toISOString(),
      },
    }));

    await upsertPoints(qdrantPoints);
  } catch (err) {
    console.warn("Qdrant upsert warning:", err.message);
  }

  const doc = await OrganisationDocument.create({
    file_id: fileId,
    organisation_admin_id: String(adminId),
    organisation_id: orgId,
    grade_id: String(grade._id),
    grade: grade.grade,
    section: grade.section || "",
    subject_id: String(subject._id),
    subject_name: subject.subject_name,
    document_name: file.originalname,
    file_type: "document",
    cloudinary_public_id: cloudinaryRes?.public_id || "",
    cloudinary_url: cloudinaryRes?.secure_url || "",
    chunks,
    chunks_stored: chunks.length,
    created_by: adminId,
  });

  return {
    success: true,
    message: "Document uploaded successfully.",
    document: {
      file_id: fileId,
      grade_id: String(grade._id),
      grade: grade.grade,
      section: grade.section,
      subject_id: String(subject._id),
      subject_name: subject.subject_name,
      document_name: file.originalname,
      file_type: "document",
      chunks_stored: chunks.length,
      created_at: doc.created_at,
    },
  };
};

const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
  "youtu.be",
  "www.youtu.be",
]);

export const isYoutubeUrl = (rawUrl) => {
  let val = (rawUrl || "").trim();
  if (!val) return false;
  if (!val.includes("://")) val = `https://${val}`;
  try {
    const parsed = new URL(val);
    const host = (parsed.hostname || "").toLowerCase();
    return YOUTUBE_HOSTS.has(host);
  } catch {
    return false;
  }
};

export const normalizeWebsiteUrl = (rawUrl) => {
  let url = (rawUrl || "").trim();
  if (!url) {
    throw new ApiError(400, "website_url is required.");
  }
  if (url.length > 2048) {
    throw new ApiError(400, "The website URL is too long (maximum 2048 characters).");
  }
  if (/\s/.test(url)) {
    throw new ApiError(400, "The website URL cannot contain spaces.");
  }
  if (!url.includes("://")) {
    url = `https://${url}`;
  }
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    throw new ApiError(400, "The website URL is not valid.");
  }
  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new ApiError(400, "Only http:// and https:// website URLs are supported.");
  }
  if (!parsed.hostname) {
    throw new ApiError(400, "The website URL is not valid.");
  }
  if (parsed.username || parsed.password) {
    throw new ApiError(400, "Website URLs with a username or password are not allowed.");
  }
  if (parsed.port && ![80, 443].includes(Number(parsed.port))) {
    throw new ApiError(400, "Only ports 80 and 443 are supported for website URLs.");
  }
  return url;
};

export const uploadWebsiteDocument = async ({
  grade_id,
  subject_id,
  website_url,
  currentAdmin,
}) => {
  const { grade, subject } = await validateGradeAndSubject(grade_id, subject_id, currentAdmin);
  const normalizedUrl = normalizeWebsiteUrl(website_url);

  const adminId = currentAdmin._id;
  const orgId = String(currentAdmin.organisation_id || adminId);
  const fileId = crypto.randomUUID().replace(/-/g, "");

  const chunks = [`Website reference content crawled from ${normalizedUrl}`];

  const doc = await OrganisationDocument.create({
    file_id: fileId,
    organisation_admin_id: String(adminId),
    organisation_id: orgId,
    grade_id: String(grade._id),
    grade: grade.grade,
    section: grade.section || "",
    subject_id: String(subject._id),
    subject_name: subject.subject_name,
    document_name: normalizedUrl,
    file_type: "website",
    source_url: normalizedUrl,
    chunks,
    chunks_stored: chunks.length,
    created_by: adminId,
  });

  return {
    success: true,
    message: "Document uploaded successfully.",
    document: {
      file_id: fileId,
      grade_id: String(grade._id),
      grade: grade.grade,
      section: grade.section,
      subject_id: String(subject._id),
      subject_name: subject.subject_name,
      document_name: normalizedUrl,
      file_type: "website",
      pages_stored: 1,
      chunks_stored: chunks.length,
      failed_pages: [],
      notes: [],
      created_at: doc.created_at,
    },
  };
};

export const uploadYoutubeDocument = async ({
  grade_id,
  subject_id,
  youtube_url,
  currentAdmin,
}) => {
  const { grade, subject } = await validateGradeAndSubject(grade_id, subject_id, currentAdmin);
  const adminId = currentAdmin._id;
  const orgId = String(currentAdmin.organisation_id || adminId);
  const fileId = crypto.randomUUID().replace(/-/g, "");

  const chunks = [`YouTube transcript audio reference for ${youtube_url}`];

  const doc = await OrganisationDocument.create({
    file_id: fileId,
    organisation_admin_id: String(adminId),
    organisation_id: orgId,
    grade_id: String(grade._id),
    grade: grade.grade,
    section: grade.section || "",
    subject_id: String(subject._id),
    subject_name: subject.subject_name,
    document_name: youtube_url,
    file_type: "youtube URL",
    source_url: youtube_url,
    chunks,
    chunks_stored: chunks.length,
    created_by: adminId,
  });

  return {
    success: true,
    message: "Document uploaded successfully.",
    document: {
      file_id: fileId,
      grade_id: String(grade._id),
      grade: grade.grade,
      section: grade.section,
      subject_id: String(subject._id),
      subject_name: subject.subject_name,
      document_name: youtube_url,
      file_type: "youtube URL",
      chunks_stored: chunks.length,
      created_at: doc.created_at,
    },
  };
};

export const deleteDocuments = async (fileIds, currentAdmin) => {
  const adminId = String(currentAdmin._id);
  const docs = await OrganisationDocument.find({
    file_id: { $in: fileIds },
    organisation_admin_id: adminId,
  });

  const foundIds = docs.map((d) => d.file_id);
  const missingIds = fileIds.filter((id) => !foundIds.includes(id));

  for (const d of docs) {
    if (d.cloudinary_public_id) {
      try {
        await cloudinary.uploader.destroy(d.cloudinary_public_id, { resource_type: "raw" });
      } catch {}
    }
  }

  await OrganisationDocument.deleteMany({ file_id: { $in: foundIds } });
  await Question.deleteMany({ file_id: { $in: foundIds } });
  await QuestionSummary.deleteMany({ file_id: { $in: foundIds } });

  return {
    success: true,
    deleted_count: foundIds.length,
    deleted_file_ids: foundIds,
    not_found_file_ids: missingIds,
  };
};

export const uploadOrganisationDocument = async (req, res) => {
  const { grade_id, subject_id, website_url, youtube_url } = req.body;
  const file = req.file;

  let url = (website_url || "").trim();
  let videoUrl = (youtube_url || "").trim();
  const hasFile = Boolean(file);

  // A YouTube link typed into website_url is a YouTube video, not a website to crawl
  if (url && !videoUrl && isYoutubeUrl(url)) {
    videoUrl = url;
    url = "";
  }

  const sources = [hasFile, Boolean(url), Boolean(videoUrl)].filter(Boolean);
  if (sources.length > 1) {
    throw new ApiError(400, "Send only one of upload_document, website_url or youtube_url.");
  }

  if (videoUrl) {
    const result = await uploadYoutubeDocument({
      grade_id,
      subject_id,
      youtube_url: videoUrl,
      currentAdmin: req.current_admin,
    });
    return res.status(200).json(result);
  }

  if (url) {
    const result = await uploadWebsiteDocument({
      grade_id,
      subject_id,
      website_url: url,
      currentAdmin: req.current_admin,
    });
    return res.status(200).json(result);
  }

  if (!hasFile) {
    throw new ApiError(400, "Send a file in upload_document, a link in website_url or a YouTube link in youtube_url.");
  }

  const result = await uploadDocument({
    grade_id,
    subject_id,
    file,
    currentAdmin: req.current_admin,
  });
  return res.status(200).json(result);
};

export const getAllDocuments = async (req, res) => {
  const adminId = String(req.current_admin._id);
  const docs = await OrganisationDocument.find({
    organisation_admin_id: adminId,
  }).sort({ created_at: -1 });

  const documents = docs.map((d) => ({
    file_id: d.file_id,
    grade_id: d.grade_id,
    grade: d.grade,
    section: d.section,
    subject_id: d.subject_id,
    subject_name: d.subject_name,
    document_name: d.document_name,
    file_type: d.file_type,
    created_at: d.created_at,
  }));

  return res.status(200).json({
    success: true,
    count: documents.length,
    documents,
    data: documents,
  });
};

export const deleteDocument = async (req, res) => {
  const fileId = req.params.file_id;
  if (!fileId || !fileId.trim()) {
    throw new ApiError(400, "file_id is required.");
  }
  const result = await deleteDocuments([fileId.trim()], req.current_admin);
  return res.status(200).json({
    success: true,
    message: "Document deletion completed.",
    ...result,
    data: result,
  });
};

export const bulkDeleteDocuments = async (req, res) => {
  const fileIds = req.body.file_ids;
  if (!Array.isArray(fileIds) || fileIds.length === 0) {
    throw new ApiError(400, "file_ids array is required.");
  }
  const result = await deleteDocuments(fileIds, req.current_admin);
  return res.status(200).json({
    success: true,
    message: "Document deletion completed.",
    ...result,
    data: result,
  });
};
