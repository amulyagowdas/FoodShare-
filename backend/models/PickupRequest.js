import mongoose from "mongoose";

const pickupRequestSchema = new mongoose.Schema({
  listing: { type: mongoose.Schema.Types.ObjectId, ref: "FoodListing", required: true },
  ngo: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  message: { type: String, trim: true, default: "" },
  status: { type: String, enum: ["pending", "approved", "rejected", "collected", "delivered"], default: "pending" },
  volunteer: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  approvedAt: Date,
  collectedAt: Date,
  deliveredAt: Date
}, { timestamps: true });

export default mongoose.model("PickupRequest", pickupRequestSchema);
