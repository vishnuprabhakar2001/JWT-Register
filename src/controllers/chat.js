import mongoose from "mongoose";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import { ChatRoom } from "../models/ChatRoom.js";
import { ChatMember } from "../models/ChatMember.js";
import { ChatMessage } from "../models/ChatMessage.js";
import { ChatMessageUserState } from "../models/ChatMessageUserState.js";
import { ChatNotification } from "../models/ChatNotification.js";
import { User } from "../models/user.js";
import { broadcastChatRoom } from "../websocket/wsServer.js";

const formatMessage = (msg, roomId, orgId = "") => {
  const text = msg.message_text || msg.message || "";
  const isUnsent = Boolean(msg.is_unsent || msg.deleted_for_everyone || msg.is_deleted);
  const isEdited = Boolean(msg.is_edited || msg.edited);
  return {
    id: String(msg._id),
    message_id: String(msg._id),
    room_id: String(roomId || msg.room_id),
    organisation_id: String(msg.organisation_id || orgId || ""),
    grade_id: String(msg.grade_id || ""),
    sender_id: String(msg.sender_id),
    sender_name: msg.sender_name || "User",
    sender_role: msg.sender_role || "student",
    message: isUnsent ? "This message was unsent." : text,
    message_text: isUnsent ? "This message was unsent." : text,
    message_type: msg.message_type || "text",
    mentions: Array.isArray(msg.mentions) ? msg.mentions : [],
    edited: isEdited,
    is_edited: isEdited,
    edited_at: msg.edited_at || null,
    deleted_for_everyone: isUnsent,
    is_unsent: isUnsent,
    deleted_at: msg.deleted_at || null,
    created_at: msg.created_at,
    is_deleted: isUnsent,
    ins_id: String(msg.organisation_id || orgId || ""),
  };
};

function makeDirectPairKey(u1, u2) {
  return [String(u1), String(u2)].sort().join("_");
}

const listUserChatRoomsHelper = async (currentUser, includeInactive = false) => {
  const userId = currentUser.id;
  const orgId = currentUser.organisation_id;

  let rooms = [];
  if (currentUser.grade_id) {
    let gradeRoom = await ChatRoom.findOne({
      organisation_id: orgId,
      grade_id: currentUser.grade_id,
      room_type: "grade_group",
    });
    if (!gradeRoom) {
      gradeRoom = await ChatRoom.create({
        organisation_id: orgId,
        grade_id: currentUser.grade_id,
        room_type: "grade_group",
        room_name: `Grade ${currentUser.grade || ""} Discussion`,
        member_count: 1,
      });
    }
    rooms.push(gradeRoom);
  }

  const directRooms = await ChatRoom.find({
    organisation_id: orgId,
    room_type: "direct",
    direct_pair_key: { $regex: userId },
    ...(includeInactive ? {} : { is_active: true }),
  });
  rooms.push(...directRooms);

  return rooms.map((r) => ({
    id: String(r._id),
    room_id: String(r._id),
    organisation_id: String(r.organisation_id || orgId || ""),
    grade_id: String(r.grade_id || ""),
    room_type: r.room_type || "grade_group",
    room_name: r.room_name || "",
    created_by: String(r.created_by || ""),
    member_count: r.member_count || 1,
    last_message: r.last_message || "",
    last_message_at: r.last_message_at || null,
    created_at: r.created_at || new Date(),
    updated_at: r.updated_at || new Date(),
    is_active: r.is_active !== undefined ? r.is_active : true,
    participant_ids: r.participant_ids || (r.direct_pair_key ? r.direct_pair_key.split("_") : []),
  }));
};

const getOrCreateDirectChatRoomHelper = async (currentUser, targetUserId) => {
  if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
    throw new ApiError(400, "Invalid Target User ID.");
  }
  const userId = currentUser.id;
  const orgId = currentUser.organisation_id;

  const target = await User.findById(targetUserId);
  if (!target) {
    throw new ApiError(404, "Target user not found.");
  }

  const directPairKey = makeDirectPairKey(userId, targetUserId);

  let room = await ChatRoom.findOne({
    organisation_id: orgId,
    room_type: "direct",
    direct_pair_key: directPairKey,
  });

  if (!room) {
    room = await ChatRoom.create({
      organisation_id: orgId,
      room_type: "direct",
      room_name: target.name || "Direct Chat",
      direct_pair_key: directPairKey,
      created_by: userId,
      member_count: 2,
    });
  }

  return {
    id: String(room._id),
    room_id: String(room._id),
    organisation_id: String(room.organisation_id),
    grade_id: String(room.grade_id || ""),
    room_type: room.room_type || "direct",
    room_name: room.room_name || target.name || "Direct Chat",
    created_by: String(room.created_by || userId),
    member_count: room.member_count || 2,
    last_message: room.last_message || "",
    last_message_at: room.last_message_at || null,
    created_at: room.created_at || new Date(),
    updated_at: room.updated_at || new Date(),
    is_active: room.is_active !== undefined ? room.is_active : true,
    participant_ids: [String(userId), String(targetUserId)],
    target_user: {
      id: String(target._id),
      name: target.name,
      role: target.role,
    },
  };
};

