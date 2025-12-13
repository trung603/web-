import Notification from "../models/notificationModel.js";
import mongoose from "mongoose";

export const getUserNotifications = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ success: false, message: "User ID không hợp lệ" });
    }

    const notifications = await Notification.find({ userId })
      .sort({ createdAt: -1 });

    res.json({ success: true, notifications });
  } catch (err) {
    console.error("❌ getUserNotifications:", err);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

export const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;

    const noti = await Notification.findByIdAndUpdate(
      id,
      { isRead: true },
      { new: true }
    );

    if (!noti) {
      return res.status(404).json({ success: false, message: "Không tìm thấy notification" });
    }

    res.json({ success: true, notification: noti });
  } catch (err) {
    console.error("❌ markAsRead:", err);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

export const markAllAsRead = async (req, res) => {
  try {
    const { userId } = req.params;

    await Notification.updateMany(
      { userId, isRead: false },
      { isRead: true }
    );

    res.json({ success: true, message: "Đã đánh dấu tất cả là đã đọc" });
  } catch (err) {
    console.error("❌ markAllAsRead:", err);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

export const deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;

    await Notification.findByIdAndDelete(id);

    res.json({ success: true, message: "Đã xoá notification" });
  } catch (err) {
    console.error("❌ deleteNotification:", err);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};
