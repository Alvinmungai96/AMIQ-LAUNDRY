const express = require("express");
const PDFDocument = require("pdfkit");
const pool = require("../db");
const { authMiddleware } = require("../middleware/auth");

const router = express.Router();
router.use(authMiddleware);

// GET /api/receipt/:orderId
router.get("/:orderId", async (req, res) => {
  try {
    // Fetch order with customer info
    const [rows] = await pool.execute(
      `SELECT o.*, u.full_name AS customer_name, u.email AS customer_email, u.phone AS customer_phone
       FROM orders o
       JOIN users u ON o.user_id = u.id
       WHERE o.id = ?`,
      [req.params.orderId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Order not found." });
    }

    const order = rows[0];

    // Customers can only download their own receipts
    if (req.user.role !== "admin" && order.user_id !== req.user.id) {
      return res.status(403).json({ error: "Access denied." });
    }

    // Only delivered orders get a receipt
    if (order.status !== "Delivered" && req.user.role !== "admin") {
      return res.status(400).json({ error: "Receipt only available for delivered orders." });
    }

    // ── Build PDF ──────────────────────────────────────────────────────────────
    const doc = new PDFDocument({ size: "A4", margin: 50 });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename=receipt-order-${order.id}.pdf`);
    doc.pipe(res);

    // ── HEADER ─────────────────────────────────────────────────────────────────
    doc.rect(0, 0, doc.page.width, 120).fill("#1d4ed8");

    doc.fill("white")
       .fontSize(28)
       .font("Helvetica-Bold")
       .text("Amiq Laundry", 50, 35);

    doc.fill("rgba(255,255,255,0.8)")
       .fontSize(12)
       .font("Helvetica")
       .text("Fresh Clothes, Happy Life", 50, 70);

    doc.fill("white")
       .fontSize(12)
       .text("OFFICIAL RECEIPT", 50, 90);

    // ── RECEIPT TITLE ──────────────────────────────────────────────────────────
    doc.fill("#111827")
       .fontSize(22)
       .font("Helvetica-Bold")
       .text("Receipt", 50, 145);

    doc.fill("#6b7280")
       .fontSize(11)
       .font("Helvetica")
       .text(`Generated on ${new Date().toLocaleDateString("en-KE", { weekday:"long", year:"numeric", month:"long", day:"numeric" })}`, 50, 172);

    // ── DIVIDER ────────────────────────────────────────────────────────────────
    doc.moveTo(50, 195).lineTo(545, 195).strokeColor("#e5e7eb").stroke();

    // ── CUSTOMER + ORDER INFO ─────────────────────────────────────────────────
    const col1 = 50;
    const col2 = 300;
    let y = 215;

    // Customer Info
    doc.fill("#1d4ed8")
       .fontSize(10)
       .font("Helvetica-Bold")
       .text("BILLED TO", col1, y);

    doc.fill("#111827")
       .fontSize(13)
       .font("Helvetica-Bold")
       .text(order.customer_name, col1, y + 18);

    doc.fill("#6b7280")
       .fontSize(11)
       .font("Helvetica")
       .text(order.customer_email, col1, y + 36)
       .text(order.customer_phone || "—", col1, y + 52);

    // Order Info
    doc.fill("#1d4ed8")
       .fontSize(10)
       .font("Helvetica-Bold")
       .text("ORDER DETAILS", col2, y);

    doc.fill("#111827")
       .fontSize(11)
       .font("Helvetica")
       .text(`Order ID:`, col2, y + 18)
       .text(`#${order.id}`, col2 + 80, y + 18)
       .text(`Date:`, col2, y + 36)
       .text(`${new Date(order.created_at).toLocaleDateString("en-KE")}`, col2 + 80, y + 36)
       .text(`Status:`, col2, y + 52)
       .text(`${order.status}`, col2 + 80, y + 52);

    // ── DIVIDER ────────────────────────────────────────────────────────────────
    y += 90;
    doc.moveTo(50, y).lineTo(545, y).strokeColor("#e5e7eb").stroke();

    // ── ITEMS TABLE HEADER ─────────────────────────────────────────────────────
    y += 16;
    doc.rect(50, y, 495, 32).fill("#f9fafb");

    doc.fill("#6b7280")
       .fontSize(10)
       .font("Helvetica-Bold")
       .text("SERVICE", 65, y + 10)
       .text("ITEMS", 200, y + 10)
       .text("PICKUP DATE", 350, y + 10)
       .text("AMOUNT", 470, y + 10);

    // ── ITEMS TABLE ROW ────────────────────────────────────────────────────────
    y += 32;
    doc.rect(50, y, 495, 48).fill("white").strokeColor("#f3f4f6").stroke();

    doc.fill("#111827")
       .fontSize(11)
       .font("Helvetica-Bold")
       .text(order.service, 65, y + 10);

    doc.fill("#6b7280")
       .fontSize(10)
       .font("Helvetica")
       .text(order.items, 200, y + 10, { width: 140 })
       .text(order.pickup_date ? new Date(order.pickup_date).toLocaleDateString("en-KE") : "—", 350, y + 10);

    doc.fill("#1d4ed8")
       .fontSize(12)
       .font("Helvetica-Bold")
       .text(`KES ${Number(order.price).toLocaleString()}`, 465, y + 10);

    // ── TOTAL BOX ─────────────────────────────────────────────────────────────
    y += 80;
    doc.rect(350, y, 195, 60).fill("#1d4ed8").roundedRect(350, y, 195, 60, 8).fill("#1d4ed8");

    doc.fill("rgba(255,255,255,0.8)")
       .fontSize(11)
       .font("Helvetica")
       .text("TOTAL AMOUNT", 365, y + 12);

    doc.fill("white")
       .fontSize(20)
       .font("Helvetica-Bold")
       .text(`KES ${Number(order.price).toLocaleString()}`, 365, y + 30);

    // ── DELIVERY ADDRESS ───────────────────────────────────────────────────────
    if (order.address) {
      y += 80;
      doc.fill("#111827")
         .fontSize(11)
         .font("Helvetica-Bold")
         .text("Delivery Address:", 50, y);
      doc.fill("#6b7280")
         .fontSize(11)
         .font("Helvetica")
         .text(order.address, 50, y + 18);
    }

    // ── SPECIAL INSTRUCTIONS ──────────────────────────────────────────────────
    if (order.instructions) {
      y += 55;
      doc.fill("#111827")
         .fontSize(11)
         .font("Helvetica-Bold")
         .text("Special Instructions:", 50, y);
      doc.fill("#6b7280")
         .fontSize(11)
         .font("Helvetica")
         .text(order.instructions, 50, y + 18);
    }

    // ── THANK YOU NOTE ────────────────────────────────────────────────────────
    y += 80;
    doc.moveTo(50, y).lineTo(545, y).strokeColor("#e5e7eb").stroke();

    y += 20;
    doc.fill("#1d4ed8")
       .fontSize(14)
       .font("Helvetica-Bold")
       .text("Thank you for choosing Amiq Laundry!", 50, y, { align:"center", width: 495 });

    doc.fill("#6b7280")
       .fontSize(11)
       .font("Helvetica")
       .text("We appreciate your business and look forward to serving you again.", 50, y + 22, { align:"center", width: 495 });

    // ── FOOTER ────────────────────────────────────────────────────────────────
    const footerY = doc.page.height - 60;
    doc.rect(0, footerY, doc.page.width, 60).fill("#f9fafb");

    doc.fill("#9ca3af")
       .fontSize(10)
       .font("Helvetica")
       .text("© 2025 Amiq Laundry. All rights reserved.", 50, footerY + 14, { align:"center", width: 495 })
       .text("This is an official receipt generated by Amiq Laundry management system.", 50, footerY + 30, { align:"center", width: 495 });

    doc.end();
  } catch(err) {
    console.error("Receipt error:", err);
    return res.status(500).json({ error: "Could not generate receipt." });
  }
});

module.exports = router;