const getChatMembersHelper = async (currentUser, search = "") => {
  const orgId = currentUser.organisation_id;
  const query = {
    organisation_id: orgId,
    _id: { $ne: currentUser.id },
    status: "active",
  };
  if (currentUser.grade_id) {
    query.grade_id = currentUser.grade_id;
  }
  if (search && search.trim()) {
    query.name = { $regex: search.trim(), $options: "i" };
  }

  const users = await User.find(query).limit(50);

  return users.map((u) => ({
    id: String(u._id),
    user_id: String(u._id),
    name: u.name,
    role: u.role,
    email: u.email || "",
    phone: u.phone || "",
    grade_id: u.grade_id || null,
    grade: u.grade || null,
    section: u.section || null,
    is_active: true,
  }));
};

const getRoomMessagesHelper = async (roomId, currentUser, page = 1, limit = 50) => {
  if (!mongoose.Types.ObjectId.isValid(roomId)) {
    throw new ApiError(400, "Invalid Room ID.");
  }
  const userId = String(currentUser.id);
  const p = Math.max(1, parseInt(page, 10) || 1);
  const l = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
  const skip = (p - 1) * l;

  const deletedStates = await ChatMessageUserState.find({
    room_id: roomId,
    user_id: userId,
    is_deleted_for_me: true,
  });
  const deletedIds = new Set(deletedStates.map((s) => String(s.message_id)));

  const query = {
    room_id: roomId,
    is_unsent: { $ne: true },
    deleted_for_everyone: { $ne: true },
    is_deleted: { $ne: true },
  };

  const total = await ChatMessage.countDocuments(query);
  const messages = await ChatMessage.find(query)
    .sort({ created_at: 1 })
    .skip(skip)
    .limit(l);

  const items = messages
    .filter((m) => !deletedIds.has(String(m._id)))
    .map((m) => formatMessage(m, roomId, currentUser.organisation_id));

  return {
    success: true,
    total,
    page: p,
    limit: l,
    items,
  };
};

const sendRoomMessageHelper = async ({ roomId, currentUser, message_text, mentions = [] }) => {
  if (!mongoose.Types.ObjectId.isValid(roomId)) {
    throw new ApiError(400, "Invalid Room ID.");
  }
  const text = (message_text || "").trim();
  if (!text) {
    throw new ApiError(400, "Message cannot be empty.");
  }
  if (text.length > 2000) {
    throw new ApiError(400, "Message length must not exceed 2000 characters.");
  }

  const room = await ChatRoom.findById(roomId);
  if (!room) {
    throw new ApiError(404, "Chat room not found.");
  }

  const mentionIds = Array.isArray(mentions)
    ? mentions.map((m) => (typeof m === "object" && m !== null ? m.user_id : String(m)))
    : [];

  const msg = await ChatMessage.create({
    room_id: roomId,
    sender_id: currentUser.id,
    sender_name: currentUser.name || "User",
    sender_role: currentUser.role || "student",
    message_text: text,
    message: text,
    mentions: mentionIds,
  });

  room.last_message = text.slice(0, 100);
  room.last_message_at = new Date();
  await room.save();

  if (mentionIds.length > 0) {
    const notifs = mentionIds.map((targetId) => ({
      recipient_user_id: targetId,
      sender_user_id: currentUser.id,
      room_id: roomId,
      message_id: String(msg._id),
      notification_type: "mention",
      preview_text: text.slice(0, 100),
    }));
    await ChatNotification.insertMany(notifs);
  }

  const formatted = formatMessage(msg, roomId, currentUser.organisation_id || room.organisation_id);

  // Broadcast to live room listeners
  try {
    broadcastChatRoom(roomId, "NEW_MESSAGE", formatted);
  } catch {}

  return formatted;
};

