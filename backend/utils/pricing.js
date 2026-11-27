const Product = require("../models/Product");

const calculateOrderAmounts = async (orderItems) => {
  if (!orderItems || orderItems.length === 0) {
    const err = new Error("No order items provided");
    err.statusCode = 400;
    throw err;
  }

  let itemsPrice = 0;
  const validatedItems = [];

  for (const item of orderItems) {
    const product = await Product.findById(item.product);
    if (!product) {
      const err = new Error(`Product not found: ${item.product}`);
      err.statusCode = 404;
      throw err;
    }
    if (product.stock < item.qty) {
      const err = new Error(`Insufficient stock for ${product.title}`);
      err.statusCode = 400;
      throw err;
    }
    itemsPrice += product.price * item.qty;
    validatedItems.push({
      product: product._id,
      title: product.title,
      image: product.images[0],
      price: product.price,
      qty: item.qty,
    });
  }

  const shippingPrice = itemsPrice > 499 ? 0 : 49;
  const taxPrice = Number((itemsPrice * 0.02).toFixed(2));
  const totalPrice = Number((itemsPrice + shippingPrice + taxPrice).toFixed(2));

  return { itemsPrice, shippingPrice, taxPrice, totalPrice, validatedItems };
};

module.exports = { calculateOrderAmounts };