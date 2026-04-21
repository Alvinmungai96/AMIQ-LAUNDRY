const express = require("express");
const pool    = require("../db");
const { authMiddleware, adminOnly } = require("../middleware/auth");

const router = express.Router();

router.use(authMiddleware);

// ─── GET /api/orders ───────────────────────────────────────────────────────────
// Customer: returns their own orders
// Admin:    returns all orders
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
  } catch (err) {
    console.error("Get orders error:", err);
    return res.status(500).json({ error: "Server error." });
  }
});

// ─── POST /api/orders ─────────────────────────────────────────────────────────
// Customer places a new order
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
        req.user.id,
        service,
        Array.isArray(items) ? items.join(", ") : items,
        pickup_date || null,
        pickup_time || null,
        address     || null,
        instructions|| null,
        price       || 0,
      ]
    );

    const [rows] = await pool.execute("SELECT * FROM orders WHERE id = ?", [result.insertId]);
    return res.status(201).json({ message: "Order placed.", order: rows[0] });
  } catch (err) {
    console.error("Place order error:", err);
    return res.status(500).json({ error: "Server error." });
  }
});

// ─── GET /api/orders/:id ──────────────────────────────────────────────────────
// Returns a single order (customer can only see their own)
router.get("/:id", async (req, res) => {
  try {
    const [rows] = await pool.execute("SELECT * FROM orders WHERE id = ?", [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: "Order not found." });

    const order = rows[0];
    if (req.user.role !== "admin" && order.user_id !== req.user.id) {
      return res.status(403).json({ error: "Access denied." });
    }
    return res.json({ order });
  } catch (err) {
    console.error("Get order error:", err);
    return res.status(500).json({ error: "Server error." });
  }
});

// ─── PATCH /api/orders/:id/status (Admin only) ────────────────────────────────
// Admin updates an order's status
router.patch("/:id/status", adminOnly, async (req, res) => {
  const { status } = req.body;
  const validStatuses = ["Pending","Picked Up","Washing","Drying","Ready","Delivered","Cancelled"];

  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: `status must be one of: ${validStatuses.join(", ")}` });
  }

  try {
    const [rows] = await pool.execute("SELECT id FROM orders WHERE id = ?", [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: "Order not found." });

    await pool.execute("UPDATE orders SET status = ? WHERE id = ?", [status, req.params.id]);
    return res.json({ message: "Order status updated.", status });
  } catch (err) {
    console.error("Update status error:", err);
    return res.status(500).json({ error: "Server error." });
  }
});

module.exports = router;