const unsendRoomMessageHelper = async (roomId, messageId, currentUser) => {
  if (!mongoose.Types.ObjectId.isValid(messageId)) {
    throw new ApiError(400, "Invalid Message ID.");
  }
  const msg = await ChatMessage.findOne({ _id: messageId, room_id: roomId });
  if (!msg) {
    throw new ApiError(404, "Message not found in this chat room.");
  }
  if (String(msg.sender_id) !== String(currentUser.id)) {
    throw new ApiError(403, "You can only unsend your own messages.");
  }
  if (msg.is_unsent || msg.deleted_for_everyone || msg.is_deleted) {
    throw new ApiError(400, "Message has already been unsent.");
  }

  const now = new Date();
  msg.is_unsent = true;
  msg.deleted_for_everyone = true;
  msg.is_deleted = true;
  msg.deleted_at = now;
  await msg.save();

  // Scoped latest-message lookup and room summary update
  const room = await ChatRoom.findById(roomId);
  if (room) {
    const latestActive = await ChatMessage.findOne({
      room_id: roomId,
      is_unsent: { $ne: true },
      deleted_for_everyone: { $ne: true },
      is_deleted: { $ne: true },
    }).sort({ created_at: -1 });

    room.last_message = latestActive ? (latestActive.message_text || latestActive.message || "").slice(0, 100) : "";
    room.last_message_at = latestActive ? latestActive.created_at : null;
    room.updated_at = now;
    await room.save();
  }

  // Clean up pending notifications
  try {
    await ChatNotification.deleteMany({
      room_id: roomId,
      message_id: String(messageId),
    });
  } catch {}

  // Broadcast MESSAGE_UNSENT event to room members
  try {
    broadcastChatRoom(roomId, "MESSAGE_UNSENT", { message_id: String(messageId) });
  } catch {}

  return {
    success: true,
    message_id: String(messageId),
  };
};

const deleteMessageForMeHelper = async (roomId, messageId, currentUser) => {
  await ChatMessageUserState.findOneAndUpdate(
    { message_id: messageId, user_id: currentUser.id },
    { $set: { room_id: roomId, is_deleted_for_me: true, deleted_at: new Date() } },
    { upsert: true }
  );
  return {
    success: true,
    message_id: String(messageId),
  };
};

const clearRoomMessagesHelper = async (roomId, currentUser) => {
  const messages = await ChatMessage.find({ room_id: roomId }, { _id: 1 });
  const updates = messages.map((m) => ({
    updateOne: {
      filter: { message_id: String(m._id), user_id: currentUser.id },
      update: { $set: { room_id: roomId, is_deleted_for_me: true, deleted_at: new Date() } },
      upsert: true,
    },
  }));

  if (updates.length > 0) {
    await ChatMessageUserState.bulkWrite(updates);
  }
};

const markRoomAsReadHelper = async (roomId, currentUser) => {
  await ChatMessageUserState.updateMany(
    { room_id: roomId, user_id: currentUser.id, is_read: false },
    { $set: { is_read: true, read_at: new Date() } }
  );
};

const getUnreadChatCountHelper = async (currentUser) => {
  const userId = currentUser.id;
  const count = await ChatNotification.countDocuments({
    recipient_user_id: userId,
    is_read: false,
  });
  return count;
};

const getChatNotificationsHelper = async (currentUser, limit = 50) => {
  const userId = currentUser.id;
  const list = await ChatNotification.find({ recipient_user_id: userId })
    .sort({ created_at: -1 })
    .limit(limit);

  return list.map((n) => ({
    id: String(n._id),
    room_id: n.room_id,
    sender_user_id: n.sender_user_id,
    notification_type: n.notification_type,
    preview_text: n.preview_text,
    is_read: n.is_read,
    created_at: n.created_at,
  }));
};

const markAllChatNotificationsReadHelper = async (currentUser) => {
  const userId = currentUser.id;
  await ChatNotification.updateMany(
    { recipient_user_id: userId, is_read: false },
    { $set: { is_read: true } }
  );
};

const editRoomMessageHelper = async (roomId, messageId, newText, currentUser, mentions = null) => {
  const cleanText = (newText || "").trim();
  if (!cleanText) {
    throw new ApiError(400, "Message cannot be empty.");
  }
  if (cleanText.length > 2000) {
    throw new ApiError(400, "Message length must not exceed 2000 characters.");
  }

  const msg = await ChatMessage.findOne({ _id: messageId, room_id: roomId });
  if (!msg) {
    throw new ApiError(404, "Message not found in this chat room.");
  }
  if (String(msg.sender_id) !== String(currentUser.id)) {
    throw new ApiError(403, "You can only edit your own messages.");
  }
  const diffSec = (Date.now() - new Date(msg.created_at).getTime()) / 1000;
  if (diffSec > 120) {
    throw new ApiError(400, "Message can only be edited within 2 minutes of sending.");
  }

  msg.message_text = cleanText;
  msg.message = cleanText;
  msg.is_edited = true;
  msg.edited = true;
  msg.edited_at = new Date();
  if (Array.isArray(mentions)) {
    msg.mentions = mentions.map((m) => (typeof m === "object" && m !== null ? m.user_id : String(m)));
  }
  await msg.save();

  const formatted = formatMessage(msg, roomId, currentUser.organisation_id);

  // Broadcast MESSAGE_EDITED event to room members
  try {
    broadcastChatRoom(roomId, "MESSAGE_EDITED", formatted);
  } catch {}

  return formatted;
};

