const express = require("express");
const pool    = require("../db");
const { authMiddleware, adminOnly } = require("../middleware/auth");
const { sendOrderStatusEmail, sendReceiptEmail } = require("../email");

const router = express.Router();
router.use(authMiddleware);

// ─── GET /api/orders ───────────────────────────────────────────────────────────
router.get("/", async (req, res) => {
  try {
    let rows;
    if (req.user.role === "admin") {
      [rows] = await pool.execute(
        `SELECT o.*, u.full_name AS customer_name, u.email AS customer_email
         FROM orders o
         JOIN users u ON o.user_id = u.id
         ORDER BY o.created_at DESC`
      );
    } else {
      [rows] = await pool.execute(
        "SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC",
        [req.user.id]
      );
    }
    return res.json({ orders: rows });
  } catch(err) {
    console.error("Get orders error:", err);
    return res.status(500).json({ error: "Server error." });
  }
});

// ─── POST /api/orders ─────────────────────────────────────────────────────────
router.post("/", async (req, res) => {
  const { service, items, pickup_date, pickup_time, address, instructions, price } = req.body;
  if (!service || !items) {
    return res.status(400).json({ error: "service and items are required." });
  }
  try {
    const [result] = await pool.execute(
      `INSERT INTO orders
         (user_id, service, items, pickup_date, pickup_time, address, instructions, price)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id, service,
        Array.isArray(items) ? items.join(", ") : items,
        pickup_date || null, pickup_time || null,
        address || null, instructions || null,
        price || 0,
      ]
    );
    const [rows] = await pool.execute("SELECT * FROM orders WHERE id = ?", [result.insertId]);

    // Send confirmation email
    const [userRows] = await pool.execute("SELECT full_name, email FROM users WHERE id = ?", [req.user.id]);
    if (userRows.length) {
      await sendOrderStatusEmail(userRows[0].email, userRows[0].full_name, result.insertId, "Pending", service);
    }

    return res.status(201).json({ message: "Order placed.", order: rows[0] });
  } catch(err) {
    console.error("Place order error:", err);
    return res.status(500).json({ error: "Server error." });
  }
});

// ─── GET /api/orders/:id ──────────────────────────────────────────────────────
router.get("/:id", async (req, res) => {
  try {
    const [rows] = await pool.execute("SELECT * FROM orders WHERE id = ?", [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: "Order not found." });
    const order = rows[0];
    if (req.user.role !== "admin" && order.user_id !== req.user.id) {
      return res.status(403).json({ error: "Access denied." });
    }
    return res.json({ order });
  } catch(err) {
    console.error("Get order error:", err);
    return res.status(500).json({ error: "Server error." });
  }
});

// ─── PATCH /api/orders/:id/status (Admin only) ────────────────────────────────
router.patch("/:id/status", adminOnly, async (req, res) => {
  const { status } = req.body;
  const validStatuses = ["Pending","Picked Up","Washing","Drying","Ready","Delivered","Cancelled"];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${validStatuses.join(", ")}` });
  }
  try {
    const [rows] = await pool.execute(
      `SELECT o.*, u.full_name AS customer_name, u.email AS customer_email
       FROM orders o JOIN users u ON o.user_id = u.id
       WHERE o.id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: "Order not found." });

    await pool.execute("UPDATE orders SET status = ? WHERE id = ?", [status, req.params.id]);

    const order = rows[0];

    // Send status update email
    await sendOrderStatusEmail(order.customer_email, order.customer_name, order.id, status, order.service);

    // If delivered, also send receipt email
    if (status === "Delivered") {
      const updatedOrder = { ...order, status, updated_at: new Date() };
      await sendReceiptEmail(order.customer_email, order.customer_name, updatedOrder);
    }

    return res.json({ message: "Order status updated.", status });
  } catch(err) {
    console.error("Update status error:", err);
    return res.status(500).json({ error: "Server error." });
  }
});

module.exports = router;