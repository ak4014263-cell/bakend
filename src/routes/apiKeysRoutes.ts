import { Router } from "express";
import { authenticateJWT, AuthRequest } from "../middleware/auth";
import { createApiKey, getApiKeysForUser } from "../db";

const router = Router();

// Secure all API key routes
router.use(authenticateJWT);

router.post("/", async (req: AuthRequest, res) => {
  const { name } = req.body;
  const userId = req.user!.id;

  if (!name) {
    return res.status(400).json({ error: "API key name is required" });
  }

  const key = await createApiKey(userId, name);
  res.status(201).json({ message: "API key generated", apiKey: key });
});

router.get("/", async (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const keys = await getApiKeysForUser(userId);
  res.json({ keys });
});

export default router;
