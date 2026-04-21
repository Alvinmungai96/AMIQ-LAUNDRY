const express  = require("express");
const bcrypt   = require("bcryptjs");
const jwt      = require("jsonwebtoken");
const pool     = require("../db");

const router = express.Router();

// ─── POST /api/auth/signup ─────────────────────────────────────────────────────
// Body: { full_name, email, password, role }
// Creates a new user, returns JWT + user data
router.post("/signup", async (req, res) => {
  const { full_name, email, password, role } = req.body;

  // Basic validation
  if (!full_name || !email || !password) {
    return res.status(400).json({ error: "full_name, email and password are required." });
  }
  if (!["customer", "admin"].includes(role)) {
    return res.status(400).json({ error: "role must be 'customer' or 'admin'." });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: "Password must be at least 8 characters." });
  }

  try {
    // Check if email already registered
    const [existing] = await pool.execute(
      "SELECT id FROM users WHERE email = ?",
      [email.toLowerCase()]
    );
    if (existing.length > 0) {
      return res.status(409).json({ error: "An account with this email already exists." });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Insert user
    const [result] = await pool.execute(
      "INSERT INTO users (full_name, email, password, role) VALUES (?, ?, ?, ?)",
      [full_name.trim(), email.toLowerCase().trim(), hashedPassword, role]
    );

    const userId = result.insertId;

    // Sign JWT
    const token = jwt.sign(
      { id: userId, email: email.toLowerCase(), role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    return res.status(201).json({
      message: "Account created successfully.",
      token,
      user: {
        id:        userId,
        full_name: full_name.trim(),
        email:     email.toLowerCase().trim(),
        role,
        phone:     null,
        address:   null,
      },
    });
  } catch (err) {
    console.error("Signup error:", err);
    return res.status(500).json({ error: "Server error. Please try again." });
  }
});

// ─── POST /api/auth/login ──────────────────────────────────────────────────────
// Body: { email, password }
// Returns JWT + user data on success
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  try {
    // Find user by email
    const [rows] = await pool.execute(
      "SELECT id, full_name, email, password, role, phone, address FROM users WHERE email = ?",
      [email.toLowerCase().trim()]
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: "No account found with that email." });
    }

    const user = rows[0];

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: "Incorrect password." });
    }

    // Sign JWT
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    return res.json({
      message: "Login successful.",
      token,
      user: {
        id:        user.id,
        full_name: user.full_name,
        email:     user.email,
        role:      user.role,
        phone:     user.phone,
        address:   user.address,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ error: "Server error. Please try again." });
  }
});

module.exports = router;