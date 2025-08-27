const socketIo = require("socket.io");
const { activeUsers } = require("./socketManager"); // ✅ required



let io; // Declare io variable globally

const initializeSocket = (server) => {
  io = socketIo(server, {
    cors: {
      origin: "*", // Adjust this in production
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
  console.log(`🔌 New client connected: ${socket.id}`);

  socket.on("join", ({ userId }) => {
    if (!activeUsers.has(userId)) {
      activeUsers.set(userId, new Set());
    }
    activeUsers.get(userId).add(socket.id);
    console.log(`✅ ${userId} joined with socket ${socket.id}`);
  });

  socket.on("callUser", ({ fromUserId, toConsultantId, channelName }) => {
    const targetSockets = activeUsers.get(toConsultantId);
    if (targetSockets) {
      for (const socketId of targetSockets) {
        io.to(socketId).emit("incomingCall", {
          from: fromUserId,
          channel: channelName,
        });
      }
    }
  });

  socket.on("disconnect", () => {
    for (const [userId, sockets] of activeUsers.entries()) {
      sockets.delete(socket.id);
      if (sockets.size === 0) {
        activeUsers.delete(userId);
      }
    }
    console.log(`❌ Client disconnected: ${socket.id}`);
  });
});


  return io;
};

// Function to get io instance
const getIo = () => {
  if (!io) {
    throw new Error("Socket.io not initialized! Call initializeSocket first.");
  }
  return io;
};

module.exports = { initializeSocket, getIo };
