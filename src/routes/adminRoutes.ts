import { Router } from "express";
import { authenticateJWT, AuthRequest, isAdmin } from "../middleware/auth";
import { getAllUsers, getCallLogs, getAllChannels } from "../db";

const router = Router();
router.use(authenticateJWT);
router.use(isAdmin);

router.get("/users", async (req, res) => {
  try {
    const users = await getAllUsers();
    console.log(`👤 Admin requested users list. Found: ${users.length}`);
    res.json(users);
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

router.get("/stats", async (req, res) => {
  try {
    const usersCount = (await getAllUsers()).length;
    const callsCount = (await getCallLogs()).length;
    const channelsCount = (await getAllChannels()).length;
    
    res.json({
      activeUsers: usersCount,
      calls: callsCount,
      channels: channelsCount,
      messages: 0 // We'd calculate this properly in a real app
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

export default router;
