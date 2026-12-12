import { Router } from "express";
import FoodListing from "../models/FoodListing.js";
import PickupRequest from "../models/PickupRequest.js";
import { protect, allowRoles } from "../middleware/auth.js";

const router = Router();
router.use(protect);

router.get("/", async (req, res) => {
  const filter = req.user.role === "donor" ? { donor: req.user._id } :
    req.user.role === "admin" ? {} : { status: { $in: ["available", "requested"] } };
  const items = await FoodListing.find(filter).populate("donor", "name organization").sort({ createdAt: -1 });
  res.json(items);
});

router.post("/", allowRoles("donor"), async (req, res) => {
  try {
    const { foodName, description, quantity, expiryAt, pickupLocation } = req.body;
    if (!foodName || !quantity || !expiryAt || !pickupLocation) return res.status(400).json({ message: "Please complete all required food details." });
    if (new Date(expiryAt) <= new Date()) return res.status(400).json({ message: "Expiry time must be in the future." });
    const item = await FoodListing.create({ donor: req.user._id, foodName, description, quantity, expiryAt, pickupLocation });
    res.status(201).json(item);
  } catch (error) { res.status(500).json({ message: "Could not create listing.", detail: error.message }); }
});

router.delete("/:id", allowRoles("donor", "admin"), async (req, res) => {
  const item = await FoodListing.findById(req.params.id);
  if (!item) return res.status(404).json({ message: "Food listing not found." });
  if (req.user.role !== "admin" && String(item.donor) !== String(req.user._id)) return res.status(403).json({ message: "Not your listing." });
  const linked = await PickupRequest.findOne({ listing: item._id, status: { $in: ["approved", "collected"] } });
  if (linked) return res.status(400).json({ message: "This listing has an active approved pickup and cannot be deleted." });
  await PickupRequest.deleteMany({ listing: item._id });
  await item.deleteOne();
  res.json({ message: "Listing deleted." });
});

export default router;
