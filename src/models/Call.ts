import mongoose, { Schema, Document } from "mongoose";

export interface ICall extends Document {
  callerId: string;
  calleeId: string;
  type: "voice" | "video";
  status: "initiated" | "ringing" | "in_progress" | "completed" | "missed" | "failed";
  projectId: string;
  durationSeconds?: number;
  startedAt?: Date;
  endedAt?: Date;
  createdAt: Date;
}

const CallSchema: Schema = new Schema({
  callerId: { type: String, required: true },
  calleeId: { type: String, required: true },
  type: { type: String, enum: ["voice", "video"], default: "voice" },
  status: { type: String, enum: ["initiated", "ringing", "in_progress", "completed", "missed", "failed"], default: "initiated" },
  projectId: { type: String, required: true },
  durationSeconds: { type: Number },
  startedAt: { type: Date },
  endedAt: { type: Date },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model<ICall>("Call", CallSchema);
