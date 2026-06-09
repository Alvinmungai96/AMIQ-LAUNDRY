const nodemailer = require("nodemailer");
require("dotenv").config();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASS,
  },
});

// ─── GENERATE A CONSISTENT MESSAGE ID PER ORDER ───────────────────────────────
// This ensures all emails for the same order share the same thread
function getOrderMessageId(orderId) {
  return `<order-${orderId}@amiqlaundry.com>`;
}

// ─── EMAIL TEMPLATES ──────────────────────────────────────────────────────────
function orderStatusTemplate(customerName, orderId, status, service) {
  const statusMessages = {
    "Pending":    { msg: "We have received your order and it will be picked up soon.", emoji: "📋" },
    "Picked Up":  { msg: "Your laundry has been picked up and is on its way to us.", emoji: "🚗" },
    "Washing":    { msg: "Your clothes are currently being washed.", emoji: "🫧" },
    "Drying":     { msg: "Your clothes are being dried and almost ready.", emoji: "💨" },
    "Ready":      { msg: "Your laundry is ready and will be delivered soon!", emoji: "✅" },
    "Delivered":  { msg: "Your laundry has been delivered. Thank you for using Amiq Laundry!", emoji: "🎉" },
    "Cancelled":  { msg: "Your order has been cancelled. Contact us if this was a mistake.", emoji: "❌" },
  };
  const { msg, emoji } = statusMessages[status] || { msg: "Your order status has been updated.", emoji: "📦" };

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="margin:0;padding:0;background:#f3f4f6;font-family:'Segoe UI',sans-serif;">
      <div style="max-width:560px;margin:40px auto;background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
        <div style="background:linear-gradient(135deg,#1d4ed8,#3b82f6);padding:32px 40px;text-align:center;">
          <h1 style="color:white;margin:0;font-size:24px;font-weight:700;">Amiq Laundry</h1>
          <p style="color:rgba(255,255,255,0.8);margin:6px 0 0;font-size:14px;">Fresh Clothes, Happy Life</p>
        </div>
        <div style="padding:32px 40px;">
          <div style="font-size:48px;text-align:center;margin-bottom:16px;">${emoji}</div>
          <h2 style="color:#111827;font-size:20px;font-weight:700;text-align:center;margin:0 0 8px;">Order Status Update</h2>
          <p style="color:#6b7280;text-align:center;font-size:14px;margin:0 0 24px;">Hi ${customerName}, here's an update on your order.</p>
          <div style="background:#f9fafb;border-radius:12px;padding:20px;margin-bottom:24px;">
            <div style="display:flex;justify-content:space-between;margin-bottom:10px;">
              <span style="color:#6b7280;font-size:13px;">Order ID</span>
              <span style="color:#111827;font-size:13px;font-weight:600;">#${orderId}</span>
            </div>
            <div style="display:flex;justify-content:space-between;margin-bottom:10px;">
              <span style="color:#6b7280;font-size:13px;">Service</span>
              <span style="color:#111827;font-size:13px;font-weight:600;">${service}</span>
            </div>
            <div style="display:flex;justify-content:space-between;">
              <span style="color:#6b7280;font-size:13px;">Status</span>
              <span style="background:#dbeafe;color:#1e40af;font-size:12px;font-weight:600;padding:3px 10px;border-radius:20px;">${status}</span>
            </div>
          </div>
          <p style="color:#374151;font-size:14px;line-height:1.6;text-align:center;">${msg}</p>
        </div>
        <div style="background:#f9fafb;padding:20px 40px;text-align:center;border-top:1px solid #f3f4f6;">
          <p style="color:#9ca3af;font-size:12px;margin:0;">© 2025 Amiq Laundry. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

function passwordResetTemplate(name, resetLink) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="margin:0;padding:0;background:#f3f4f6;font-family:'Segoe UI',sans-serif;">
      <div style="max-width:560px;margin:40px auto;background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
        <div style="background:linear-gradient(135deg,#1d4ed8,#3b82f6);padding:32px 40px;text-align:center;">
          <h1 style="color:white;margin:0;font-size:24px;font-weight:700;">Amiq Laundry</h1>
          <p style="color:rgba(255,255,255,0.8);margin:6px 0 0;font-size:14px;">Fresh Clothes, Happy Life</p>
        </div>
        <div style="padding:32px 40px;">
          <div style="font-size:48px;text-align:center;margin-bottom:16px;">🔒</div>
          <h2 style="color:#111827;font-size:20px;font-weight:700;text-align:center;margin:0 0 8px;">Reset Your Password</h2>
          <p style="color:#6b7280;text-align:center;font-size:14px;margin:0 0 24px;">Hi ${name}, we received a request to reset your password.</p>
          <div style="text-align:center;margin:24px 0;">
            <a href="${resetLink}" style="background:linear-gradient(135deg,#1d4ed8,#3b82f6);color:white;text-decoration:none;padding:14px 32px;border-radius:10px;font-weight:600;font-size:14px;display:inline-block;">Reset Password</a>
          </div>
          <p style="color:#9ca3af;font-size:12px;text-align:center;line-height:1.6;">This link expires in <strong>1 hour</strong>. If you did not request a password reset, ignore this email.</p>
          <div style="background:#f9fafb;border-radius:10px;padding:14px;margin-top:16px;">
            <p style="color:#6b7280;font-size:12px;margin:0;word-break:break-all;">Or copy this link: ${resetLink}</p>
          </div>
        </div>
        <div style="background:#f9fafb;padding:20px 40px;text-align:center;border-top:1px solid #f3f4f6;">
          <p style="color:#9ca3af;font-size:12px;margin:0;">© 2025 Amiq Laundry. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

function orderReceiptTemplate(customerName, order) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="margin:0;padding:0;background:#f3f4f6;font-family:'Segoe UI',sans-serif;">
      <div style="max-width:560px;margin:40px auto;background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
        <div style="background:linear-gradient(135deg,#1d4ed8,#3b82f6);padding:32px 40px;text-align:center;">
          <h1 style="color:white;margin:0;font-size:24px;font-weight:700;">Amiq Laundry</h1>
          <p style="color:rgba(255,255,255,0.8);margin:6px 0 0;font-size:14px;">Order Receipt</p>
        </div>
        <div style="padding:32px 40px;">
          <div style="font-size:48px;text-align:center;margin-bottom:16px;">🧾</div>
          <h2 style="color:#111827;font-size:20px;font-weight:700;text-align:center;margin:0 0 8px;">Thank You, ${customerName}!</h2>
          <p style="color:#6b7280;text-align:center;font-size:14px;margin:0 0 24px;">Your order has been delivered successfully.</p>
          <div style="background:#f9fafb;border-radius:12px;padding:20px;margin-bottom:24px;">
            <div style="display:flex;justify-content:space-between;margin-bottom:10px;">
              <span style="color:#6b7280;font-size:13px;">Order ID</span>
              <span style="color:#111827;font-size:13px;font-weight:600;">#${order.id}</span>
            </div>
            <div style="display:flex;justify-content:space-between;margin-bottom:10px;">
              <span style="color:#6b7280;font-size:13px;">Service</span>
              <span style="color:#111827;font-size:13px;font-weight:600;">${order.service}</span>
            </div>
            <div style="display:flex;justify-content:space-between;margin-bottom:10px;">
              <span style="color:#6b7280;font-size:13px;">Items</span>
              <span style="color:#111827;font-size:13px;font-weight:600;">${order.items}</span>
            </div>
            <div style="display:flex;justify-content:space-between;margin-bottom:10px;">
              <span style="color:#6b7280;font-size:13px;">Date</span>
              <span style="color:#111827;font-size:13px;font-weight:600;">${new Date(order.updated_at).toLocaleDateString()}</span>
            </div>
            <div style="border-top:1px solid #e5e7eb;margin:12px 0;"></div>
            <div style="display:flex;justify-content:space-between;margin-bottom:10px;">
              <span style="color:#111827;font-size:15px;font-weight:700;">Total</span>
              <span style="color:#1d4ed8;font-size:15px;font-weight:700;">KES ${Number(order.price).toLocaleString()}</span>
            </div>
            ${order.mpesa_code ? `
            <div style="display:flex;justify-content:space-between;">
              <span style="color:#6b7280;font-size:13px;">M-Pesa Code</span>
              <span style="color:#111827;font-size:13px;font-weight:600;">${order.mpesa_code}</span>
            </div>` : ''}
          </div>
        </div>
        <div style="background:#f9fafb;padding:20px 40px;text-align:center;border-top:1px solid #f3f4f6;">
          <p style="color:#9ca3af;font-size:12px;margin:0;">© 2025 Amiq Laundry. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

// ─── SEND FUNCTIONS ───────────────────────────────────────────────────────────

// All order emails use the same subject and threading headers
// so Gmail groups them into one conversation per order
async function sendOrderStatusEmail(customerEmail, customerName, orderId, status, service) {
  try {
    const threadMessageId = getOrderMessageId(orderId);

    await transporter.sendMail({
      from:    `"Amiq Laundry" <${process.env.GMAIL_USER}>`,
      to:      customerEmail,

      // ── THREADING HEADERS ──────────────────────────────────────────────────
      // Same subject for all order emails = Gmail groups them into one thread
      subject: `Your Amiq Laundry Order #${orderId}`,

      // Message-ID: unique per email but references the order
      messageId: `<order-${orderId}-${status.toLowerCase().replace(/\s/g,"-")}-${Date.now()}@amiqlaundry.com>`,

      // In-Reply-To + References: both point to the FIRST email (order placement)
      // This is what tells Gmail to thread them together
      inReplyTo:  threadMessageId,
      references: threadMessageId,
      // ───────────────────────────────────────────────────────────────────────

      html: orderStatusTemplate(customerName, orderId, status, service),
    });

    console.log(`Status email [${status}] sent to ${customerEmail} — threaded under Order #${orderId}`);
  } catch(err) {
    console.error("Failed to send status email:", err.message);
  }
}

async function sendPasswordResetEmail(customerEmail, name, resetLink) {
  try {
    await transporter.sendMail({
      from:    `"Amiq Laundry" <${process.env.GMAIL_USER}>`,
      to:      customerEmail,
      subject: "Reset Your Amiq Laundry Password",
      html:    passwordResetTemplate(name, resetLink),
    });
    console.log(`Reset email sent to ${customerEmail}`);
  } catch(err) {
    console.error("Failed to send reset email:", err.message);
  }
}

async function sendReceiptEmail(customerEmail, customerName, order) {
  try {
    const threadMessageId = getOrderMessageId(order.id);

    await transporter.sendMail({
      from:    `"Amiq Laundry" <${process.env.GMAIL_USER}>`,
      to:      customerEmail,

      // ── THREADING HEADERS ──────────────────────────────────────────────────
      // Same subject as all other order emails so it joins the same thread
      subject: `Your Amiq Laundry Order #${order.id}`,

      messageId: `<order-${order.id}-receipt-${Date.now()}@amiqlaundry.com>`,
      inReplyTo:  threadMessageId,
      references: threadMessageId,
      // ───────────────────────────────────────────────────────────────────────

      html: orderReceiptTemplate(customerName, order),
    });

    console.log(`Receipt email sent to ${customerEmail} — threaded under Order #${order.id}`);
  } catch(err) {
    console.error("Failed to send receipt email:", err.message);
  }
}

module.exports = { sendOrderStatusEmail, sendPasswordResetEmail, sendReceiptEmail };