import { Server } from "socket.io";

let io;
const onlineUsers = {};

export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: "*",
    },
  });

  io.on("connection", (socket) => {
    console.log("🔌 New socket:", socket.id);
    socket.on("join", (userId) => {
      onlineUsers[userId] = socket.id;
      console.log("👤 User connected:");
      console.log("   userId:", userId);
      console.log("   socketId:", socket.id);
      console.log("   onlineUsers:", onlineUsers);
    });

    socket.on("disconnect", () => {
      for (const key in onlineUsers) {
        if (onlineUsers[key] === socket.id) {
          delete onlineUsers[key];
        }
      }
    });
  });
};

export const sendNotification = (userId, data) => {
  console.log('userId',userId);
  if (!io) return;
  const socketId = onlineUsers[userId];
  console.log(socketId);
  if (socketId) {
    io.to(socketId).emit("notification", data);
  }
};
