import { Router } from "express";
import { authenticateJWT, AuthRequest } from "../middleware/auth";
import { createCallLog, getCallLogs, updateCallStatus } from "../db";

const router = Router();
router.use(authenticateJWT);

router.get("/", async (req, res) => {
  try {
    const calls = await getCallLogs();
    res.json(calls);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch calls" });
  }
});

router.post("/", async (req: AuthRequest, res) => {
  try {
    const call = await createCallLog(req.body);
    res.status(201).json(call);
  } catch (err) {
    res.status(500).json({ error: "Failed to log call" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const { status, endedAt, durationSeconds } = req.body;
    const call = await updateCallStatus(req.params.id, status, endedAt, durationSeconds);
    res.json(call);
  } catch (err) {
    res.status(500).json({ error: "Failed to update call" });
  }
});

export default router;
