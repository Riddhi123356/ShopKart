const asyncHandler = require("express-async-handler");
const Order = require("../models/Order");
const Product = require("../models/Product");
const User = require("../models/User");

// @desc    Get admin dashboard summary stats
// @route   GET /api/admin/stats
// @access  Private/Admin
const getDashboardStats = asyncHandler(async (req, res) => {
  const [totalProducts, totalUsers, totalOrders, orders] = await Promise.all([
    Product.countDocuments(),
    User.countDocuments({ role: "customer" }),
    Order.countDocuments(),
    Order.find({}).select("totalPrice status createdAt"),
  ]);

  const totalRevenue = orders.reduce((sum, o) => sum + (o.totalPrice || 0), 0);

  const statusCounts = orders.reduce((acc, o) => {
    acc[o.status] = (acc[o.status] || 0) + 1;
    return acc;
  }, {});

  const lowStockProducts = await Product.find({ stock: { $lte: 5 } })
    .select("title stock images")
    .limit(5);

  res.json({
    success: true,
    stats: {
      totalProducts,
      totalUsers,
      totalOrders,
      totalRevenue,
      statusCounts,
      lowStockProducts,
    },
  });
});

module.exports = { getDashboardStats };
