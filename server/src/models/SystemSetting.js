const mongoose = require("mongoose");

const systemSettingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: "global",
      unique: true,
    },
    systemName: {
      type: String,
      required: [true, "System name is required"],
      trim: true,
      default: "UniEdTrack",
    },
    adminEmail: {
      type: String,
      required: [true, "Admin email is required"],
      trim: true,
      lowercase: true,
      default: "admin@uniedtrack.com",
    },
    passwordExpiryDays: {
      type: Number,
      default: 90,
      min: [1, "Password expiry must be at least 1 day"],
      max: [3650, "Password expiry cannot exceed 3650 days"],
    },
    twoFactorEnabled: {
      type: Boolean,
      default: false,
    },
    updatedBy: {
      type: String,
      default: "System",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("SystemSetting", systemSettingSchema);
