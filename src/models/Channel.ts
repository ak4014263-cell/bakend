import mongoose, { Schema, Document } from "mongoose";

export interface IChannel extends Document {
  name: string;
  type: "direct" | "group" | "support";
  projectId: string;
  createdAt: Date;
}

const ChannelSchema: Schema = new Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ["direct", "group", "support"], default: "group" },
  projectId: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model<IChannel>("Channel", ChannelSchema);
