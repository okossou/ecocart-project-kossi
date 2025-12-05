const express = require("express");
const Order = require("../models/Order");
const auth = require("../middleware/auth");
const isAdmin = require("../middleware/isAdmin");
const generateInvoice = require("../utils/generateInvoice");

const router = express.Router();

// POST /api/orders
router.post("/", auth, async (req, res) => {
  try {
    const { items } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Panier vide" });
    }

    const totalAmount = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    // 1) Créer commande
    let order = await Order.create({
      user: req.user.id,
      items: items.map((i) => ({
        product: i.productId,
        quantity: i.quantity,
        price: i.price,
      })),
      totalAmount,
    });

    // 2) Peupler pour la facture (besoin du nom produit)
    order = await Order.findById(order._id)
      .populate("items.product")
      .populate("user", "email");

    // 3) Générer facture PDF
    const invoicePath = generateInvoice(order);

    // 4) Sauvegarder chemin facture dans la commande
    order.invoicePath = invoicePath;
    await order.save();

    res.status(201).json(order);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// GET /api/orders/my
router.get("/my", auth, async (req, res) => {
  const orders = await Order.find({ user: req.user.id })
    .populate("items.product")
    .sort({ createdAt: -1 });
  res.json(orders);
});

// GET /api/orders (admin)
router.get("/", auth, isAdmin, async (req, res) => {
  const orders = await Order.find()
    .populate("user", "name email")
    .populate("items.product")
    .sort({ createdAt: -1 });
  res.json(orders);
});

// PUT /api/orders/:id/status (admin)
router.put("/:id/status", auth, isAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!order) return res.status(404).json({ message: "Commande non trouvée" });
    res.json(order);
  } catch (err) {
    res.status(400).json({ message: "Erreur mise à jour statut" });
  }
});

module.exports = router;
