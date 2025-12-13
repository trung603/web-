import { createContext, useContext, useEffect, useState } from "react";
import socketService from "../services/socket.js";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import notificationService from "../services/notification.js";

const NotificationContext = createContext();
export const useNotification = () => useContext(NotificationContext);

export default function NotificationProvider({ children }) {
  const userId = "65f12c1d9a2b8a0012abc999"; // tạm hardcode
  const [notifications, setNotifications] = useState([]);
  const navigate = useNavigate();

  const fetchNotifications = async () => {
    try {
      const notis = await notificationService.getAll(userId);
      setNotifications(notis);
    } catch (err) {
      console.error("❌ Fetch notifications failed:", err);
    }
  };

  useEffect(() => {
    fetchNotifications();

    socketService.connect(userId);

    const handleNotification = (data) => {
      setNotifications((prev) => [data, ...prev]);
      toast.info(
        <div onClick={() => navigate("/order")}>
          <b>{data.title || "Đơn hàng mới"}</b>
          <div>{data.message}</div>
          <button style={{ marginTop: 4 }}>Xem ngay</button>
        </div>,
        { closeOnClick: true }
      );
    };

    socketService.onNotification(handleNotification);

    return () => {
      socketService.disconnect();
    };
  }, []);
  const markAsRead = async (id) => {
    try {
      const updated = await notificationService.markAsRead(id);
      setNotifications((prev) => prev.map((n) => (n._id === id ? updated : n)));
    } catch (err) {
      console.error("❌ markAsRead failed:", err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead(userId);
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      console.error("❌ markAllAsRead failed:", err);
    }
  };

  const deleteNotification = async (id) => {
    try {
      await notificationService.deleteNotification(id);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
    } catch (err) {
      console.error("❌ deleteNotification failed:", err);
    }
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        unreadCount: notifications.filter((n) => !n.isRead).length,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}
