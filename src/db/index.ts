import { randomUUID } from "node:crypto";
import User from "../models/User";
import ApiKey from "../models/ApiKey";
import Message from "../models/Message";
import Channel from "../models/Channel";
import Call from "../models/Call";

// Helper functions for Calls
export const createCallLog = async (data: any) => {
  const call = new Call(data);
  return await call.save();
};
export const getCallLogs = async () => {
  return await Call.find().sort({ createdAt: -1 });
};
export const updateCallStatus = async (id: string, status: string, endedAt?: Date, duration?: number) => {
  return await Call.findByIdAndUpdate(id, { status, endedAt, durationSeconds: duration }, { new: true });
};

// ... existing code ...

// Helper functions for Channels
export const createChannel = async (name: string, type: string, projectId: string) => {
  const channel = new Channel({ name, type, projectId });
  return await channel.save();
};
export const getAllChannels = async () => {
  return await Channel.find().sort({ createdAt: -1 });
};
export const getMessagesForChannel = async (channelId: string) => {
  return await Message.find({ channelId }).sort({ timestamp: 1 });
};
export const deleteChannel = async (id: string) => {
  return await Channel.findByIdAndDelete(id);
};
export const findChannelById = async (id: string) => {
  return await Channel.findById(id);
};

// MongoDB refactor: All functions are now async

// Helper functions for Users
export const createUser = async (username: string, passwordHash: string) => {
  const user = new User({ username, passwordHash });
  return await user.save();
};
export const findUserByUsername = async (username: string) => {
  return await User.findOne({ username });
};
export const findUserById = async (id: string) => {
  return await User.findById(id);
};
export const getAllUsers = async () => {
  return await User.find().sort({ createdAt: -1 });
};


// Helper functions for API Keys (Phase 1)
export const createApiKey = async (userId: string, name: string) => {
  const key = new ApiKey({
    userId,
    name,
    key: `sk_test_${randomUUID().replace(/-/g, "")}`,
  });
  return await key.save();
};
export const getApiKeysForUser = async (userId: string) => {
  return await ApiKey.find({ userId });
};
export const findApiKey = async (keyString: string) => {
  return await ApiKey.findOne({ key: keyString });
};

// Helper functions for Messages (Phase 2)
export const saveMessage = async (senderId: string, receiverId: string, content: string) => {
  const message = new Message({ senderId, receiverId, content });
  return await message.save();
};
export const saveChannelMessage = async (senderId: string, channelId: string, content: string) => {
  const message = new Message({ senderId, channelId, content });
  return await message.save();
};
export const getMessagesBetween = async (userId1: string, userId2: string) => {
  return await Message.find({
    $or: [
      { senderId: userId1, receiverId: userId2 },
      { senderId: userId2, receiverId: userId1 },
    ],
  }).sort({ timestamp: 1 });
};
