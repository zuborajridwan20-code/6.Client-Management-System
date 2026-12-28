const mongoose = require("mongoose");
const taskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: "" },
  dueDate: { type: Date },
  status: { type: String, enum: ["Pending", "In Progress", "Completed"], default: "Pending" },
  client: { type: mongoose.Schema.Types.ObjectId, ref: "Client", default: null },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });
module.exports = mongoose.model("Task", taskSchema);
