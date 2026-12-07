const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 1000 },
    category: {
      type: String,
      required: true,
      enum: ["ROAD_DAMAGE", "GARBAGE", "STREETLIGHT", "DRAINAGE", "WATER_LEAK", "OTHER"],
    },
    location: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], required: true }, // [longitude, latitude]
    },
    address: { type: String, default: "" },
    images: [{ url: String, publicId: String }],
    status: {
      type: String,
      enum: ["PENDING", "UNDER_REVIEW", "IN_PROGRESS", "RESOLVED"],
      default: "PENDING",
    },
    priority: { type: String, enum: ["LOW", "MEDIUM", "HIGH"], default: "MEDIUM" },
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },

    // Citizens who support (upvote) this report
    supporters: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],

    statusHistory: [
      {
        status: String,
        note: { type: String, default: "" },
        changedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        changedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

reportSchema.index({ location: "2dsphere" });

module.exports = mongoose.model("Report", reportSchema);