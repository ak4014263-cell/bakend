import { Router } from "express";
import { authenticateJWT, AuthRequest } from "../middleware/auth";
import Message from "../models/Message";
import Call from "../models/Call";
import ApiKey from "../models/ApiKey";

const router = Router();
router.use(authenticateJWT);

router.get("/summary", async (req: AuthRequest, res) => {
  try {
    const userId = req.user!.id;
    
    const messagesCount = await Message.countDocuments({ senderId: userId });
    const callsCount = await Call.countDocuments({ callerId: userId });
    const keysCount = await ApiKey.countDocuments({ userId });

    res.json({
      messages: messagesCount,
      calls: callsCount,
      apiKeys: keysCount,
      apiCalls: 0 // Mock for now
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch usage stats" });
  }
});

export default router;
