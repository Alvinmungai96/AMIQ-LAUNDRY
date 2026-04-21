const express = require("express");
const cors    = require("cors");
require("dotenv").config();

const authRoutes   = require("./routes/auth");
const userRoutes   = require("./routes/users");
const orderRoutes  = require("./routes/orders");

const app  = express();
const PORT = process.env.PORT || 5000;

// ─── MIDDLEWARE ────────────────────────────────────────────────────────────────
app.use(cors({
  origin: "http://localhost:5173", // Vite dev server default port
  credentials: true,
}));
app.use(express.json());

// ─── ROUTES ───────────────────────────────────────────────────────────────────
app.use("/api/auth",   authRoutes);
app.use("/api/users",  userRoutes);
app.use("/api/orders", orderRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Amiq Laundry API is running." });
});

// 404 fallback
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found.` });
});

// ─── START ────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`Amiq Laundry API running on http://localhost:${PORT}`);
});