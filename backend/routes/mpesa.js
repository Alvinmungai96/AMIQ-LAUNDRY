const express = require("express");
const axios   = require("axios");
const pool    = require("../db");
const { authMiddleware } = require("../middleware/auth");

const router = express.Router();

// ─── HELPERS ──────────────────────────────────────────────────────────────────
async function getAccessToken() {
  const auth = Buffer.from(
    `${process.env.MPESA_CONSUMER_KEY}:${process.env.MPESA_CONSUMER_SECRET}`
  ).toString("base64");

  const res = await axios.get(
    "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials",
    { headers: { Authorization: `Basic ${auth}` } }
  );
  return res.data.access_token;
}

function getTimestamp() {
  const now = new Date();
  return (
    now.getFullYear().toString() +
    String(now.getMonth() + 1).padStart(2, "0") +
    String(now.getDate()).padStart(2, "0") +
    String(now.getHours()).padStart(2, "0") +
    String(now.getMinutes()).padStart(2, "0") +
    String(now.getSeconds()).padStart(2, "0")
  );
}

function getPassword(timestamp) {
  const str = `${process.env.MPESA_SHORTCODE}${process.env.MPESA_PASSKEY}${timestamp}`;
  return Buffer.from(str).toString("base64");
}

function formatPhone(phone) {
  // Convert 07xx or +2547xx to 2547xx
  const cleaned = phone.replace(/\s+/g, "").replace(/^\+/, "");
  if (cleaned.startsWith("07") || cleaned.startsWith("01")) {
    return "254" + cleaned.slice(1);
  }
  return cleaned;
}

// ─── POST /api/mpesa/stk-push ─────────────────────────────────────────────────
// Initiates STK push to customer phone
router.post("/stk-push", authMiddleware, async (req, res) => {
  const { phone, order_id } = req.body;

  if (!phone || !order_id) {
    return res.status(400).json({ error: "phone and order_id are required." });
  }

  try {
    // Get order details
    const [orders] = await pool.execute(
      "SELECT * FROM orders WHERE id = ? AND user_id = ?",
      [order_id, req.user.id]
    );
    if (orders.length === 0) {
      return res.status(404).json({ error: "Order not found." });
    }

    const order     = orders[0];
    const amount    = Math.ceil(Number(order.price));
    const formattedPhone = formatPhone(phone);
    const timestamp = getTimestamp();
    const password  = getPassword(timestamp);
    const token     = await getAccessToken();

    // Initiate STK push
    const stkRes = await axios.post(
  "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest",
  {
    BusinessShortCode: process.env.MPESA_SHORTCODE,
    Password:          password,
    Timestamp:         timestamp,
    TransactionType:   "CustomerPayBillOnline",
    Amount:            amount,
    PartyA:            formattedPhone,
    PartyB:            process.env.MPESA_SHORTCODE,
    PhoneNumber:       formattedPhone,
    CallBackURL:       process.env.MPESA_CALLBACK_URL,
    AccountReference:  `Order${order_id}`,
    TransactionDesc:   `Laundry Payment`,
  },
  {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    }
  }
);
    const { CheckoutRequestID, ResponseCode, CustomerMessage } = stkRes.data;

    if (ResponseCode !== "0") {
      return res.status(400).json({ error: "STK push failed. Try again." });
    }

    // Save pending payment to DB
    await pool.execute(
      `INSERT INTO payments (order_id, user_id, phone, amount, checkout_request_id, status)
       VALUES (?, ?, ?, ?, ?, 'Pending')`,
      [order_id, req.user.id, formattedPhone, amount, CheckoutRequestID]
    );

    return res.json({
      message: CustomerMessage || "Check your phone and enter your M-Pesa PIN.",
      checkout_request_id: CheckoutRequestID,
    });
  } catch(err) {
    console.error("STK push error:", err.response?.data || err.message);
    return res.status(500).json({ error: "M-Pesa request failed. Please try again." });
  }
});

// ─── POST /api/mpesa/callback ─────────────────────────────────────────────────
// Safaricom calls this after payment is completed or failed
router.post("/callback", async (req, res) => {
  try {
    const { Body } = req.body;
    const { stkCallback } = Body;
    const { CheckoutRequestID, ResultCode, CallbackMetadata } = stkCallback;

    if (ResultCode === 0) {
      // Payment successful
      const items = CallbackMetadata.Item;
      const mpesaCode = items.find(i => i.Name === "MpesaReceiptNumber")?.Value;

      await pool.execute(
        `UPDATE payments SET status = 'Completed', mpesa_code = ? WHERE checkout_request_id = ?`,
        [mpesaCode || null, CheckoutRequestID]
      );

      // Also mark order as Picked Up automatically
      const [payments] = await pool.execute(
        "SELECT order_id FROM payments WHERE checkout_request_id = ?",
        [CheckoutRequestID]
      );
      if (payments.length) {
        await pool.execute(
          "UPDATE orders SET status = 'Picked Up' WHERE id = ?",
          [payments[0].order_id]
        );
      }
    } else {
      // Payment failed or cancelled
      await pool.execute(
        `UPDATE payments SET status = 'Failed' WHERE checkout_request_id = ?`,
        [CheckoutRequestID]
      );
    }

    return res.json({ ResultCode: 0, ResultDesc: "Accepted" });
  } catch(err) {
    console.error("Callback error:", err);
    return res.json({ ResultCode: 0, ResultDesc: "Accepted" });
  }
});

// ─── GET /api/mpesa/status/:checkoutRequestId ─────────────────────────────────
// Frontend polls this to check if payment went through
router.get("/status/:checkoutRequestId", authMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      "SELECT * FROM payments WHERE checkout_request_id = ?",
      [req.params.checkoutRequestId]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: "Payment not found." });
    }
    return res.json({ payment: rows[0] });
  } catch(err) {
    console.error("Payment status error:", err);
    return res.status(500).json({ error: "Server error." });
  }
});

// ─── GET /api/mpesa/payments (Admin) ─────────────────────────────────────────
router.get("/payments", authMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT p.*, o.service, u.full_name, u.email
       FROM payments p
       JOIN orders o ON p.order_id = o.id
       JOIN users u ON p.user_id = u.id
       ORDER BY p.created_at DESC`
    );
    return res.json({ payments: rows });
  } catch(err) {
    console.error("Get payments error:", err);
    return res.status(500).json({ error: "Server error." });
  }
});

module.exports = router;