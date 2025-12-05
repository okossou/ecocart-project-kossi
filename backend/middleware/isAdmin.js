// Vérifie si l'utilisateur est admin
module.exports = function (req, res, next) {
  if (!req.user) {
    return res.status(401).json({ message: "Non autorisé" });
  }

  if (req.user.role !== "admin") {
    return res.status(403).json({ 
      message: "Accès refusé : seul un admin peut faire cette action" 
    });
  }

  next();
};
