const express = require("express");
const router = express.Router();
const Order = require("../models/Order");
const User = require("../models/User");
const Product = require("../models/Product");
const auth = require("../middleware/auth");
const isAdmin = require("../middleware/isAdmin");

router.get("/", auth, isAdmin, async (req, res) => {
  const orders = await Order.find().populate("items.product");
  const users = await User.countDocuments();

  const totalSales = orders.reduce((s, o) => s + o.totalAmount, 0);

  const statusCount = {};
  for (let o of orders) {
    statusCount[o.status] = (statusCount[o.status] || 0) + 1;
  }

  const productSales = {};

  orders.forEach((order) => {
    order.items.forEach((item) => {
      const id = item.product._id;
      if (!productSales[id]) {
        productSales[id] = {
          name: item.product.name,
          totalQuantity: 0,
        };
      }
      productSales[id].totalQuantity += item.quantity;
    });
  });

  res.json({
    orderCount: orders.length,
    userCount: users,
    totalSales,
    topProducts: Object.values(productSales),
    statusCount,
  });
});

module.exports = router;
