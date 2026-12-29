import pool from "../config/db.js";
import { publishOrderEvent } from "../config/rabbitmq.js";

// POST /api/orders (Customer order place karega)
export const createOrder = async (req, res) => {
  const { items, shippingAddress, paymentMethod = "COD" } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "Order items are required" });
  }
  if (!shippingAddress) {
    return res.status(400).json({ message: "Shipping address is required" });
  }

  const totalAmount = items.reduce(
    (sum, item) => sum + Number(item.price) * Number(item.quantity),
    0,
  );

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const orderResult = await client.query(
      `INSERT INTO orders (user_id, total_amount, payment_method, shipping_address)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [
        req.user.id,
        totalAmount,
        paymentMethod,
        JSON.stringify(shippingAddress),
      ],
    );

    const order = orderResult.rows[0];
    const orderItems = [];

    for (const item of items) {
      const itemResult = await client.query(
        `INSERT INTO order_items (order_id, product_id, name, price, quantity, image)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`,
        [
          order.id,
          item.productId,
          item.name,
          Number(item.price),
          Number(item.quantity),
          item.image || "",
        ],
      );
      orderItems.push(itemResult.rows[0]);
    }

    await client.query("COMMIT");

    // Async event bhejein RabbitMQ par (Notification Service isse sunega)
    await publishOrderEvent({
      event: "ORDER_CREATED",
      orderId: order.id,
      userId: req.user.id,
      totalAmount: order.total_amount,
      status: order.status,
      createdAt: order.created_at,
    });

    res.status(201).json({
      message: "Order placed successfully",
      order: { ...order, items: orderItems },
    });
  } catch (error) {
    await client.query("ROLLBACK");
    res
      .status(500)
      .json({ message: "Failed to place order", error: error.message });
  } finally {
    client.release();
  }
};

// GET /api/orders/my-orders (Logged-in user ke saare orders)
export const getMyOrders = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT o.*, COALESCE(json_agg(oi.*) FILTER (WHERE oi.id IS NOT NULL), '[]') AS items
       FROM orders o
       LEFT JOIN order_items oi ON o.id = oi.order_id
       WHERE o.user_id = $1
       GROUP BY o.id
       ORDER BY o.created_at DESC`,
      [req.user.id],
    );
    res.status(200).json({ orders: result.rows });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to fetch orders", error: error.message });
  }
};

// GET /api/orders (Admin only — saare orders)
export const getAllOrders = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT o.*, COALESCE(json_agg(oi.*) FILTER (WHERE oi.id IS NOT NULL), '[]') AS items
       FROM orders o
       LEFT JOIN order_items oi ON o.id = oi.order_id
       GROUP BY o.id
       ORDER BY o.created_at DESC`,
    );
    res.status(200).json({ total: result.rows.length, orders: result.rows });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to fetch all orders", error: error.message });
  }
};

// PATCH /api/orders/:id/status (Admin only — status update: SHIPPED, DELIVERED, etc.)
export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = [
      "PENDING",
      "PROCESSING",
      "SHIPPED",
      "DELIVERED",
      "CANCELLED",
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid order status" });
    }

    const result = await pool.query(
      `UPDATE orders
       SET status = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [status, req.params.id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.status(200).json({
      message: "Order status updated",
      order: result.rows[0],
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to update status", error: error.message });
  }
};
