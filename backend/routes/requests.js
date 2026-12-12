import { Router } from "express";
import PickupRequest from "../models/PickupRequest.js";
import FoodListing from "../models/FoodListing.js";
import { protect, allowRoles } from "../middleware/auth.js";

const router = Router();
router.use(protect);

router.get("/", async (req, res) => {
  let filter = {};
  if (req.user.role === "ngo") filter = { ngo: req.user._id };
  if (req.user.role === "donor") {
    const ownListings = await FoodListing.find({ donor: req.user._id }).select("_id");
    filter = { listing: { $in: ownListings.map(x => x._id) } };
  }
  if (req.user.role === "volunteer") filter = { status: { $in: ["approved", "collected", "delivered"] } };
  const items = await PickupRequest.find(filter)
    .populate({ path: "listing", populate: { path: "donor", select: "name organization" } })
    .populate("ngo", "name organization").populate("volunteer", "name")
    .sort({ createdAt: -1 });
  res.json(items);
});

router.post("/", allowRoles("ngo"), async (req, res) => {
  try {
    const { listingId, message } = req.body;
    const listing = await FoodListing.findById(listingId);
    if (!listing || listing.status !== "available") return res.status(400).json({ message: "This food is no longer available." });
    if (String(listing.donor) === String(req.user._id)) return res.status(400).json({ message: "You cannot request your own listing." });
    const duplicate = await PickupRequest.findOne({ listing: listingId, ngo: req.user._id, status: { $in: ["pending", "approved"] } });
    if (duplicate) return res.status(409).json({ message: "You already have an active request for this food." });
    const request = await PickupRequest.create({ listing: listingId, ngo: req.user._id, message });
    listing.status = "requested";
    await listing.save();
    res.status(201).json(request);
  } catch (error) { res.status(500).json({ message: "Could not submit request.", detail: error.message }); }
});

router.patch("/:id/decision", allowRoles("donor"), async (req, res) => {
  const request = await PickupRequest.findById(req.params.id).populate("listing");
  if (!request) return res.status(404).json({ message: "Request not found." });
  if (String(request.listing.donor) !== String(req.user._id)) return res.status(403).json({ message: "Not your food listing." });
  if (request.status !== "pending") return res.status(400).json({ message: "This request has already been processed." });
  const { decision } = req.body;
  if (!["approved", "rejected"].includes(decision)) return res.status(400).json({ message: "Invalid decision." });
  request.status = decision;
  if (decision === "approved") request.approvedAt = new Date();
  await request.save();
  if (decision === "rejected") {
    const anotherPending = await PickupRequest.exists({ listing: request.listing._id, status: { $in: ["pending", "approved"] }, _id: { $ne: request._id } });
    request.listing.status = anotherPending ? "requested" : "available";
    await request.listing.save();
  } else {
    request.listing.status = "requested";
    await request.listing.save();
    await PickupRequest.updateMany({ listing: request.listing._id, _id: { $ne: request._id }, status: "pending" }, { status: "rejected" });
  }
  res.json({ message: `Request ${decision}.`, request });
});

router.patch("/:id/claim", allowRoles("volunteer"), async (req, res) => {
  const request = await PickupRequest.findById(req.params.id);
  if (!request || request.status !== "approved") return res.status(400).json({ message: "This approved pickup is no longer available." });
  if (request.volunteer) return res.status(409).json({ message: "A volunteer has already claimed this pickup." });
  request.volunteer = req.user._id;
  await request.save();
  res.json({ message: "Pickup assigned to you.", request });
});

router.patch("/:id/progress", allowRoles("volunteer"), async (req, res) => {
  const request = await PickupRequest.findById(req.params.id).populate("listing");
  if (!request) return res.status(404).json({ message: "Request not found." });
  if (String(request.volunteer) !== String(req.user._id)) return res.status(403).json({ message: "Only the assigned volunteer can update this pickup." });
  const { status } = req.body;
  if (status === "collected" && request.status === "approved") {
    request.status = "collected"; request.collectedAt = new Date(); request.listing.status = "collected";
  } else if (status === "delivered" && request.status === "collected") {
    request.status = "delivered"; request.deliveredAt = new Date(); request.listing.status = "delivered";
  } else return res.status(400).json({ message: "Invalid status transition." });
  await request.save(); await request.listing.save();
  res.json({ message: `Donation marked ${status}.`, request });
});

export default router;
