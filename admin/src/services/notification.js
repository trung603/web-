// services/notification.js
import axios from "axios";

const API = "http://localhost:4000/api/noti";


export default {
  async getAll(userId) {
    const res = await axios.get(`${API}/${userId}`);
    return res.data.notifications;
  },

  async markAsRead(id) {
    const res = await axios.patch(`${API}/read/${id}`);
    return res.data.notification;
  },

  async markAllAsRead(userId) {
    const res = await axios.patch(`${API}/read-all/${userId}`);
    return res.data;
  },

  async deleteNotification(id) {
    const res = await axios.delete(`${API}/${id}`);
    return res.data;
  },
};
