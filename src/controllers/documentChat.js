import mongoose from "mongoose";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import { OrganisationDocument } from "../models/OrganisationDocument.js";
import { DocumentChatSession } from "../models/DocumentChatSession.js";
import { DocumentChatMessage } from "../models/DocumentChatMessage.js";

const getChatDocumentsHelper = async (currentAdmin) => {
  const adminId = String(currentAdmin._id);
  const docs = await OrganisationDocument.find({
    organisation_admin_id: adminId,
  }).sort({ created_at: -1 });

  return docs.map((d) => ({
    file_id: d.file_id,
    document_name: d.document_name,
    grade: d.grade,
    subject_name: d.subject_name,
    file_type: d.file_type,
    chunks_count: d.chunks?.length || 0,
    created_at: d.created_at,
  }));
};

const createChatSessionHelper = async (documentFileId, title, currentAdmin) => {
  const adminId = String(currentAdmin._id);
  const doc = await OrganisationDocument.findOne({
    file_id: documentFileId,
    organisation_admin_id: adminId,
  });
  if (!doc) {
    throw new ApiError(404, "Document not found.");
  }

  const session = await DocumentChatSession.create({
    document_file_id: documentFileId,
    organisation_admin_id: adminId,
    created_by_id: adminId,
    created_by_role: currentAdmin.actor_role || "organisation_admin",
    title: title || `Conversation with ${doc.document_name}`,
    status: "active",
  });

  return {
    session_id: String(session._id),
    document_file_id: session.document_file_id,
    title: session.title,
    created_at: session.created_at,
  };
};

const getChatSessionsHelper = async (currentAdmin) => {
  const adminId = String(currentAdmin._id);
  const sessions = await DocumentChatSession.find({
    organisation_admin_id: adminId,
  }).sort({ updated_at: -1 });

  return sessions.map((s) => ({
    session_id: String(s._id),
    document_file_id: s.document_file_id,
    title: s.title,
    status: s.status,
    created_at: s.created_at,
    updated_at: s.updated_at,
  }));
};

const getChatMessagesBySessionIdHelper = async (sessionId, currentAdmin) => {
  if (!mongoose.Types.ObjectId.isValid(sessionId)) {
    throw new ApiError(400, "Invalid Session ID.");
  }
  const adminId = String(currentAdmin._id);
  const session = await DocumentChatSession.findOne({
    _id: sessionId,
    organisation_admin_id: adminId,
  });
  if (!session) {
    throw new ApiError(404, "Chat session not found.");
  }

  const messages = await DocumentChatMessage.find({
    session_id: sessionId,
  }).sort({ created_at: 1 });

  return messages.map((m) => ({
    message_id: String(m._id),
    role: m.role,
    content: m.content,
    sources: m.sources,
    created_at: m.created_at,
  }));
};

const sendDocumentChatMessageHelper = async (sessionId, userMessage, currentAdmin, res) => {
  if (!mongoose.Types.ObjectId.isValid(sessionId)) {
    throw new ApiError(400, "Invalid Session ID.");
  }
  const adminId = String(currentAdmin._id);
  const session = await DocumentChatSession.findOne({
    _id: sessionId,
    organisation_admin_id: adminId,
  });
  if (!session) {
    throw new ApiError(404, "Chat session not found.");
  }

  const doc = await OrganisationDocument.findOne({ file_id: session.document_file_id });
  const docName = doc?.document_name || "Document";
  const chunks = doc?.chunks || [];

  let relevantExcerpt = chunks.length > 0 ? chunks[0] : "Document context reference.";
  for (const c of chunks) {
    if (String(c).toLowerCase().includes(userMessage.toLowerCase().slice(0, 10))) {
      relevantExcerpt = c;
      break;
    }
  }

  await DocumentChatMessage.create({
    session_id: sessionId,
    document_file_id: session.document_file_id,
    organisation_admin_id: adminId,
    role: "user",
    content: userMessage,
    status: "completed",
  });

  const assistantResponse = `Based on the source document "${docName}", here is what is mentioned:\n\n${relevantExcerpt}\n\nThis addresses your inquiry: "${userMessage}".`;

  const assistantMsg = await DocumentChatMessage.create({
    session_id: sessionId,
    document_file_id: session.document_file_id,
    organisation_admin_id: adminId,
    role: "assistant",
    content: assistantResponse,
    status: "completed",
    sources: [
      {
        file_id: session.document_file_id,
        document_name: docName,
        score: 0.88,
        excerpt: relevantExcerpt.slice(0, 200),
      },
    ],
  });

  session.last_message_at = new Date();
  await session.save();

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  res.write(`event: message\ndata: ${JSON.stringify({ type: "start", session_id: sessionId })}\n\n`);
  res.write(
    `event: message\ndata: ${JSON.stringify({
      type: "delta",
      text: assistantResponse,
      content: assistantResponse,
    })}\n\n`
  );
  res.write(
    `event: message\ndata: ${JSON.stringify({
      type: "sources",
      items: assistantMsg.sources,
      sources: assistantMsg.sources,
    })}\n\n`
  );
  res.write(
    `event: message\ndata: ${JSON.stringify({
      type: "done",
      message_id: String(assistantMsg._id),
      sources: assistantMsg.sources,
    })}\n\n`
  );
  res.end();
};

export const getChatDocuments = async (req, res) => {
  const data = await getChatDocumentsHelper(req.current_admin);
  return res.status(200).json(new ApiResponse("Documents available for chat fetched successfully.", data));
};

export const createChatSession = async (req, res) => {
  const data = await createChatSessionHelper(
    req.body.document_file_id,
    req.body.title,
    req.current_admin
  );
  return res.status(200).json(new ApiResponse("Chat session created successfully.", data));
};

export const getChatSessions = async (req, res) => {
  const data = await getChatSessionsHelper(req.current_admin);
  return res.status(200).json(new ApiResponse("Chat sessions fetched successfully.", data));
};

export const getChatMessagesBySessionId = async (req, res) => {
  const data = await getChatMessagesBySessionIdHelper(
    req.params.session_id,
    req.current_admin
  );
  return res.status(200).json(new ApiResponse("Messages fetched successfully.", data));
};

export const sendDocumentChatMessage = async (req, res) => {
  await sendDocumentChatMessageHelper(
    req.params.session_id,
    req.body.message,
    req.current_admin,
    res
  );
};
