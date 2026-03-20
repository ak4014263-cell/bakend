import { Router } from "express";
import { authenticateJWT, AuthRequest } from "../middleware/auth";
import Project from "../models/Project";

const router = Router();
router.use(authenticateJWT);

router.get("/", async (req: AuthRequest, res) => {
  try {
    const projects = await Project.find({ userId: req.user!.id });
    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch projects" });
  }
});

router.post("/", async (req: AuthRequest, res) => {
  try {
    const { name } = req.body;
    const project = new Project({
      userId: req.user!.id,
      name,
      status: "active"
    });
    await project.save();
    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ error: "Failed to create project" });
  }
});

export default router;
