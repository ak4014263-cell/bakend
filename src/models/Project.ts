import mongoose, { Schema, Document } from "mongoose";

export interface IProject extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  status: "active" | "test";
  apiKeyId?: mongoose.Types.ObjectId;
  createdAt: Date;
}

const ProjectSchema: Schema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  name: { type: String, required: true },
  status: { type: String, enum: ["active", "test"], default: "active" },
  apiKeyId: { type: Schema.Types.ObjectId, ref: "ApiKey" },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model<IProject>("Project", ProjectSchema);
