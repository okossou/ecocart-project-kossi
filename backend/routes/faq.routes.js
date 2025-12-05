const express = require("express");
const Faq = require("../models/Faq");
const auth = require("../middleware/auth");
const isAdmin = require("../middleware/isAdmin");

const router = express.Router();

// GET /api/faq
router.get("/", async (req, res) => {
  const faqs = await Faq.find().sort({ createdAt: -1 });
  res.json(faqs);
});

// POST /api/faq (admin)
router.post("/", auth, isAdmin, async (req, res) => {
  try {
    const faq = await Faq.create(req.body);
    res.status(201).json(faq);
  } catch (err) {
    res.status(400).json({ message: "Erreur création FAQ" });
  }
});

// PUT /api/faq/:id (admin)
router.put("/:id", auth, isAdmin, async (req, res) => {
  try {
    const faq = await Faq.findByIdAndUpdate(req.params.id, req.body, {
      new: true
    });
    if (!faq) return res.status(404).json({ message: "FAQ non trouvée" });
    res.json(faq);
  } catch (err) {
    res.status(400).json({ message: "Erreur mise à jour FAQ" });
  }
});

// DELETE /api/faq/:id (admin)
router.delete("/:id", auth, isAdmin, async (req, res) => {
  try {
    const faq = await Faq.findByIdAndDelete(req.params.id);
    if (!faq) return res.status(404).json({ message: "FAQ non trouvée" });
    res.json({ message: "FAQ supprimée" });
  } catch (err) {
    res.status(400).json({ message: "Erreur suppression FAQ" });
  }
});

module.exports = router;
