const router = require("express").Router();
const Client = require("../models/Client");
const auth = require("../middleware/auth");

router.use(auth);
router.get("/", async (req, res) => {
  try {
    const q = (req.query.search || "").trim();
    const filter = { createdBy: req.user.id };
    if (q) filter.$or = ["name", "company", "email", "phone"].map(k => ({ [k]: { $regex: q, $options: "i" } }));
    if (req.query.status) filter.status = req.query.status;
    res.json(await Client.find(filter).sort({ createdAt: -1 }));
  } catch { res.status(500).json({ message: "Could not load clients" }); }
});
router.post("/", async (req, res) => {
  try {
    const { name, company, email, phone, status, category, notes } = req.body;
    if (!name) return res.status(400).json({ message: "Client name is required" });
    const client = await Client.create({ name, company, email, phone, status, category, notes, createdBy: req.user.id });
    res.status(201).json(client);
  } catch { res.status(500).json({ message: "Could not create client" }); }
});
router.get("/:id", async (req, res) => {
  const client = await Client.findOne({ _id: req.params.id, createdBy: req.user.id });
  if (!client) return res.status(404).json({ message: "Client not found" });
  res.json(client);
});
router.put("/:id", async (req, res) => {
  try {
    const client = await Client.findOneAndUpdate({ _id: req.params.id, createdBy: req.user.id }, req.body, { new: true, runValidators: true });
    if (!client) return res.status(404).json({ message: "Client not found" });
    res.json(client);
  } catch { res.status(400).json({ message: "Could not update client" }); }
});
router.delete("/:id", async (req, res) => {
  const client = await Client.findOneAndDelete({ _id: req.params.id, createdBy: req.user.id });
  if (!client) return res.status(404).json({ message: "Client not found" });
  res.json({ message: "Client deleted" });
});
module.exports = router;
