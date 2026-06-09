const express = require("express");
const bcrypt  = require("bcryptjs");
const jwt     = require("jsonwebtoken");
const pool    = require("../db");
const { sendPasswordResetEmail } = require("../email");

const router = express.Router();

// ─── POST /api/reset/request ──────────────────────────────────────────────────
router.post("/request", async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: "Email is required." });

  try {
    const [rows] = await pool.execute(
      "SELECT id, full_name, email FROM users WHERE email = ?",
      [email.toLowerCase().trim()]
    );

    // Always return success even if email not found (security best practice)
    if (rows.length === 0) {
      return res.json({ message: "If that email exists, a reset link has been sent." });
    }

    const user = rows[0];

    // Create a reset token valid for 1 hour
    const resetToken = jwt.sign(
      { id: user.id, email: user.email, purpose: "reset" },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
    await sendPasswordResetEmail(user.email, user.full_name, resetLink);

    return res.json({ message: "If that email exists, a reset link has been sent." });
  } catch(err) {
    console.error("Reset request error:", err);
    return res.status(500).json({ error: "Server error." });
  }
});

// ─── POST /api/reset/confirm ──────────────────────────────────────────────────
router.post("/confirm", async (req, res) => {
  const { token, new_password } = req.body;
  if (!token || !new_password) {
    return res.status(400).json({ error: "token and new_password are required." });
  }
  if (new_password.length < 8) {
    return res.status(400).json({ error: "Password must be at least 8 characters." });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.purpose !== "reset") {
      return res.status(400).json({ error: "Invalid reset token." });
    }
    const hashed = await bcrypt.hash(new_password, 12);
    await pool.execute("UPDATE users SET password = ? WHERE id = ?", [hashed, decoded.id]);
    return res.json({ message: "Password reset successfully. You can now log in." });
  } catch(err) {
    return res.status(400).json({ error: "Reset link is invalid or has expired." });
  }
});

module.exports = router;