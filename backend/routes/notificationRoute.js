import express from "express";
import {
  deleteNotification,
  getUserNotifications,
  markAllAsRead,
  markAsRead,
} from "../controllers/notificationController.js";

const notiRouter = express.Router();

notiRouter.get("/:userId", getUserNotifications);
notiRouter.patch("/read/:id", markAsRead);
notiRouter.patch("/read-all/:userId", markAllAsRead);
notiRouter.delete("/:id", deleteNotification);

export default notiRouter;
