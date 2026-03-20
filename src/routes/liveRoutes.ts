import express from "express";
import { activeStreams } from "../socket/socketServer";

const router = express.Router();

// GET all active live streams
router.get("/active", (req, res) => {
  const streams = Array.from(activeStreams.values());
  console.log(`📡 GET /active: Serving ${streams.length} streams...`);
  res.json({ success: true, streams });
});

export default router;
