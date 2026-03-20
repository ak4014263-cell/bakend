import { Router } from "express";
import { authenticateJWT, AuthRequest } from "../middleware/auth";
import { 
  createChannel, 
  getAllChannels, 
  getMessagesForChannel, 
  deleteChannel,
  saveChannelMessage,
  findChannelById
} from "../db";

const router = Router();
router.use(authenticateJWT);

router.get("/", async (req, res) => {
  try {
    const channels = await getAllChannels();
    res.json(channels);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch channels" });
  }
});

router.post("/", async (req: AuthRequest, res) => {
  try {
    const { name, type, projectId } = req.body;
    if (!name || !projectId) {
      return res.status(400).json({ error: "Name and Project ID are required" });
    }
    const channel = await createChannel(name, type || "group", projectId);
    res.status(201).json(channel);
  } catch (err) {
    res.status(500).json({ error: "Failed to create channel" });
  }
});

router.get("/:id/messages", async (req, res) => {
  try {
    const messages = await getMessagesForChannel(req.params.id);
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch messages" });
  }
});

router.post("/:id/messages", async (req: AuthRequest, res) => {
  try {
    const { content } = req.body;
    const userId = req.user!.id;
    const channelId = req.params.id as string;

    if (!content) return res.status(400).json({ error: "Content required" });
    
    if (!(await findChannelById(channelId))) {
      return res.status(404).json({ error: "Channel not found" });
    }

    const message = await saveChannelMessage(userId, channelId, content);
    res.status(201).json(message);
  } catch (err) {
    res.status(500).json({ error: "Failed to send message" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    await deleteChannel(req.params.id);
    res.json({ message: "Channel deleted" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete channel" });
  }
});

export default router;
