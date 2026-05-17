const Cart = require("../models/Cart");
const Product = require("../models/Product");
const { asyncHandler } = require("../middleware/error");

// @desc    Get user's cart
// @route   GET /api/cart
// @access  Private
const getCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id }).populate(
    "items.product",
    "name images price stock"
  );

  if (!cart) {
    return res.status(200).json({
      success: true,
      cart: { items: [], totalPrice: 0, totalItems: 0 },
    });
  }

  res.status(200).json({ success: true, cart });
});

// @desc    Add item to cart (or update quantity if exists)
// @route   POST /api/cart
// @access  Private
const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;

  const product = await Product.findById(productId);
  if (!product) {
    return res
      .status(404)
      .json({ success: false, message: "Product not found." });
  }

  if (product.stock < quantity) {
    return res
      .status(400)
      .json({ success: false, message: "Insufficient stock." });
  }

  let cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    cart = new Cart({ user: req.user._id, items: [] });
  }

  const existingItem = cart.items.find(
    (item) => item.product.toString() === productId
  );

  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.items.push({ product: productId, quantity, price: product.price });
  }

  await cart.save();
  res.status(200).json({ success: true, message: "Item added to cart!", cart });
});

// @desc    Update cart item quantity
// @route   PUT /api/cart/:productId
// @access  Private
const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    return res.status(404).json({ success: false, message: "Cart not found." });
  }

  const item = cart.items.find(
    (item) => item.product.toString() === req.params.productId
  );

  if (!item) {
    return res
      .status(404)
      .json({ success: false, message: "Item not in cart." });
  }

  item.quantity = quantity;
  await cart.save();

  res.status(200).json({ success: true, message: "Cart updated!", cart });
});

// @desc    Remove item from cart
// @route   DELETE /api/cart/:productId
// @access  Private
const removeFromCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    return res.status(404).json({ success: false, message: "Cart not found." });
  }

  cart.items = cart.items.filter(
    (item) => item.product.toString() !== req.params.productId
  );

  await cart.save();
  res.status(200).json({ success: true, message: "Item removed!", cart });
});

// @desc    Clear entire cart
// @route   DELETE /api/cart
// @access  Private
const clearCart = asyncHandler(async (req, res) => {
  await Cart.findOneAndUpdate(
    { user: req.user._id },
    { items: [], totalPrice: 0, totalItems: 0 }
  );

  res.status(200).json({ success: true, message: "Cart cleared." });
});

module.exports = { getCart, addToCart, updateCartItem, removeFromCart, clearCart };
