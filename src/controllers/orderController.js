const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const Order = require("../models/Order");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const { asyncHandler } = require("../middleware/error");

// @desc    Create order + Stripe Payment Intent
// @route   POST /api/orders
// @access  Private
const createOrder = asyncHandler(async (req, res) => {
  const { shippingAddress, paymentMethod } = req.body;

  // Get user's cart
  const cart = await Cart.findOne({ user: req.user._id }).populate(
    "items.product",
    "name images price stock"
  );

  if (!cart || cart.items.length === 0) {
    return res
      .status(400)
      .json({ success: false, message: "Cart is empty." });
  }

  // Verify stock availability for all items
  for (const item of cart.items) {
    if (item.product.stock < item.quantity) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock for: ${item.product.name}`,
      });
    }
  }

  // Build order items
  const orderItems = cart.items.map((item) => ({
    product: item.product._id,
    name: item.product.name,
    image: item.product.images[0]?.url || "",
    price: item.price,
    quantity: item.quantity,
  }));

  const itemsPrice = cart.totalPrice;
  const shippingPrice = itemsPrice > 500 ? 0 : 50; // Free shipping over ₹500
  const taxPrice = Math.round(itemsPrice * 0.18); // 18% GST
  const totalPrice = itemsPrice + shippingPrice + taxPrice;

  // Create Stripe Payment Intent if paying online
  let paymentIntentId = null;
  let clientSecret = null;

  if (paymentMethod === "stripe") {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(totalPrice * 100), // Stripe needs amount in paise
      currency: "inr",
      metadata: { userId: req.user._id.toString() },
    });
    paymentIntentId = paymentIntent.id;
    clientSecret = paymentIntent.client_secret;
  }

  // Create the order
  const order = await Order.create({
    user: req.user._id,
    orderItems,
    shippingAddress,
    paymentMethod,
    paymentResult: paymentIntentId
      ? { stripePaymentIntentId: paymentIntentId }
      : {},
    itemsPrice,
    shippingPrice,
    taxPrice,
    totalPrice,
  });

  // Reduce stock for each product
  for (const item of cart.items) {
    await Product.findByIdAndUpdate(item.product._id, {
      $inc: { stock: -item.quantity },
    });
  }

  // Clear the cart after order
  await Cart.findOneAndUpdate(
    { user: req.user._id },
    { items: [], totalPrice: 0, totalItems: 0 }
  );

  res.status(201).json({
    success: true,
    message: "Order placed successfully!",
    order,
    clientSecret, // Frontend uses this to confirm Stripe payment
  });
});

// @desc    Get logged-in user's orders
// @route   GET /api/orders/my-orders
// @access  Private
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({
    createdAt: -1,
  });
  res.status(200).json({ success: true, orders });
});

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private
const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate(
    "user",
    "name email"
  );

  if (!order) {
    return res
      .status(404)
      .json({ success: false, message: "Order not found." });
  }

  // User can only see their own orders (admins see all)
  if (
    order.user._id.toString() !== req.user._id.toString() &&
    req.user.role !== "admin"
  ) {
    return res.status(403).json({ success: false, message: "Access denied." });
  }

  res.status(200).json({ success: true, order });
});

// @desc    Mark order as paid (after Stripe confirms)
// @route   PUT /api/orders/:id/pay
// @access  Private
const updateOrderToPaid = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    return res
      .status(404)
      .json({ success: false, message: "Order not found." });
  }

  order.isPaid = true;
  order.orderStatus = "processing";
  order.paymentResult.status = "paid";
  order.paymentResult.paidAt = new Date();

  await order.save();
  res.status(200).json({ success: true, message: "Payment confirmed!", order });
});

// @desc    Get all orders (Admin only)
// @route   GET /api/orders
// @access  Private/Admin
const getAllOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find()
    .populate("user", "name email")
    .sort({ createdAt: -1 });

  res.status(200).json({ success: true, total: orders.length, orders });
});

// @desc    Update order status (Admin only)
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const order = await Order.findByIdAndUpdate(
    req.params.id,
    {
      orderStatus: status,
      ...(status === "delivered" && { isDelivered: true, deliveredAt: new Date() }),
    },
    { new: true }
  );

  if (!order) {
    return res
      .status(404)
      .json({ success: false, message: "Order not found." });
  }

  res.status(200).json({ success: true, message: "Order status updated!", order });
});

module.exports = {
  createOrder,
  getMyOrders,
  getOrder,
  updateOrderToPaid,
  getAllOrders,
  updateOrderStatus,
};
