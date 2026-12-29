import redisClient from "../config/redisClient.js";

const CART_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

const getCartKey = (userId) => `cart:${userId}`;

const calculateTotals = (items) => {
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  return { totalItems, totalPrice };
};
// GET /api/cart — User ka cart dekhein
export const getCart = async (req, res) => {
  try {
    const key = getCartKey(req.user.id);
    const data = await redisClient.get(key);
    const items = data ? JSON.parse(data) : [];
    const { totalItems, totalPrice } = calculateTotals(items);

    res.status(200).json({
      userId: req.user.id,
      items,
      totalItems,
      totalPrice,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to fetch cart", error: error.message });
  }
};
// POST /api/cart/items — Item add ya quantity update karein
export const addToCart = async (req, res) => {
  try {
    const { productId, name, price, image, quantity = 1 } = req.body;

    if (!productId || !name || price === undefined) {
      return res
        .status(400)
        .json({ message: "productId, name, and price are required" });
    }

    const key = getCartKey(req.user.id);
    const data = await redisClient.get(key);
    let items = data ? JSON.parse(data) : [];

    const existingIndex = items.findIndex((i) => i.productId === productId);
    if (existingIndex > -1) {
      items[existingIndex].quantity += Number(quantity);
    } else {
      items.push({
        productId,
        name,
        price: Number(price),
        image: image || "",
        quantity: Number(quantity),
      });
    }

    await redisClient.set(key, JSON.stringify(items), { EX: CART_TTL_SECONDS });
    const { totalItems, totalPrice } = calculateTotals(items);

    res.status(200).json({
      message: "Cart updated",
      items,
      totalItems,
      totalPrice,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to add item", error: error.message });
  }
};
// PUT /api/cart/items/:productId — Exact quantity set karein
export const updateCartItemQuantity = async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;

    if (!quantity || Number(quantity) < 1) {
      return res.status(400).json({ message: "Quantity must be at least 1" });
    }

    const key = getCartKey(req.user.id);
    const data = await redisClient.get(key);
    let items = data ? JSON.parse(data) : [];

    const item = items.find((i) => i.productId === productId);
    if (!item) {
      return res.status(404).json({ message: "Item not found in cart" });
    }

    item.quantity = Number(quantity);
    await redisClient.set(key, JSON.stringify(items), { EX: CART_TTL_SECONDS });
    const { totalItems, totalPrice } = calculateTotals(items);

    res.status(200).json({
      message: "Quantity updated",
      items,
      totalItems,
      totalPrice,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to update quantity", error: error.message });
  }
};

// DELETE /api/cart/items/:productId — Ek item remove karein
export const removeFromCart = async (req, res) => {
  try {
    const { productId } = req.params;
    const key = getCartKey(req.user.id);
    const data = await redisClient.get(key);
    let items = data ? JSON.parse(data) : [];

    items = items.filter((i) => i.productId !== productId);
    await redisClient.set(key, JSON.stringify(items), { EX: CART_TTL_SECONDS });
    const { totalItems, totalPrice } = calculateTotals(items);

    res.status(200).json({
      message: "Item removed from cart",
      items,
      totalItems,
      totalPrice,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to remove item", error: error.message });
  }
};

// DELETE /api/cart — Poora cart khaali karein (Order place hone ke baad)
export const clearCart = async (req, res) => {
  try {
    const key = getCartKey(req.user.id);
    await redisClient.del(key);

    res.status(200).json({
      message: "Cart cleared",
      items: [],
      totalItems: 0,
      totalPrice: 0,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to clear cart", error: error.message });
  }
};
