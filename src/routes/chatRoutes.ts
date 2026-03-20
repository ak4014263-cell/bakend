import { Router } from "express";
import { authenticateJWT, AuthRequest } from "../middleware/auth";
import { getMessagesBetween, findUserById } from "../db";

const router = Router();

// Secure routes
router.use(authenticateJWT);

router.get("/history/:partnerId", async (req: AuthRequest, res) => {
  const userId = req.user!.id;
  const partnerId = req.params.partnerId as string;

  if (!(await findUserById(partnerId))) {
    return res.status(404).json({ error: "Partner not found" });
  }

  const history = await getMessagesBetween(userId, partnerId);
  res.json({ history });
});

export default router;
