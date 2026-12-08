import mongoose from "mongoose";
import ApiError from "../utils/ApiError.js";
import { Notification } from "../models/Notification.js";

export const getUnreadNotificationCount = async (req, res) => {
  const student = req.current_student;
  const studentId = String(student._id);
  const orgId = String(student.organisation_id || "");

  const count = await Notification.countDocuments({
    recipient_student_id: studentId,
    organisation_id: orgId,
    is_read: false,
  });

  return res.status(200).json({
    success: true,
    unread_count: count,
  });
};

export const markAllNotificationsRead = async (req, res) => {
  const student = req.current_student;
  const studentId = String(student._id);
  const orgId = String(student.organisation_id || "");

  const result = await Notification.updateMany(
    { recipient_student_id: studentId, organisation_id: orgId, is_read: false },
    { $set: { is_read: true, read_at: new Date() } }
  );

  return res.status(200).json({
    success: true,
    message: "All notifications marked as read.",
    modified_count: result.modifiedCount || 0,
  });
};

export const listNotifications = async (req, res) => {
  const student = req.current_student;
  const studentId = String(student._id);
  const orgId = String(student.organisation_id || "");

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const skip = (page - 1) * limit;

  const query = {
    recipient_student_id: studentId,
    organisation_id: orgId,
  };

  const total = await Notification.countDocuments(query);
  const unreadCount = await Notification.countDocuments({ ...query, is_read: false });

  const list = await Notification.find(query)
    .sort({ created_at: -1 })
    .skip(skip)
    .limit(limit);

  const items = list.map((n) => ({
    id: String(n._id),
    type: n.type || "test_assigned",
    title: n.title || "",
    message: n.body || n.message || "",
    test_id: n.data?.test_id,
    assignment_id: n.data?.assigned_test_id,
    is_read: Boolean(n.is_read),
    read_at: n.read_at || null,
    created_at: n.created_at,
  }));

  return res.status(200).json({
    success: true,
    total,
    unread_count: unreadCount,
    page,
    limit,
    notifications: items,
    data: {
      total,
      unread_count: unreadCount,
      page,
      limit,
      notifications: items,
    },
  });
};

export const markNotificationRead = async (req, res) => {
  const { notification_id } = req.params;
  const student = req.current_student;

  if (!mongoose.Types.ObjectId.isValid(notification_id)) {
    throw new ApiError(400, "Invalid Notification ID.");
  }
  const studentId = String(student._id);

  const notif = await Notification.findOneAndUpdate(
    { _id: notification_id, recipient_student_id: studentId },
    { $set: { is_read: true, read_at: new Date() } },
    { new: true }
  );
  if (!notif) {
    throw new ApiError(404, "Notification not found.");
  }

  const data = {
    id: String(notif._id),
    is_read: notif.is_read,
    read_at: notif.read_at,
  };

  return res.status(200).json({
    success: true,
    message: "Notification marked as read.",
    data,
  });
};
