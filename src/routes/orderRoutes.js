const express = require("express");
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getOrder,
  updateOrderToPaid,
  getAllOrders,
  updateOrderStatus,
} = require("../controllers/orderController");
const { protect, authorize } = require("../middleware/auth");

router.use(protect);

// IMPORTANT: specific routes must come BEFORE /:id param routes
router.get("/my-orders", getMyOrders);
router.get("/all", authorize("admin"), getAllOrders);   // /api/orders/all

router.post("/", createOrder);
router.get("/:id", getOrder);
router.put("/:id/pay", updateOrderToPaid);
router.put("/:id/status", authorize("admin"), updateOrderStatus);

module.exports = router;
