import React, { useContext, useState, useRef, useEffect } from "react";
import { assets } from "../assets/frontend_assets/assets";
import { Link, NavLink } from "react-router-dom";
import { ShopContext } from "../context/ShopContext";
import { useNotification } from "../context/NotificationContext";
import { FaBell } from "react-icons/fa";
import { BsThreeDotsVertical } from "react-icons/bs";

const Navbar = () => {
  const [visible, setVisible] = useState(false);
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
  const {
    setShowSearch,
    getCartCount,
    navigate,
    token,
    setToken,
    setCartItems,
  } = useContext(ShopContext);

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
    navigate("/orders");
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

  const logout = () => {
    navigate("/login");
    localStorage.removeItem("token");
    localStorage.removeItem("cartItems");
    setToken("");
    setCartItems({});
  };

  return (
    <div className="flex items-center justify-between py-5 font-medium">
      <Link to="/">
        <img src={assets.logo} alt="" className="w-36" />
      </Link>

      <ul className="hidden sm:flex gap-5 text-sm text-gray-700">
        <NavLink to="/" className="flex flex-col items-center gap-1">
          <p>TRANG CHỦ</p>
          <hr className="w-2/4 border-none h-[1.5px] bg-gray-700 hidden" />
        </NavLink>
        <NavLink to="/collection" className="flex flex-col items-center gap-1">
          <p>SẢN PHẨM</p>
          <hr className="w-2/4 border-none h-[1.5px] bg-gray-700 hidden" />
        </NavLink>
        <NavLink to="/about" className="flex flex-col items-center gap-1">
          <p>GIỚI THIỆU</p>
          <hr className="w-2/4 border-none h-[1.5px] bg-gray-700 hidden" />
        </NavLink>
        <NavLink to="/contact" className="flex flex-col items-center gap-1">
          <p>LIÊN HỆ</p>
          <hr className="w-2/4 border-none h-[1.5px] bg-gray-700 hidden" />
        </NavLink>
      </ul>

      <div className="flex items-center gap-6">
        {/* 🔔 Notification Bell */}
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

        {/* Search Icon */}
        <img
          onClick={() => setShowSearch(true)}
          src={assets.search_icon}
          className="w-5 cursor-pointer"
          alt=""
        />

        {/* Profile Dropdown */}
        <div className="group relative">
          <img
            onClick={() => (token ? null : navigate("/login"))}
            src={assets.profile_icon}
            className="w-5 cursor-pointer"
            alt=""
          />
          {token && (
            <div className="group-hover:block hidden absolute dropdown-menu right-0 pt-4">
              <div className="flex flex-col gap-2 w-36 py-3 px-5 bg-slate-100 text-gray-500 rounded">
                <p
                  onClick={() => navigate("/profile")}
                  className="cursor-pointer hover:text-black"
                >
                  Hồ sơ của tôi
                </p>
                <p
                  onClick={() => navigate("favorite")}
                  className="cursor-pointer hover:text-black"
                >
                  Sản phẩm yêu thích
                </p>
                <p
                  onClick={() => navigate("orders")}
                  className="cursor-pointer hover:text-black"
                >
                  Đơn hàng
                </p>
                <p onClick={logout} className="cursor-pointer hover:text-black">
                  Đăng xuất
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Cart */}
        <Link to="/cart" className="relative">
          <img src={assets.cart_icon} className="w-5 min-w-5" />
          <p className="absolute right-[-5px] bottom-[-5px] w-4 text-center leading-4 bg-black text-white aspect-square rounded-full text-[8px]">
            {getCartCount()}
          </p>
        </Link>

        {/* Mobile Menu Icon */}
        <img
          onClick={() => setVisible(true)}
          src={assets.menu_icon}
          className="w-5 cursor-pointer sm:hidden"
        />
      </div>

      {/* Sidebar menu for small screen */}
      <div
        className={`absolute top-0 right-0 bottom-0 overflow-hidden bg-white transition-all ${
          visible ? "w-full" : "w-0"
        }`}
      >
        <div className="flex flex-col text-gray-600">
          <div
            onClick={() => setVisible(false)}
            className="flex items-center gap-4 p-3 cursor-pointer"
          >
            <img src={assets.dropdown_icon} alt="" className="h-4 rotate-180" />
            <p>Quay lại</p>
          </div>
          <NavLink
            onClick={() => setVisible(false)}
            className="py-2 pl-6 border"
            to="/"
          >
            TRANG CHỦ
          </NavLink>
          <NavLink
            onClick={() => setVisible(false)}
            className="py-2 pl-6 border"
            to="/collection"
          >
            BỘ SƯU TẬP
          </NavLink>
          <NavLink
            onClick={() => setVisible(false)}
            className="py-2 pl-6 border"
            to="/about"
          >
            GIỚI THIỆU
          </NavLink>
          <NavLink
            onClick={() => setVisible(false)}
            className="py-2 pl-6 border"
            to="/contact"
          >
            LIÊN HỆ
          </NavLink>
        </div>
      </div>
    </div>
  );
};

export default Navbar;