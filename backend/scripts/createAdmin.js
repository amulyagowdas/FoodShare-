import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User.js";

try {
  if (!process.env.MONGO_URI || !process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD || !process.env.JWT_SECRET) {
    throw new Error("Set MONGO_URI, JWT_SECRET, ADMIN_EMAIL and ADMIN_PASSWORD in .env first.");
  }
  await mongoose.connect(process.env.MONGO_URI);
  const email = process.env.ADMIN_EMAIL.toLowerCase();
  let admin = await User.findOne({ email });
  if (admin) {
    if (admin.role !== "admin") throw new Error("That email is already used by a non-admin account.");
    console.log("Admin account already exists:", email);
  } else {
    const password = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
    admin = await User.create({ name: process.env.ADMIN_NAME || "FoodShare Admin", email, password, role: "admin" });
    console.log("Admin created:", email);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
