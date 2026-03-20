import dotenv from "dotenv";
dotenv.config();

import { createServer } from "http";
import mongoose from "mongoose";
import app from "./app";
import { initSocketServer } from "./socket/socketServer";

const PORT = process.env.PORT || 8000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/video_provider";

const httpServer = createServer(app);

// Phase 2 & 3: Initialize Socket.io (WebSocket + WebRTC Signaling)
initSocketServer(httpServer);

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("🍃 Connected to MongoDB");
    httpServer.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`🛡️  Auth System: JWT + API Keys + MongoDB (Phase 1)`);
      console.log(`💬  Basic Chat & WebSocket Chat initialized (Phase 1 & 2)`);
      console.log(`🎥  WebRTC Signaling initialized (Phase 3)`);
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err);
  });
