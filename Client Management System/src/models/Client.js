const mongoose = require("mongoose");
const clientSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  company: { type: String, trim: true, default: "" },
  email: { type: String, lowercase: true, trim: true, default: "" },
  phone: { type: String, trim: true, default: "" },
  status: { type: String, enum: ["Lead", "Active", "Inactive"], default: "Lead" },
  category: { type: String, trim: true, default: "General" },
  notes: { type: String, default: "" },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });
module.exports = mongoose.model("Client", clientSchema);
