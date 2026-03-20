import mongoose from "mongoose";
import bcrypt from "bcrypt";
import User from "./src/models/User";
import dotenv from "dotenv";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/video_provider";

async function seedAdmin() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to MongoDB");

    const username = "admin";
    const password = "adminpassword";

    const existingUser = await User.findOne({ username });
    if (existingUser) {
      console.log("Admin user already exists. Updating role to admin...");
      existingUser.role = "admin";
      await existingUser.save();
      console.log("Admin updated successfully.");
    } else {
      const hashedPassword = await bcrypt.hash(password, 10);
      const user = new User({
        username,
        passwordHash: hashedPassword,
        role: "admin",
      });
      await user.save();
      console.log("Admin user created successfully!");
      console.log(`Username: ${username}`);
      console.log(`Password: ${password}`);
    }
    
    await mongoose.disconnect();
  } catch (error) {
    console.error("Error seeding admin:", error);
    process.exit(1);
  }
}

seedAdmin();
