const express = require("express");
const Faq = require("../models/Faq");

const router = express.Router();

function ruleBasedAnswer(message) {
  const txt = message.toLowerCase();

  if (txt.includes("livraison") || txt.includes("delivery")) {
    return "Nos délais de livraison sont généralement de 3 à 5 jours ouvrables.";
  }
  if (txt.includes("paiement") || txt.includes("paypal")) {
    return "Le paiement se fait actuellement via PayPal de manière sécurisée.";
  }
  if (txt.includes("compte") || txt.includes("inscription")) {
    return "Vous pouvez créer un compte en cliquant sur « Inscription » dans le menu.";
  }
  if (
    txt.includes("bonjour") ||
    txt.includes("salut") ||
    txt.includes("bonsoir")
  ) {
    return "Bonjour 👋! Comment puis-je vous aider aujourd’hui ?";
  }

  return null;
}

router.post("/", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message || !message.trim()) {
      return res.json({ reply: "Merci de saisir une question." });
    }

    const rule = ruleBasedAnswer(message);
    if (rule) return res.json({ reply: rule });

    const words = message.split(" ").join("|");
    const regex = new RegExp(words, "i");

    const faq = await Faq.findOne({
      $or: [{ question: regex }, { tags: regex }]
    });

    if (faq) {
      return res.json({ reply: faq.answer });
    }

    res.json({
      reply:
        "Je ne suis pas sûr de comprendre. Vous pouvez reformuler ou consulter la page FAQ."
    });
  } catch (err) {
    res
      .status(500)
      .json({ reply: "Erreur serveur du chatbot. Réessayez plus tard." });
  }
});

module.exports = router;
