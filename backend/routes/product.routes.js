const express = require("express");
const Product = require("../models/Product");
const auth = require("../middleware/auth");
const isAdmin = require("../middleware/isAdmin");

const router = express.Router();

// GET /api/products
router.get("/", async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// GET /api/products/:id
router.get("/:id", async (req, res) => {
  try {
    const prod = await Product.findById(req.params.id);
    if (!prod) return res.status(404).json({ message: "Produit non trouvé" });
    res.json(prod);
  } catch (err) {
    res.status(400).json({ message: "ID invalide" });
  }
});

// POST /api/products (admin)
router.post("/", auth, isAdmin, async (req, res) => {
  try {
    const prod = await Product.create(req.body);
    res.status(201).json(prod);
  } catch (err) {
    res.status(400).json({ message: "Erreur création produit" });
  }
});

// PUT /api/products/:id (admin)
router.put("/:id", auth, isAdmin, async (req, res) => {
  try {
    const prod = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true
    });
    if (!prod) return res.status(404).json({ message: "Produit non trouvé" });
    res.json(prod);
  } catch (err) {
    res.status(400).json({ message: "Erreur mise à jour produit" });
  }
});

// DELETE /api/products/:id (admin)
router.delete("/:id", auth, isAdmin, async (req, res) => {
  try {
    const prod = await Product.findByIdAndDelete(req.params.id);
    if (!prod) return res.status(404).json({ message: "Produit non trouvé" });
    res.json({ message: "Produit supprimé" });
  } catch (err) {
    res.status(400).json({ message: "Erreur suppression produit" });
  }
});

module.exports = router;
