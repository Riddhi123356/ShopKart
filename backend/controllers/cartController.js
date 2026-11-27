const asyncHandler = require("express-async-handler");
const Cart = require("../models/Cart");
const Product = require("../models/Product");

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  return cart;
};

// @desc    Get logged-in user's cart
// @route   GET /api/cart
// @access  Private
const getCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id }).populate(
    "items.product",
    "title images price stock discountPercent mrp"
  );
  res.json({ success: true, cart: cart || { items: [] } });
});

// @desc    Add item to cart
// @route   POST /api/cart
// @access  Private
const addToCart = asyncHandler(async (req, res) => {
  const { productId, qty = 1 } = req.body;
  const product = await Product.findById(productId);

  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }
  if (product.stock < qty) {
    res.status(400);
    throw new Error("Not enough stock available");
  }

  const cart = await getOrCreateCart(req.user._id);
  const existingItem = cart.items.find((i) => i.product.toString() === productId);

  if (existingItem) {
    existingItem.qty += Number(qty);
  } else {
    cart.items.push({ product: productId, qty });
  }

  await cart.save();
  const populated = await cart.populate("items.product", "title images price stock discountPercent mrp");
  res.status(201).json({ success: true, cart: populated });
});

// @desc    Update item qty in cart
// @route   PUT /api/cart/:productId
// @access  Private
const updateCartItem = asyncHandler(async (req, res) => {
  const { qty } = req.body;
  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.find((i) => i.product.toString() === req.params.productId);

  if (!item) {
    res.status(404);
    throw new Error("Item not found in cart");
  }

  if (qty <= 0) {
    cart.items = cart.items.filter((i) => i.product.toString() !== req.params.productId);
  } else {
    item.qty = qty;
  }

  await cart.save();
  const populated = await cart.populate("items.product", "title images price stock discountPercent mrp");
  res.json({ success: true, cart: populated });
});

// @desc    Remove item from cart
// @route   DELETE /api/cart/:productId
// @access  Private
const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = cart.items.filter((i) => i.product.toString() !== req.params.productId);
  await cart.save();
  const populated = await cart.populate("items.product", "title images price stock discountPercent mrp");
  res.json({ success: true, cart: populated });
});

// @desc    Clear entire cart
// @route   DELETE /api/cart
// @access  Private
const clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = [];
  await cart.save();
  res.json({ success: true, cart });
});

module.exports = { getCart, addToCart, updateCartItem, removeCartItem, clearCart };
