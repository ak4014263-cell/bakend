import { Server, Socket } from "socket.io";
import { Server as HttpServer } from "http";
import jwt from "jsonwebtoken";
import { saveMessage, saveChannelMessage, findUserById } from "../db";

const JWT_SECRET = process.env.JWT_SECRET || "supersecret_dev_key";

const onlineUsers = new Map<string, string>(); // userId -> username
export const activeStreams = new Map<string, { userId: string, username: string, name: string, startTime: number }>();

export const initSocketServer = (httpServer: HttpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: "*", // Adjust for production
      methods: ["GET", "POST"],
    },
  });

  // Socket.IO authentication middleware
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error("Authentication error: No token provided"));
    }
    jwt.verify(token, JWT_SECRET, (err: any, decoded: any) => {
      if (err) return next(new Error("Authentication error: Invalid token"));
      socket.data.user = decoded;
      next();
    });
  });

  const broadcastOnlineUsers = () => {
    const total = onlineUsers.size;
    console.log(`📢 Broadcasting ${total} online users:`, Array.from(onlineUsers.keys()));
    io.emit("online:users", Array.from(onlineUsers.keys()));
  };

  const broadcastActiveStreams = () => {
    io.emit("live:update", Array.from(activeStreams.values()));
  };

  // Pulse sync to ensure all clients are up to date
  setInterval(broadcastActiveStreams, 5000);

  // Chat & signaling logic
  io.on("connection", (socket: Socket) => {
    const user = socket.data.user;
    console.log(`🔌 User connected: ${user.username} (ID: ${user.id})`);

    // Add to online users
    onlineUsers.set(user.id, user.username);
    broadcastOnlineUsers();
    broadcastActiveStreams();

    // Join a personal room for 1-to-1 messaging and signaling
    socket.join(user.id);

    // Sync online status
    socket.on("get:online-users", () => {
      socket.emit("online:users", Array.from(onlineUsers.keys()));
    });

    // Join channel room
    socket.on("join:channel", (channelId) => {
      socket.join(channelId);
      console.log(`User ${user.username} joined channel room: ${channelId}`);
    });

    // --- Phase 2: WebSocket Chat ---
    socket.on("chat:message", async (data) => {
      const { receiverId, channelId, content } = data;
      if (!content) return;

      if (channelId) {
        // Channel Message
        const msg = await saveChannelMessage(user.id, channelId, content);
        io.to(channelId).emit("chat:message", msg);
      } else if (receiverId) {
        // Direct Message — only deliver to receiver; sender tracks their own message locally
        const receiver = await findUserById(receiverId);
        if (!receiver) {
          socket.emit("chat:error", { message: "Receiver not found" });
          return;
        }
        const msg = await saveMessage(user.id, receiverId, content);
        // Send to receiver
        io.to(receiverId).emit("chat:message", { ...msg.toObject(), senderName: user.username });
        // Echo back to sender as confirmation (with senderId so receiver overlay can identify)
        socket.emit("chat:sent", { messageId: msg._id });
      }
    });

    // --- Phase 3: WebRTC Signaling ---
    socket.on("webrtc:offer", (data) => {
      const { targetId, sdp, callType, callId } = data;
      io.to(targetId).emit("webrtc:offer", { senderId: user.id, sdp, callType, callId });
    });

    socket.on("webrtc:answer", (data) => {
      const { targetId, sdp } = data;
      io.to(targetId).emit("webrtc:answer", { senderId: user.id, sdp });
    });

    socket.on("webrtc:ice-candidate", (data) => {
      const { targetId, candidate } = data;
      io.to(targetId).emit("webrtc:ice-candidate", { senderId: user.id, candidate });
    });

    socket.on("webrtc:reject", (data) => {
      const { targetId } = data;
      console.log(`📵 ${user.username} rejected call from ${targetId}`);
      io.to(targetId).emit("webrtc:reject", { senderId: user.id });
    });

    socket.on("webrtc:end", (data) => {
      const { targetId } = data;
      console.log(`📴 ${user.username} ended call with ${targetId}`);
      io.to(targetId).emit("webrtc:end", { senderId: user.id });
    });

    // --- Phase 4: Live BroadCast ---
    socket.on("live:start", (data: { name: string }) => {
      activeStreams.set(user.id, { userId: user.id, username: user.username, name: data.name, startTime: Date.now() });
      io.emit("live:update", Array.from(activeStreams.values()));
      console.log(`🎥 Stream started: ${user.username} - ${data.name}`);
    });

    socket.on("live:stop", () => {
      if (activeStreams.has(user.id)) {
        activeStreams.delete(user.id);
        io.emit("live:update", Array.from(activeStreams.values()));
        console.log(`🛑 Stream stopped: ${user.username}`);
      }
    });

    socket.on("live:get-active", () => {
      socket.emit("live:update", Array.from(activeStreams.values()));
    });

    // Viewers join a stream room
    socket.on("live:join", (broadcasterId) => {
      socket.join(broadcasterId); // Join room for chat
      // In a real SFU this would be different, here we just relay many-to-one
      // Broadcaster will receive join event and initiate a WebRTC call (offer) to the NEW viewer
      io.to(broadcasterId).emit("live:viewer-joined", { viewerId: user.id, viewerName: user.username });
    });

    socket.on("live:offer", (data) => {
      // Broadcaster -> Viewer
      io.to(data.viewerId).emit("live:offer", { senderId: user.id, sdp: data.sdp });
    });

    socket.on("live:answer", (data) => {
      // Viewer -> Broadcaster
      io.to(data.broadcasterId).emit("live:answer", { senderId: user.id, sdp: data.sdp });
    });

    socket.on("live:ice-candidate", (data) => {
      io.to(data.targetId).emit("live:ice-candidate", { senderId: user.id, candidate: data.candidate });
    });

    socket.on("live:chat", (data: { broadcasterId: string, content: string }) => {
      io.to(data.broadcasterId).emit("live:chat", { 
        senderId: user.id, 
        senderName: user.username, 
        content: data.content,
        timestamp: Date.now()
      });
    });

    socket.on("disconnect", () => {
      console.log(`User disconnected: ${user.username}`);
      onlineUsers.delete(user.id);
      if (activeStreams.has(user.id)) {
        activeStreams.delete(user.id);
        io.emit("live:update", Array.from(activeStreams.values()));
      }
      broadcastOnlineUsers();
    });
  });

  return io;
};
