import React, { useState, useRef, useEffect } from "react";
import { assets } from "../assets/admin_assets/assets.js";
import { useNotification } from "../context/NotificationContext.jsx";
import { FaBell } from "react-icons/fa";
import { BsThreeDotsVertical } from "react-icons/bs";
import { useNavigate } from "react-router-dom";

const Navbar = ({ setToken }) => {
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotification();

  const [open, setOpen] = useState(false);
  const [menuOpenId, setMenuOpenId] = useState(null);
  const notificationRef = useRef(null);
  const navigate = useNavigate();

  /* ================= CLICK OUTSIDE ================= */
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notificationRef.current && !notificationRef.current.contains(e.target)) {
        setOpen(false);
        setMenuOpenId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  /* ================= HANDLERS ================= */
  const handleClickNoti = async (noti) => {
    if (!noti.isRead) await markAsRead(noti._id);
    setOpen(false);
    setMenuOpenId(null);
    navigate("/order");
  };

  const handleToggleMenu = (e, notiId) => {
    e.stopPropagation();
    setMenuOpenId(menuOpenId === notiId ? null : notiId);
  };

  const handleDelete = async (e, notiId) => {
    e.stopPropagation();
    await deleteNotification(notiId);
    setMenuOpenId(null);
  };

  const handleMarkAllRead = async (e) => {
    e.stopPropagation();
    await markAllAsRead();
  };

  return (
    <div className="flex items-center py-2 px-[4%] justify-between">
      <img className="w-[max(10%,80px)]" src={assets.logo} alt="logo" />

      <div className="flex items-center gap-4 relative">
        {/* 🔔 Bell */}
        <div ref={notificationRef} className="relative">
          <div
            className="cursor-pointer"
            onClick={() => setOpen((p) => !p)}
          >
            <FaBell size={18} />
            {unreadCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </div>

          {open && (
            <div
              className="absolute right-0 top-10 w-96 bg-white shadow-xl rounded-lg z-50 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex justify-between items-center px-4 py-2 border-b">
                <span className="font-semibold">Thông báo</span>
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    Đánh dấu đọc tất cả
                  </button>
                )}
              </div>

              {/* List */}
              {notifications.length === 0 ? (
                <div className="p-4 text-sm text-gray-500">
                  Không có thông báo
                </div>
              ) : (
                <ul className="max-h-96 overflow-y-auto">
                  {notifications.map((noti) => (
                    <li
                      key={noti._id}
                      className={`flex justify-between items-start px-4 py-3 border-b hover:bg-gray-100 ${
                        !noti.isRead ? "bg-blue-50" : ""
                      }`}
                    >
                      {/* Content */}
                      <div
                        onClick={() => handleClickNoti(noti)}
                        className="flex-1 pr-2 cursor-pointer"
                      >
                        <div className="font-medium text-sm">
                          {noti.title || "Thông báo"}
                        </div>
                        <div className="text-xs text-gray-600">
                          {noti.message}
                        </div>
                      </div>

                      {/* ⋮ More */}
                      <div className="relative flex-shrink-0">
                        <BsThreeDotsVertical
                          onClick={(e) => handleToggleMenu(e, noti._id)}
                          className="cursor-pointer"
                        />

                        {menuOpenId === noti._id && (
                          <div className="absolute right-0 mt-1 w-24 bg-white border rounded shadow-md text-xs z-10">
                            <button
                              onClick={(e) => handleDelete(e, noti._id)}
                              className="block w-full text-left px-3 py-2 hover:bg-gray-100 text-red-500"
                            >
                              Xóa
                            </button>
                          </div>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Logout */}
        <button
          onClick={() => setToken("")}
          className="bg-gray-600 text-white px-5 py-2 rounded-full text-xs"
        >
          Logout
        </button>
      </div>
    </div>
  );
};

export default Navbar;