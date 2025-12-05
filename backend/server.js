require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");

// Routes existantes
const authRoutes = require("./routes/auth.routes");
const productRoutes = require("./routes/product.routes");
const orderRoutes = require("./routes/order.routes");
const chatbotRoutes = require("./routes/chatbot.routes");
const faqRoutes = require("./routes/faq.routes");

// 🔥 NOUVELLE ROUTE UTILISATEURS (Que je t’ai créée)
const userRoutes = require("./routes/user.routes");

const app = express();

// CORS (frontend React)
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

// Connexion MongoDB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connecté"))
  .catch((err) => console.log(err));

// Test API
app.get("/", (req, res) => res.json({ message: "EcoCart API OK" }));

// ROUTES API
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);   // 👈 AJOUT UTILISATEURS
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/chat", chatbotRoutes);
app.use("/api/faq", faqRoutes);

// Lancement serveur
app.listen(process.env.PORT, () => {
  console.log("🚀 Backend sur http://localhost:" + process.env.PORT);
});
