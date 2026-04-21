const express = require("express");
const bcrypt  = require("bcryptjs");
const pool    = require("../db");
const { authMiddleware, adminOnly } = require("../middleware/auth");

const router = express.Router();

// All routes here require a valid JWT
router.use(authMiddleware);

// ─── GET /api/users/me ─────────────────────────────────────────────────────────
// Returns the logged-in user's profile data
router.get("/me", async (req, res) => {
  try {
    const [rows] = await pool.execute(
      "SELECT id, full_name, email, phone, address, role, created_at FROM users WHERE id = ?",
      [req.user.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: "User not found." });
    }
    return res.json({ user: rows[0] });
  } catch (err) {
    console.error("Get profile error:", err);
    return res.status(500).json({ error: "Server error." });
  }
});

// ─── PATCH /api/users/me ───────────────────────────────────────────────────────
// Updates the logged-in user's profile (full_name, phone, address)
router.patch("/me", async (req, res) => {
  const { full_name, phone, address } = req.body;

  if (!full_name || full_name.trim() === "") {
    return res.status(400).json({ error: "full_name cannot be empty." });
  }

  try {
    await pool.execute(
      "UPDATE users SET full_name = ?, phone = ?, address = ? WHERE id = ?",
      [full_name.trim(), phone || null, address || null, req.user.id]
    );

    const [rows] = await pool.execute(
      "SELECT id, full_name, email, phone, address, role FROM users WHERE id = ?",
      [req.user.id]
    );
    return res.json({ message: "Profile updated.", user: rows[0] });
  } catch (err) {
    console.error("Update profile error:", err);
    return res.status(500).json({ error: "Server error." });
  }
});

// ─── PATCH /api/users/me/password ─────────────────────────────────────────────
// Changes the logged-in user's password
router.patch("/me/password", async (req, res) => {
  const { current_password, new_password } = req.body;

  if (!current_password || !new_password) {
    return res.status(400).json({ error: "current_password and new_password are required." });
  }
  if (new_password.length < 8) {
    return res.status(400).json({ error: "New password must be at least 8 characters." });
  }

  try {
    const [rows] = await pool.execute(
      "SELECT password FROM users WHERE id = ?",
      [req.user.id]
    );

    const isMatch = await bcrypt.compare(current_password, rows[0].password);
    if (!isMatch) {
      return res.status(401).json({ error: "Current password is incorrect." });
    }

    const hashed = await bcrypt.hash(new_password, 12);
    await pool.execute("UPDATE users SET password = ? WHERE id = ?", [hashed, req.user.id]);

    return res.json({ message: "Password changed successfully." });
  } catch (err) {
    console.error("Change password error:", err);
    return res.status(500).json({ error: "Server error." });
  }
});

// ─── GET /api/users (Admin only) ──────────────────────────────────────────────
// Returns all users — admin dashboard
router.get("/", adminOnly, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      "SELECT id, full_name, email, phone, role, created_at, (SELECT COUNT(*) FROM orders WHERE user_id = users.id) AS order_count FROM users ORDER BY created_at DESC"
    );
    return res.json({ users: rows });
  } catch (err) {
    console.error("Get all users error:", err);
    return res.status(500).json({ error: "Server error." });
  }
});

module.exports = router;