import { Router, Response } from "express";
import { authenticateApiKey } from "../middleware/apiKeyAuth";
import { AuthRequest } from "../middleware/auth";
import jwt from "jsonwebtoken";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "supersecret_dev_key";

// Allow third-party dev to generate a short-lived token for their own end-users to connect to our socket
router.post("/auth/token", authenticateApiKey, async (req: AuthRequest, res: Response) => {
  try {
    const { userId, username } = req.body;
    if (!userId || !username) {
      return res.status(400).json({ error: "userId and username are required for your end-user" });
    }

    // Embed the developer's api key scope to namespace the user's data remotely
    const token = jwt.sign(
      { 
        id: `ext_${req.apiKey}_${userId}`, // Unique namespace guaranteeing isolation
        username,
        isExternal: true, 
        developerApiKey: req.apiKey 
      },
      JWT_SECRET,
      { expiresIn: "24h" }
    );

    res.json({ token, expires_in: 86400 });
  } catch (err) {
    res.status(500).json({ error: "Failed to generate token" });
  }
});

export default router;
