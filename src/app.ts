import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes";
import apiKeysRoutes from "./routes/apiKeysRoutes";
import chatRoutes from "./routes/chatRoutes";
import channelRoutes from "./routes/channelRoutes";
import callRoutes from "./routes/callRoutes";
import adminRoutes from "./routes/adminRoutes";
import projectRoutes from "./routes/projectRoutes";
import usageRoutes from "./routes/usageRoutes";
import developerApiRoutes from "./routes/developerApiRoutes";
import liveRoutes from "./routes/liveRoutes";

const app = express();

app.use(cors());
app.use(express.json());

// Main REST API Routes (Phase 1 & Phase 2)
app.use("/api/auth", authRoutes);
app.use("/api/keys", apiKeysRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/channels", channelRoutes);
app.use("/api/calls", callRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/usage", usageRoutes);
app.use("/api/live", liveRoutes);

// Developer Facing Public API Endpoints
app.use("/api/v1", developerApiRoutes);

// 404 Debug Catch-all
app.use((req, res, next) => {
  console.log(`❌ Backend 404 on: ${req.method} ${req.url}`);
  res.status(404).json({ error: "Route not found", path: req.url });
});

export default app;
