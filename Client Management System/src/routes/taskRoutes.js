const router = require("express").Router();
const Task = require("../models/Task");
const auth = require("../middleware/auth");

router.use(auth);
router.get("/", async (req, res) => {
  try { res.json(await Task.find({ createdBy: req.user.id }).populate("client", "name company").sort({ dueDate: 1 })); }
  catch { res.status(500).json({ message: "Could not load tasks" }); }
});
router.post("/", async (req, res) => {
  try {
    if (!req.body.title) return res.status(400).json({ message: "Task title is required" });
    const task = await Task.create({ ...req.body, createdBy: req.user.id });
    res.status(201).json(await task.populate("client", "name company"));
  } catch { res.status(400).json({ message: "Could not create task" }); }
});
router.put("/:id", async (req, res) => {
  try {
    const task = await Task.findOneAndUpdate({ _id: req.params.id, createdBy: req.user.id }, req.body, { new: true, runValidators: true }).populate("client", "name company");
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  } catch { res.status(400).json({ message: "Could not update task" }); }
});
router.delete("/:id", async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, createdBy: req.user.id });
  if (!task) return res.status(404).json({ message: "Task not found" });
  res.json({ message: "Task deleted" });
});
module.exports = router;