export const listUserChatRooms = async (req, res) => {
  const includeInactive = req.query.include_inactive === "true";
  const data = await listUserChatRoomsHelper(req.current_user, includeInactive);
  return res.status(200).json({
    success: true,
    total: data.length,
    items: data,
    data,
  });
};

export const directChatRoom = async (req, res) => {
  const data = await getOrCreateDirectChatRoomHelper(
    req.current_user,
    req.body.target_user_id
  );
  return res.status(200).json({
    ...data,
    success: true,
    data,
  });
};

export const getChatMembers = async (req, res) => {
  const data = await getChatMembersHelper(req.current_user, req.query.search);
  return res.status(200).json({
    success: true,
    total: data.length,
    grade_id: req.query.grade_id || null,
    items: data,
    data,
  });
};

export const getRoomMessages = async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 50;
  const data = await getRoomMessagesHelper(
    req.params.room_id,
    req.current_user,
    page,
    limit
  );
  return res.status(200).json({
    success: true,
    total: data.total,
    page: data.page,
    limit: data.limit,
    items: data.items,
    data,
  });
};

export const sendRoomMessage = async (req, res) => {
  const data = await sendRoomMessageHelper({
    roomId: req.params.room_id,
    currentUser: req.current_user,
    message_text: req.body.message || req.body.message_text,
    mentions: req.body.mentions,
  });
  return res.status(201).json({
    ...data,
    success: true,
    data,
  });
};

export const unsendRoomMessage = async (req, res) => {
  await unsendRoomMessageHelper(
    req.params.room_id,
    req.params.message_id,
    req.current_user
  );
  return res.status(200).json({
    success: true,
    message: "Message deleted for everyone.",
  });
};

export const deleteMessageForMe = async (req, res) => {
  await deleteMessageForMeHelper(
    req.params.room_id,
    req.params.message_id,
    req.current_user
  );
  return res.status(200).json({
    success: true,
    message: "Message deleted for you.",
  });
};

export const clearRoomMessages = async (req, res) => {
  await clearRoomMessagesHelper(req.params.room_id, req.current_user);
  return res.status(200).json({
    success: true,
    message: "Room messages cleared for you.",
  });
};

export const deleteRoomForUser = async (req, res) => {
  await clearRoomMessagesHelper(req.params.room_id, req.current_user);
  return res.status(200).json({
    success: true,
    message: "Room deleted for you.",
  });
};

export const searchRoomMentions = async (req, res) => {
  const data = await getChatMembersHelper(req.current_user, req.query.search);
  return res.status(200).json({
    success: true,
    total: data.length,
    users: data,
    data,
  });
};

export const markRoomAsRead = async (req, res) => {
  await markRoomAsReadHelper(req.params.room_id, req.current_user);
  return res.status(200).json({
    success: true,
    room_id: req.params.room_id,
    unread_count: 0,
  });
};

export const getUnreadChatCount = async (req, res) => {
  const count = await getUnreadChatCountHelper(req.current_user);
  return res.status(200).json({
    success: true,
    total_unread: count,
    unread_count: count,
    rooms: {},
    room_unread: {},
    data: { total_unread: count, unread_count: count, rooms: {} },
  });
};

export const getChatNotifications = async (req, res) => {
  const limit = parseInt(req.query.limit, 10) || 50;
  const data = await getChatNotificationsHelper(req.current_user, limit);
  const unreadTotal = data.filter((n) => !n.is_read).length;
  return res.status(200).json({
    success: true,
    total: data.length,
    unread_total: unreadTotal,
    items: data,
    data,
  });
};

export const markAllChatNotificationsRead = async (req, res) => {
  await markAllChatNotificationsReadHelper(req.current_user);
  return res.status(200).json({
    success: true,
    message: "All chat notifications marked as read.",
  });
};

export const editRoomMessage = async (req, res) => {
  const data = await editRoomMessageHelper(
    req.params.room_id,
    req.params.message_id,
    req.body.message || req.body.message_text,
    req.current_user
  );
  return res.status(200).json({
    ...data,
    success: true,
    data,
  });
};
