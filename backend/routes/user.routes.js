const express = require("express");
const router = express.Router();
const User = require("../models/User");
const auth = require("../middleware/auth");
const isAdmin = require("../middleware/isAdmin");

// -----------------------------------------------------
//   GET /users  (admin uniquement)
// -----------------------------------------------------
router.get("/", auth, isAdmin, async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// -----------------------------------------------------
//   PUT /users/:id/role   (changer rôle user/admin)
// -----------------------------------------------------
router.put("/:id/role", auth, isAdmin, async (req, res) => {
  try {
    const { role } = req.body;

    if (!role || !["user", "admin"].includes(role)) {
      return res.status(400).json({ message: "Rôle invalide" });
    }

    const updated = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select("-password");

    if (!updated) return res.status(404).json({ message: "Utilisateur introuvable" });

    res.json({ message: "Rôle mis à jour", user: updated });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

// -----------------------------------------------------
//   DELETE /users/:id  (supprimer un compte utilisateur)
// -----------------------------------------------------
router.delete("/:id", auth, isAdmin, async (req, res) => {
  try {
    const removed = await User.findByIdAndDelete(req.params.id);

    if (!removed)
      return res.status(404).json({ message: "Utilisateur introuvable" });

    res.json({ message: "Utilisateur supprimé" });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur" });
  }
});

module.exports = router;
