import React, { useEffect, useState } from "react";
import axios from "axios";
import { backendUrl } from "../App";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import Revenue from "./Revenue";

const AdminDashboard = ({ token }) => {
  const [admin, setAdmin] = useState({ name: "Admin", email: "", avatar: "" });
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalOrders, setTotalOrders] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalCustomers, setTotalCustomers] = useState(0);
  const [dailyRevenue, setDailyRevenue] = useState([]); 

  useEffect(() => {
    const fetchProductCount = async () => {
      try {
        const response = await axios.get(`${backendUrl}/api/product/count`);
        if (response.data.success) {
          setTotalProducts(response.data.total);
        }
      } catch (error) {
        console.error("Lỗi khi lấy tổng số sản phẩm:", error);
      }
    };

    const fetchOrderCount = async () => {
      try {
        const response = await axios.get(`${backendUrl}/api/order/count`);
        if (response.data.success) {
          setTotalOrders(response.data.totalOrders);
        }
      } catch (error) {
        console.error("Lỗi khi lấy tổng số đơn hàng:", error);
      }
    };

    const fetchTotalRevenue = async () => {
      try {
        const response = await axios.get(`${backendUrl}/api/order/total-revenue`);
        if (response.data.success) {
          setTotalRevenue(response.data.totalRevenue);
        }
      } catch (error) {
        console.error("Lỗi khi lấy tổng doanh thu:", error);
      }
    };

    const fetchCustomerCount = async () => {
      try {
        const response = await axios.get(`${backendUrl}/api/customer/count`);
        if (response.data.success) {
          setTotalCustomers(response.data.totalCustomers);
        }
      } catch (error) {
        console.error("Lỗi khi lấy tổng số khách hàng:", error);
      }
    };

    const fetchDailyRevenue = async () => {
      try {
        const response = await axios.get(`${backendUrl}/api/order/revenue-by-day`);
        if (response.data.success) {
          const revenueData = response.data.revenueData;
    
          // 🗓 Lấy danh sách 7 ngày gần nhất
          const daysOfWeek = [...Array(7)].map((_, i) => {
            const date = new Date();
            date.setDate(date.getDate() - (6 - i)); // Đảo ngược thứ tự để ngày mới nhất ở cuối
            return {
              dateString: date.toISOString().split("T")[0], // Format YYYY-MM-DD
              dayOfWeek: date.toLocaleDateString("vi-VN", { weekday: "long" }), // "Thứ 2", "Thứ 3"...
            };
          });
    
          // 🔄 Map dữ liệu API vào danh sách 7 ngày, nếu thiếu thì set totalRevenue = 0
          const formattedData = daysOfWeek.map(day => {
            const found = revenueData.find(item => item._id === day.dateString);
            return {
              name: `${day.dayOfWeek}|${day.dateString}`, // "Thứ Hai|2025-03-31"
              totalRevenue: found ? found.totalRevenue : 0,
            };
          });
          setDailyRevenue(formattedData);
        }
      } catch (error) {
        console.error("Lỗi khi lấy doanh thu theo ngày:", error);
      }
    };
    
    if (token) {
      fetchProductCount();
      fetchOrderCount();
      fetchTotalRevenue();
      fetchCustomerCount();
      fetchDailyRevenue();
    }
  }, [token]);

  const totalRevenueData = [{ name: "Doanh thu", revenue: totalRevenue }];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-700">Trang quản trị hệ thống</h1>

      {/* Thông tin admin */}
      <div className="mt-6 flex gap-6 items-center">
        <img
          src={admin.avatar || "https://www.shutterstock.com/image-vector/man-inscription-admin-icon-outline-600nw-1730974153.jpg"}
          alt="Admin Avatar"
          className="w-24 h-24 rounded-full border border-gray-300"
        />
        <div>
          <p className="text-lg font-semibold">{admin.name}</p>
          <p className="text-gray-600">{admin.email}</p>
        </div>
      </div>

      {/* Thống kê hệ thống */}
      <div className="mt-6">
        <h2 className="text-xl font-semibold text-gray-700">Thống kê hệ thống:</h2>
        <div className="mt-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          <div className="p-4 bg-white shadow-md rounded-lg flex flex-col items-center">
            <span className="text-4xl">📦</span>
            <p className="text-lg font-semibold mt-2">Tổng số mặt hàng</p>
            <p className="text-xl font-bold">{totalProducts}</p>
          </div>

          <div className="p-4 bg-white shadow-md rounded-lg flex flex-col items-center">
            <span className="text-4xl">📦</span>
            <p className="text-lg font-semibold mt-2">Số lượng đơn hàng</p>
            <p className="text-xl font-bold">{totalOrders}</p>
          </div>

          <div className="p-4 bg-white shadow-md rounded-lg flex flex-col items-center">
            <span className="text-4xl">👥</span>
            <p className="text-lg font-semibold mt-2">Tổng số khách hàng</p>
            <p className="text-xl font-bold">{totalCustomers}</p>
          </div>

          <div className="p-4 bg-white shadow-md rounded-lg flex flex-col items-center">
            <span className="text-4xl">💰</span>
            <p className="text-lg font-semibold mt-2">Tổng doanh thu</p>
            <p className="text-xl font-bold">{totalRevenue.toLocaleString()} $</p>
          </div>
        </div>
      </div>
{/* Thêm Revenue vào Dashboard */}
<div className="mt-6">
        <Revenue token={token} totalRevenue={totalRevenue} />
      </div>
      {/* Biểu đồ tổng doanh thu */}
      <div className="mt-6 bg-white p-6 shadow-md rounded-lg">
        <h4 className="text-lg font-semibold mb-4">📈 Biểu đồ Doanh Thu</h4>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={totalRevenueData}>
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="revenue" fill="#4CAF50" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Biểu đồ doanh thu theo ngày */}
      <div className="mt-6 bg-white p-6 shadow-md rounded-lg">
        <h4 className="text-lg font-semibold mb-4">📊 Doanh thu theo ngày</h4>
        <ResponsiveContainer width="100%" height={400}>
        <BarChart data={dailyRevenue}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
  dataKey="name"
  interval={0}
  tick={({ x, y, payload }) => {
    const [dayOfWeek, date] = payload.value.split("|"); // Chia "Thứ Hai|2025-03-31" thành 2 phần
    return (
      <g transform={`translate(${x},${y})`}>
        {/* Hiển thị Thứ (trên) */}
        <text x={0} y={0} dy={8} textAnchor="middle" fill="#666" fontSize={12}>
          {dayOfWeek}
        </text>
        {/* Hiển thị Ngày (dưới) */}
        <text x={0} y={10} dy={10} textAnchor="middle" fill="#666" fontSize={12}>
          {date}
        </text>
      </g>
    );
  }}
/>

  
          <YAxis />
          <Tooltip />
          <Bar dataKey="totalRevenue" fill="#FF9800" />  
        </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default AdminDashboard;
