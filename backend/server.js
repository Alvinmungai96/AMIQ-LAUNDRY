require("dotenv").config();
const express = require("express");
const cors    = require("cors");


const authRoutes   = require("./routes/auth");
const userRoutes   = require("./routes/users");
const orderRoutes  = require("./routes/orders");
const resetRoutes = require("./routes/reset");
const receiptRoutes = require("./routes/receipt");
const mpesaRoutes = require("./routes/mpesa")

const app  = express();
// Default 5050: macOS AirPlay Receiver often binds port 5000 (ControlCenter).
const PORT = process.env.PORT || 5050;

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
app.use("/api/reset", resetRoutes);
app.use("/api/receipt", receiptRoutes);
app.use("/api/mpesa", mpesaRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Amiq Laundry API is running." });
});

// 404 fallback
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found.` });
});

// ─── START ────────────────────────────────────────────────────────────────────
const server = app.listen(PORT, () => {
  console.log(`Amiq Laundry API running on http://localhost:${PORT}`);
});
server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(
      `Port ${PORT} is already in use. Set PORT in backend/.env (e.g. 5050) or stop the other process. On macOS, System Settings → General → AirDrop & Handoff → AirPlay Receiver can use port 5000.`
    );
  } else {
    console.error(err);
  }
  process.exit(1);
});