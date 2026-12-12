import mongoose from "mongoose";

const foodListingSchema = new mongoose.Schema({
  donor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  foodName: { type: String, required: true, trim: true },
  description: { type: String, trim: true, default: "" },
  quantity: { type: String, required: true, trim: true },
  expiryAt: { type: Date, required: true },
  pickupLocation: { type: String, required: true, trim: true },
  status: { type: String, enum: ["available", "requested", "collected", "delivered"], default: "available" }
}, { timestamps: true });

export default mongoose.model("FoodListing", foodListingSchema);
