import { Response, NextFunction } from "express";
import { AuthRequest } from "./auth";
import { findApiKey } from "../db";

export const authenticateApiKey = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const apiKey = req.headers["x-api-key"] as string;

  if (!apiKey) {
    return res.status(401).json({ error: "x-api-key header missing" });
  }

  const validKey = await findApiKey(apiKey);
  if (!validKey) {
    return res.status(403).json({ error: "Invalid API key" });
  }

  req.apiKey = apiKey;
  next();
};
