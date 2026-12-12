import { Router } from "express";
import User from "../models/User.js";
import FoodListing from "../models/FoodListing.js";
import PickupRequest from "../models/PickupRequest.js";
import { protect, allowRoles } from "../middleware/auth.js";

const router = Router();
router.use(protect, allowRoles("admin"));
router.get("/overview", async (_req, res) => {
  const [users, listings, requests, pending] = await Promise.all([
    User.countDocuments(), FoodListing.countDocuments(), PickupRequest.countDocuments(), PickupRequest.countDocuments({ status: "pending" })
  ]);
  res.json({ users, listings, requests, pending });
});
router.get("/users", async (_req, res) => {
  const users = await User.find().select("-password").sort({ createdAt: -1 });
  res.json(users);
});
router.get("/listings", async (_req, res) => {
  const listings = await FoodListing.find().populate("donor", "name email").sort({ createdAt: -1 });
  res.json(listings);
});
router.get("/requests", async (_req, res) => {
  const requests = await PickupRequest.find().populate("ngo", "name").populate("volunteer", "name").populate("listing").sort({ createdAt: -1 });
  res.json(requests);
});
router.delete("/users/:id", async (req, res) => {
  if (String(req.user._id) === req.params.id) return res.status(400).json({ message: "You cannot delete your own admin account." });
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found." });
  if (user.role === "admin") return res.status(403).json({ message: "Admin accounts cannot be deleted here." });
  await user.deleteOne();
  res.json({ message: "User deleted." });
});
export default router;
