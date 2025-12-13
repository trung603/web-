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
  const [timeFilter, setTimeFilter] = useState("7days"); // Filter mặc định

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

          // Xác định số ngày dựa trên filter
          const daysCount = {
            "7days": 7,
            "14days": 14,
            "30days": 30,
            "90days": 90,
          }[timeFilter] || 7;

          // Lấy danh sách ngày theo filter
          const daysArray = [...Array(daysCount)].map((_, i) => {
            const date = new Date();
            date.setDate(date.getDate() - (daysCount - 1 - i));
            return {
              dateString: date.toISOString().split("T")[0],
              dayOfWeek: date.toLocaleDateString("vi-VN", { weekday: "short" }),
              dayMonth: date.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" }),
            };
          });

          // Map dữ liệu API vào danh sách ngày
          const formattedData = daysArray.map((day) => {
            const found = revenueData.find((item) => item._id === day.dateString);
            return {
              name: daysCount <= 14 
                ? `${day.dayOfWeek}|${day.dayMonth}` 
                : day.dayMonth,
              fullDate: day.dateString,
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
  }, [token, timeFilter]); // Thêm timeFilter vào dependency

  const totalRevenueData = [{ name: "Doanh thu", revenue: totalRevenue }];

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-700">Trang quản trị hệ thống</h1>

      {/* Thông tin admin */}
      <div className="mt-6 flex gap-6 items-center">
        <img
          src={
            admin.avatar ||
            "https://www.shutterstock.com/image-vector/man-inscription-admin-icon-outline-600nw-1730974153.jpg"
          }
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

      {/* Revenue Component */}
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

      {/* Biểu đồ doanh thu theo ngày với Filter */}
      <div className="mt-6 bg-white p-6 shadow-md rounded-lg">
        <div className="flex justify-between items-center mb-4">
          <h4 className="text-lg font-semibold">📊 Doanh thu theo ngày</h4>
          
          {/* Filter Buttons */}
          <div className="flex gap-2">
            <button
              onClick={() => setTimeFilter("7days")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                timeFilter === "7days"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              7 ngày
            </button>
            <button
              onClick={() => setTimeFilter("14days")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                timeFilter === "14days"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              14 ngày
            </button>
            <button
              onClick={() => setTimeFilter("30days")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                timeFilter === "30days"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              30 ngày
            </button>
            <button
              onClick={() => setTimeFilter("90days")}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                timeFilter === "90days"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              }`}
            >
              90 ngày
            </button>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={dailyRevenue}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="name"
              interval={timeFilter === "90days" ? 4 : timeFilter === "30days" ? 2 : 0}
              tick={({ x, y, payload }) => {
                if (timeFilter === "7days" || timeFilter === "14days") {
                  const [dayOfWeek, date] = payload.value.split("|");
                  return (
                    <g transform={`translate(${x},${y})`}>
                      <text x={0} y={0} dy={8} textAnchor="middle" fill="#666" fontSize={11}>
                        {dayOfWeek}
                      </text>
                      <text x={0} y={10} dy={10} textAnchor="middle" fill="#666" fontSize={11}>
                        {date}
                      </text>
                    </g>
                  );
                } else {
                  return (
                    <text x={x} y={y + 10} textAnchor="middle" fill="#666" fontSize={11}>
                      {payload.value}
                    </text>
                  );
                }
              }}
            />
            <YAxis />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="bg-white p-3 border border-gray-300 rounded shadow-lg">
                      <p className="text-sm font-semibold">{payload[0].payload.fullDate}</p>
                      <p className="text-sm text-orange-600">
                        Doanh thu: {payload[0].value.toLocaleString()} $
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar dataKey="totalRevenue" fill="#FF9800" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default AdminDashboard;