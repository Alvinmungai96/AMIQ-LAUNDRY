import { useState, useEffect } from "react";
import { Waves, Home, PlusCircle, Truck, List, User, Bell, LogOut } from "lucide-react";
import { apiGetOrders, apiPlaceOrder, apiGetMe, apiUpdateMe, apiChangePassword, apiMpesaPay, apiCheckPaymentStatus } from "./api";

const T = {
  sidebar: "linear-gradient(160deg,#1d4ed8 0%,#3b82f6 100%)",
  card: { background:"white", borderRadius:14, border:"1px solid #f3f4f6", marginBottom:18 },
  cardHeader: { padding:"16px 18px", borderBottom:"1px solid #f3f4f6", display:"flex", alignItems:"center", justifyContent:"space-between" },
  cardTitle: { fontSize:14, fontWeight:700, color:"#111827" },
  cardBody: { padding:18 },
  formLabel: { fontSize:12, fontWeight:600, color:"#374151", display:"block", marginBottom:5 },
  formInput: { width:"100%", border:"1.5px solid #e5e7eb", borderRadius:9, padding:"9px 12px", fontSize:13, color:"#111827", outline:"none", fontFamily:"inherit", boxSizing:"border-box" },
  btnPrimary: { background:"linear-gradient(135deg,#1d4ed8,#3b82f6)", color:"white", border:"none", borderRadius:9, padding:"10px 22px", fontSize:13, fontWeight:600, cursor:"pointer", display:"inline-flex", alignItems:"center", gap:8 },
  btnGhost: { background:"none", border:"1.5px solid #e5e7eb", borderRadius:9, padding:"7px 14px", fontSize:12, fontWeight:600, color:"#374151", cursor:"pointer" },
};

const PILL_COLORS = {
  Delivered:     { bg:"#d1fae5", color:"#065f46" },
  "In Progress": { bg:"#dbeafe", color:"#1e40af" },
  Pending:       { bg:"#fef9c3", color:"#854d0e" },
  Cancelled:     { bg:"#fee2e2", color:"#991b1b" },
  "Picked Up":   { bg:"#ede9fe", color:"#6d28d9" },
  Washing:       { bg:"#dbeafe", color:"#1e40af" },
  Drying:        { bg:"#fef9c3", color:"#854d0e" },
  Ready:         { bg:"#d1fae5", color:"#065f46" },
};

function Pill({ status }) {
  const c = PILL_COLORS[status] || { bg:"#f3f4f6", color:"#4b5563" };
  return <span style={{ display:"inline-block", padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:600, background:c.bg, color:c.color }}>{status}</span>;
}

function StatCard({ label, value, sub, isDown, iconBg, iconFg }) {
  return (
    <div style={{ background:"white", borderRadius:14, padding:"16px 18px", border:"1px solid #f3f4f6" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
        <div>
          <div style={{ fontSize:12, color:"#6b7280", fontWeight:500, marginBottom:6 }}>{label}</div>
          <div style={{ fontSize:22, fontWeight:700, color:"#111827", lineHeight:1 }}>{value}</div>
          <div style={{ fontSize:11, color:isDown?"#ef4444":"#10b981", marginTop:4, fontWeight:500 }}>{sub}</div>
        </div>
        <div style={{ width:36, height:36, borderRadius:10, background:iconBg, display:"flex", alignItems:"center", justifyContent:"center" }}>
          <div style={{ width:12, height:12, borderRadius:3, background:iconFg, opacity:0.7 }} />
        </div>
      </div>
    </div>
  );
}

function TrackBar({ steps, activeIdx }) {
  return (
    <div style={{ display:"flex", alignItems:"flex-start", margin:"16px 0" }}>
      {steps.map((step, i) => {
        const done = i < activeIdx;
        const active = i === activeIdx;
        return (
          <div key={step} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", position:"relative" }}>
            {i < steps.length - 1 && (
              <div style={{ position:"absolute", top:14, left:"50%", width:"100%", height:2, background:done?"#3b82f6":"#e5e7eb", zIndex:0 }} />
            )}
            <div style={{ width:28, height:28, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:700, zIndex:1, flexShrink:0, background:done?"#1d4ed8":active?"#3b82f6":"#f3f4f6", color:(!done&&!active)?"#9ca3af":"white", boxShadow:active?"0 0 0 4px #dbeafe":"none", border:(!done&&!active)?"2px solid #e5e7eb":"none" }}>
              {done ? "✓" : i + 1}
            </div>
            <div style={{ fontSize:10, color:(done||active)?"#1d4ed8":"#9ca3af", marginTop:5, textAlign:"center" }}>{step}</div>
          </div>
        );
      })}
    </div>
  );
}

function BarChart({ data }) {
  const max = Math.max(...data.map(d => d[1]), 1);
  return (
    <>
      {data.map(([label, val]) => (
        <div key={label} style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
          <div style={{ fontSize:11, color:"#6b7280", width:70, textAlign:"right", flexShrink:0 }}>{label}</div>
          <div style={{ flex:1, height:8, background:"#f3f4f6", borderRadius:99, overflow:"hidden" }}>
            <div style={{ height:"100%", width:`${Math.round(val/max*100)}%`, background:"linear-gradient(90deg,#1d4ed8,#60a5fa)", borderRadius:99 }} />
          </div>
          <div style={{ fontSize:11, color:"#374151", fontWeight:600, width:60 }}>{val} orders</div>
        </div>
      ))}
    </>
  );
}

function OrdersTable({ orders }) {
  const downloadReceipt = async (orderId) => {
    try {
      const res = await fetch(`http://localhost:5050/api/receipt/${orderId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("amiq_token")}` },
      });
      if (!res.ok) {
        const data = await res.json();
        alert(data.error || "Could not download receipt.");
        return;
      }
      const blob = await res.blob();
      const url  = window.URL.createObjectURL(blob);
      const a    = document.createElement("a");
      a.href     = url;
      a.download = `receipt-order-${orderId}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch(err) {
      alert("Failed to download receipt.");
    }
  };

  if (!orders.length) return (
    <div style={{ padding:"32px", textAlign:"center", color:"#9ca3af", fontSize:13 }}>No orders yet.</div>
  );

  return (
    <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
      <thead>
        <tr>
          {["Order ID","Service","Items","Date","Status","Price","Receipt"].map(h => (
            <th key={h} style={{ textAlign:"left", color:"#9ca3af", fontSize:11, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.06em", padding:"8px 12px", borderBottom:"1px solid #f3f4f6" }}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {orders.map((o, i) => {
          const td = { padding:"11px 12px", borderBottom: i < orders.length-1 ? "1px solid #f9fafb":"none" };
          return (
            <tr key={o.id}>
              <td style={{ ...td, fontWeight:600, color:"#1d4ed8" }}>#{o.id}</td>
              <td style={td}>{o.service}</td>
              <td style={{ ...td, color:"#6b7280" }}>{o.items}</td>
              <td style={{ ...td, color:"#9ca3af" }}>{new Date(o.created_at).toLocaleDateString()}</td>
              <td style={td}><Pill status={o.status} /></td>
              <td style={{ ...td, fontWeight:600 }}>KES {Number(o.price).toLocaleString()}</td>
              <td style={td}>
                {o.status === "Delivered" ? (
                  <button onClick={() => downloadReceipt(o.id)} style={{ background:"linear-gradient(135deg,#1d4ed8,#3b82f6)", color:"white", border:"none", borderRadius:7, padding:"5px 12px", fontSize:11, fontWeight:600, cursor:"pointer" }}>
                    ⬇ PDF
                  </button>
                ) : (
                  <span style={{ fontSize:11, color:"#9ca3af" }}>—</span>
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

const TRACK_STEPS = ["Pending","Picked Up","Washing","Drying","Ready","Delivered"];
function getTrackIdx(status) {
  const idx = TRACK_STEPS.indexOf(status);
  return idx === -1 ? 0 : idx;
}

// ─── SECTIONS ──────────────────────────────────────────────────────────────────
function Overview({ orders, navigate }) {
  const totalOrders  = orders.length;
  const activeOrders = orders.filter(o => !["Delivered","Cancelled"].includes(o.status)).length;
  const totalSpent   = orders.filter(o => o.status === "Delivered").reduce((s,o) => s + Number(o.price), 0);
  const loyaltyPoints = Math.floor(totalSpent / 100) * 10;
  const serviceCounts = orders.reduce((acc,o) => { acc[o.service]=(acc[o.service]||0)+1; return acc; }, {});
  const barData = Object.entries(serviceCounts).slice(0,4);
  const activeOrder = orders.find(o => !["Delivered","Cancelled"].includes(o.status));

  return (
    <>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,minmax(0,1fr))", gap:14, marginBottom:20 }}>
        <StatCard label="Total Orders"   value={totalOrders}                         sub={totalOrders===0?"No orders yet":`${totalOrders} orders placed`}   iconBg="#dbeafe" iconFg="#1d4ed8" />
        <StatCard label="Active Orders"  value={activeOrders}                        sub={activeOrders===0?"No active orders":"In progress"}                  iconBg="#d1fae5" iconFg="#059669" />
        <StatCard label="Total Spent"    value={`KES ${totalSpent.toLocaleString()}`} sub={totalSpent===0?"No spend yet":"On delivered orders"}              iconBg="#fef9c3" iconFg="#b45309" />
        <StatCard label="Loyalty Points" value={`${loyaltyPoints} pts`}              sub={loyaltyPoints===0?"Place orders to earn":"10pts per KES 100"}      iconBg="#ede9fe" iconFg="#6d28d9" />
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"minmax(0,1.4fr) minmax(0,1fr)", gap:14, marginBottom:18 }}>
        <div style={T.card}>
          <div style={T.cardHeader}><span style={T.cardTitle}>Active Order Status</span></div>
          <div style={T.cardBody}>
            {activeOrder ? (
              <>
                <div style={{ fontSize:13, fontWeight:600, color:"#111827", marginBottom:2 }}>#{activeOrder.id} — {activeOrder.service}</div>
                <div style={{ fontSize:12, color:"#6b7280", marginBottom:14 }}>Placed: {new Date(activeOrder.created_at).toLocaleDateString()}</div>
                <TrackBar steps={TRACK_STEPS} activeIdx={getTrackIdx(activeOrder.status)} />
              </>
            ) : (
              <div style={{ textAlign:"center", color:"#9ca3af", fontSize:13, padding:"16px 0" }}>No active orders. Place one to get started!</div>
            )}
          </div>
        </div>
        <div style={T.card}>
          <div style={T.cardHeader}><span style={T.cardTitle}>Service Breakdown</span></div>
          <div style={T.cardBody}>
            {barData.length ? <BarChart data={barData} /> : <div style={{ color:"#9ca3af", fontSize:13, textAlign:"center", padding:"16px 0" }}>No data yet.</div>}
          </div>
        </div>
      </div>
      <div style={T.card}>
        <div style={T.cardHeader}>
          <span style={T.cardTitle}>Recent Orders</span>
          <button style={T.btnGhost} onClick={() => navigate("history")}>View all</button>
        </div>
        <OrdersTable orders={orders.slice(0,3)} />
      </div>
    </>
  );
}

function NewOrder({ onOrderPlaced }) {
  const services = ["Wash & Fold","Dry Clean","Wash & Iron","Express Wash"];
  const times    = ["Morning (8am–12pm)","Afternoon (12pm–5pm)","Evening (5pm–8pm)"];
  const itemList = ["Shirts","Trousers","Dresses","Suits","Bed Linen","Towels","Jackets","Other"];
  const [selectedItems, setSelectedItems] = useState([]);
  const [service, setService]   = useState(services[0]);
  const [time, setTime]         = useState(times[0]);
  const [date, setDate]         = useState("");
  const [address, setAddress]   = useState("");
  const [instructions, setInstructions] = useState("");
  const [loading, setLoading]   = useState(false);
  const [success, setSuccess]   = useState(false);
  const [error, setError]       = useState("");
  const [placedOrderId, setPlacedOrderId]   = useState(null);
  const [mpesaPhone, setMpesaPhone]         = useState("");
  const [mpesaMsg, setMpesaMsg]             = useState("");
  const [mpesaLoading, setMpesaLoading]     = useState(false);
  const [paymentDone, setPaymentDone]       = useState(false);

  const PRICES = { "Wash & Fold":500, "Dry Clean":1200, "Wash & Iron":700, "Express Wash":900 };
  const estimatedPrice = PRICES[service] + selectedItems.length * 50;

  const toggle = (item) =>
    setSelectedItems(prev => prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]);

  const submit = async () => {
    if (!selectedItems.length) { setError("Please select at least one item."); return; }
    if (!date)                  { setError("Please select a pickup date."); return; }
    if (!address)               { setError("Please enter a delivery address."); return; }
    setError("");
    setLoading(true);
    try {
      const { order } = await apiPlaceOrder({ service, items: selectedItems, pickup_date: date, pickup_time: time, address, instructions, price: estimatedPrice });
      setPlacedOrderId(order.id);
      setSuccess(true);
      onOrderPlaced();
    } catch(err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const initiateMpesa = async () => {
    if (!mpesaPhone) { setMpesaMsg("Please enter your M-Pesa phone number."); return; }
    setMpesaLoading(true);
    setMpesaMsg("");
    try {
      const { checkout_request_id, message } = await apiMpesaPay({ phone: mpesaPhone, order_id: placedOrderId });
      setMpesaMsg(message || "Check your phone and enter your M-Pesa PIN.");
      let attempts = 0;
      const poll = setInterval(async () => {
        attempts++;
        try {
          const { payment } = await apiCheckPaymentStatus(checkout_request_id);
          if (payment.status === "Completed") {
            clearInterval(poll);
            setPaymentDone(true);
            setMpesaLoading(false);
            onOrderPlaced();
          } else if (payment.status === "Failed") {
            clearInterval(poll);
            setMpesaMsg("Payment failed or was cancelled. Try again.");
            setMpesaLoading(false);
          }
        } catch(e) {}
        if (attempts >= 10) {
          clearInterval(poll);
          setMpesaLoading(false);
          setMpesaMsg("Payment is taking too long. Check your M-Pesa messages.");
        }
      }, 3000);
    } catch(err) {
      setMpesaMsg(err.message);
      setMpesaLoading(false);
    }
  };

  if (success) return (
    <div style={T.card}>
      <div style={T.cardBody}>
        <div style={{ textAlign:"center", padding:"32px 0" }}>
          <div style={{ fontSize:48, marginBottom:12 }}>✅</div>
          <div style={{ fontSize:18, fontWeight:700, color:"#111827", marginBottom:8 }}>Order Placed Successfully!</div>
          <div style={{ fontSize:13, color:"#6b7280", marginBottom:24 }}>Order #{placedOrderId} — Pay now with M-Pesa to confirm.</div>
          {!paymentDone ? (
            <>
              <div style={{ maxWidth:320, margin:"0 auto 16px" }}>
                <label style={T.formLabel}>M-Pesa Phone Number</label>
                <input style={T.formInput} placeholder="e.g. 0712345678" value={mpesaPhone} onChange={e => setMpesaPhone(e.target.value)} />
              </div>
              {mpesaMsg && (
                <div style={{ background: mpesaMsg.includes("PIN")||mpesaMsg.includes("Check") ? "#d1fae5":"#fee2e2", color: mpesaMsg.includes("PIN")||mpesaMsg.includes("Check") ? "#065f46":"#991b1b", padding:"10px 16px", borderRadius:9, fontSize:13, marginBottom:16, maxWidth:320, margin:"0 auto 16px" }}>
                  {mpesaMsg}
                </div>
              )}
              <button style={T.btnPrimary} onClick={initiateMpesa} disabled={mpesaLoading}>
                {mpesaLoading ? "Sending request…" : "💚 Pay with M-Pesa"}
              </button>
              <div style={{ marginTop:12 }}>
                <button style={T.btnGhost} onClick={() => { setSuccess(false); setMpesaMsg(""); setMpesaPhone(""); }}>Skip for now</button>
              </div>
            </>
          ) : (
            <>
              <div style={{ background:"#d1fae5", color:"#065f46", padding:"12px 16px", borderRadius:9, fontSize:13, marginBottom:16 }}>
                🎉 Payment confirmed! Your order is being processed.
              </div>
              <button style={T.btnPrimary} onClick={() => setSuccess(false)}>Place Another Order</button>
            </>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div style={T.card}>
      <div style={T.cardHeader}><span style={T.cardTitle}>New Laundry Order</span></div>
      <div style={T.cardBody}>
        {error && <div style={{ background:"#fef2f2", border:"1px solid #fecaca", borderRadius:9, padding:"10px 14px", fontSize:13, color:"#dc2626", marginBottom:14 }}>{error}</div>}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:14 }}>
          <div>
            <label style={T.formLabel}>Service Type</label>
            <select style={T.formInput} value={service} onChange={e => setService(e.target.value)}>
              {services.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label style={T.formLabel}>Pickup Date</label>
            <input type="date" style={T.formInput} value={date} onChange={e => setDate(e.target.value)} />
          </div>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:14 }}>
          <div>
            <label style={T.formLabel}>Pickup Time</label>
            <select style={T.formInput} value={time} onChange={e => setTime(e.target.value)}>
              {times.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label style={T.formLabel}>Delivery Address</label>
            <input style={T.formInput} placeholder="e.g. 14 Ngong Road, Nairobi" value={address} onChange={e => setAddress(e.target.value)} />
          </div>
        </div>
        <div style={{ marginBottom:14 }}>
          <label style={T.formLabel}>Items</label>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(4,minmax(0,1fr))", gap:10 }}>
            {itemList.map(item => {
              const sel = selectedItems.includes(item);
              return (
                <div key={item} onClick={() => toggle(item)} style={{ padding:"8px 10px", borderRadius:9, textAlign:"center", cursor:"pointer", fontSize:12, fontWeight:600, border:sel?"2px solid #3b82f6":"1.5px solid #e5e7eb", background:sel?"#eff6ff":"white", color:sel?"#1d4ed8":"#6b7280" }}>
                  {item}
                </div>
              );
            })}
          </div>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:16 }}>
          <div>
            <label style={T.formLabel}>Special Instructions</label>
            <textarea style={{ ...T.formInput, resize:"none", height:72 }} placeholder="e.g. use fragrance-free detergent…" value={instructions} onChange={e => setInstructions(e.target.value)} />
          </div>
          <div>
            <label style={T.formLabel}>Estimated Cost</label>
            <div style={{ border:"1.5px solid #e5e7eb", borderRadius:9, padding:"9px 12px", background:"#f9fafb", height:72, display:"flex", flexDirection:"column", justifyContent:"center" }}>
              <span style={{ fontSize:24, fontWeight:700, color:"#1d4ed8" }}>KES {estimatedPrice.toLocaleString()}</span>
              <span style={{ fontSize:11, color:"#9ca3af", marginTop:2 }}>Based on selected items</span>
            </div>
          </div>
        </div>
        <button style={T.btnPrimary} onClick={submit} disabled={loading}>
          {loading ? "Placing Order…" : "Confirm Order →"}
        </button>
      </div>
    </div>
  );
}

function TrackOrders({ orders }) {
  const active = orders.filter(o => !["Delivered","Cancelled"].includes(o.status));
  const activeOrder = active[0];
  return (
    <>
      <div style={T.card}>
        <div style={T.cardHeader}>
          <span style={T.cardTitle}>{activeOrder ? `Order #${activeOrder.id} — ${activeOrder.service}` : "No Active Orders"}</span>
          {activeOrder && <Pill status={activeOrder.status} />}
        </div>
        <div style={T.cardBody}>
          {activeOrder ? (
            <>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:12, marginBottom:16 }}>
                {[["Items",activeOrder.items],["Placed",new Date(activeOrder.created_at).toLocaleDateString()],["Address",activeOrder.address||"Not set"]].map(([l,v]) => (
                  <div key={l} style={{ background:"#f9fafb", borderRadius:9, padding:"10px 12px" }}>
                    <div style={{ fontSize:11, color:"#9ca3af" }}>{l}</div>
                    <div style={{ fontSize:13, fontWeight:600, color:"#111827", marginTop:2 }}>{v}</div>
                  </div>
                ))}
              </div>
              <TrackBar steps={TRACK_STEPS} activeIdx={getTrackIdx(activeOrder.status)} />
            </>
          ) : (
            <div style={{ textAlign:"center", color:"#9ca3af", fontSize:13, padding:"24px 0" }}>You have no active orders right now.</div>
          )}
        </div>
      </div>
      <div style={T.card}>
        <div style={T.cardHeader}><span style={T.cardTitle}>All Active Orders</span></div>
        <OrdersTable orders={active} />
      </div>
    </>
  );
}

function OrderHistory({ orders }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const filtered = orders.filter(o =>
    (filter === "All" || o.status === filter) &&
    (`#${o.id}`.includes(search) || o.service.toLowerCase().includes(search.toLowerCase()))
  );
  return (
    <div style={T.card}>
      <div style={T.cardHeader}>
        <span style={T.cardTitle}>Order History</span>
        <div style={{ display:"flex", gap:8 }}>
          <input style={{ ...T.formInput, width:180, padding:"6px 10px" }} placeholder="Search orders…" value={search} onChange={e => setSearch(e.target.value)} />
          <select style={{ ...T.formInput, width:140, padding:"6px 10px" }} value={filter} onChange={e => setFilter(e.target.value)}>
            {["All","Pending","Delivered","Picked Up","Washing","Drying","Ready","Cancelled"].map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>
      <OrdersTable orders={filtered} />
      <div style={{ padding:"14px 18px", borderTop:"1px solid #f3f4f6", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <span style={{ fontSize:12, color:"#9ca3af" }}>Showing {filtered.length} of {orders.length} orders</span>
      </div>
    </div>
  );
}

function Profile({ user, onUserUpdate }) {
  const [form, setForm] = useState({ full_name:user?.full_name||"", email:user?.email||"", phone:user?.phone||"", address:user?.address||"" });
  const [pwForm, setPwForm] = useState({ current_password:"", new_password:"" });
  const [saving, setSaving]     = useState(false);
  const [pwSaving, setPwSaving] = useState(false);
  const [msg, setMsg]           = useState("");
  const [pwMsg, setPwMsg]       = useState("");
  const handle   = (f) => (e) => setForm({ ...form, [f]: e.target.value });
  const handlePw = (f) => (e) => setPwForm({ ...pwForm, [f]: e.target.value });

  const saveProfile = async () => {
    setSaving(true); setMsg("");
    try {
      const { user: updated } = await apiUpdateMe({ full_name:form.full_name, phone:form.phone, address:form.address });
      onUserUpdate(updated);
      setMsg("Profile saved successfully!");
    } catch(err) { setMsg(err.message); }
    finally { setSaving(false); }
  };

  const changePassword = async () => {
    setPwSaving(true); setPwMsg("");
    try {
      await apiChangePassword({ current_password:pwForm.current_password, new_password:pwForm.new_password });
      setPwMsg("Password changed successfully!");
      setPwForm({ current_password:"", new_password:"" });
    } catch(err) { setPwMsg(err.message); }
    finally { setPwSaving(false); }
  };

  const initials = form.full_name.split(" ").map(w=>w[0]).join("").toUpperCase().slice(0,2);

  return (
    <div style={T.card}>
      <div style={T.cardHeader}><span style={T.cardTitle}>Profile & Settings</span></div>
      <div style={T.cardBody}>
        <div style={{ display:"flex", alignItems:"center", gap:16, marginBottom:20, paddingBottom:20, borderBottom:"1px solid #f3f4f6" }}>
          <div style={{ width:60, height:60, borderRadius:"50%", background:"linear-gradient(135deg,#1d4ed8,#3b82f6)", display:"flex", alignItems:"center", justifyContent:"center", color:"white", fontWeight:700, fontSize:20 }}>{initials}</div>
          <div>
            <div style={{ fontSize:16, fontWeight:700, color:"#111827" }}>{form.full_name}</div>
            <div style={{ fontSize:13, color:"#6b7280", marginTop:2 }}>{form.email}</div>
            <span style={{ display:"inline-block", marginTop:6, padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:600, background:"#dbeafe", color:"#1e40af", textTransform:"capitalize" }}>{user?.role}</span>
          </div>
        </div>
        {msg && <div style={{ padding:"10px 14px", borderRadius:9, background:msg.includes("success")?"#d1fae5":"#fee2e2", color:msg.includes("success")?"#065f46":"#991b1b", fontSize:13, marginBottom:14 }}>{msg}</div>}
        <div style={{ fontSize:13, fontWeight:700, color:"#374151", marginBottom:10 }}>Personal Information</div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:14 }}>
          <div><label style={T.formLabel}>Full Name</label><input style={T.formInput} value={form.full_name} onChange={handle("full_name")} /></div>
          <div><label style={T.formLabel}>Email</label><input style={{ ...T.formInput, background:"#f9fafb" }} value={form.email} readOnly /></div>
          <div><label style={T.formLabel}>Phone</label><input style={T.formInput} value={form.phone} onChange={handle("phone")} placeholder="+254 7xx xxx xxx" /></div>
          <div><label style={T.formLabel}>Default Address</label><input style={T.formInput} value={form.address} onChange={handle("address")} placeholder="e.g. 14 Ngong Road, Nairobi" /></div>
        </div>
        <div style={{ display:"flex", gap:10, marginBottom:24 }}>
          <button style={T.btnPrimary} onClick={saveProfile} disabled={saving}>{saving?"Saving…":"Save Changes"}</button>
          <button style={T.btnGhost}>Cancel</button>
        </div>
        <div style={{ fontSize:13, fontWeight:700, color:"#374151", marginBottom:10 }}>Change Password</div>
        {pwMsg && <div style={{ padding:"10px 14px", borderRadius:9, background:pwMsg.includes("success")?"#d1fae5":"#fee2e2", color:pwMsg.includes("success")?"#065f46":"#991b1b", fontSize:13, marginBottom:14 }}>{pwMsg}</div>}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:16 }}>
          <div><label style={T.formLabel}>Current Password</label><input type="password" style={T.formInput} value={pwForm.current_password} onChange={handlePw("current_password")} placeholder="••••••••" /></div>
          <div><label style={T.formLabel}>New Password</label><input type="password" style={T.formInput} value={pwForm.new_password} onChange={handlePw("new_password")} placeholder="Min. 8 characters" /></div>
        </div>
        <button style={T.btnPrimary} onClick={changePassword} disabled={pwSaving}>{pwSaving?"Changing…":"Change Password"}</button>
      </div>
    </div>
  );
}

const NAV = [
  { id:"overview",  label:"Overview",          Icon:Home       },
  { id:"new-order", label:"Place Order",        Icon:PlusCircle },
  { id:"track",     label:"Track Orders",       Icon:Truck      },
  { id:"history",   label:"Order History",      Icon:List       },
  { id:"profile",   label:"Profile & Settings", Icon:User       },
];

const TITLES = { overview:"Overview", "new-order":"Place New Order", track:"Track Orders", history:"Order History", profile:"Profile & Settings" };

export default function CustomerDashboard({ user, onLogout }) {
  const [active, setActive]   = useState("overview");
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(user);

  const fetchOrders = async () => {
    try {
      const { orders } = await apiGetOrders();
      setOrders(orders);
    } catch(err) {
      console.error("Failed to load orders:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, []);

  const renderSection = () => {
    if (loading) return <div style={{ textAlign:"center", padding:"60px 0", color:"#9ca3af" }}>Loading your data…</div>;
    switch (active) {
      case "overview":  return <Overview  orders={orders} navigate={setActive} />;
      case "new-order": return <NewOrder  onOrderPlaced={fetchOrders} />;
      case "track":     return <TrackOrders orders={orders} />;
      case "history":   return <OrderHistory orders={orders} />;
      case "profile":   return <Profile user={currentUser} onUserUpdate={(u) => { setCurrentUser(u); localStorage.setItem("amiq_user", JSON.stringify(u)); }} />;
      default:          return null;
    }
  };

  const initials = currentUser?.full_name?.split(" ").map(w=>w[0]).join("").toUpperCase().slice(0,2) || "?";

  return (
    <div style={{ display:"flex", height:"100vh", background:"#f3f4f6", fontFamily:"'DM Sans','Segoe UI',sans-serif" }}>
      <div style={{ width:220, background:T.sidebar, display:"flex", flexDirection:"column", flexShrink:0 }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, padding:"20px 18px", borderBottom:"1px solid rgba(255,255,255,0.12)" }}>
          <div style={{ width:36, height:36, borderRadius:10, background:"rgba(255,255,255,0.2)", display:"flex", alignItems:"center", justifyContent:"center" }}>
            <Waves size={18} color="white" />
          </div>
          <div>
            <div style={{ color:"white", fontWeight:700, fontSize:15 }}>Amiq</div>
            <div style={{ color:"rgba(255,255,255,0.6)", fontSize:10, letterSpacing:"0.1em", textTransform:"uppercase" }}>Laundry</div>
          </div>
        </div>
        <div style={{ padding:"14px 10px", flex:1, overflowY:"auto" }}>
          {NAV.map(({ id, label, Icon }) => (
            <div key={id} onClick={() => setActive(id)} style={{ display:"flex", alignItems:"center", gap:10, padding:"9px 12px", borderRadius:10, cursor:"pointer", marginBottom:2, color:active===id?"white":"rgba(255,255,255,0.75)", background:active===id?"rgba(255,255,255,0.2)":"transparent", fontSize:13, fontWeight:500 }}>
              <Icon size={15} />{label}
            </div>
          ))}
        </div>
        <div style={{ padding:"14px 10px", borderTop:"1px solid rgba(255,255,255,0.12)" }}>
          <div style={{ display:"flex", alignItems:"center", gap:10, padding:"8px 12px" }}>
            <div style={{ width:32, height:32, borderRadius:"50%", background:"rgba(255,255,255,0.2)", display:"flex", alignItems:"center", justifyContent:"center", color:"white", fontWeight:700, fontSize:12 }}>{initials}</div>
            <div>
              <div style={{ color:"white", fontSize:13, fontWeight:600 }}>{currentUser?.full_name}</div>
              <div style={{ color:"rgba(255,255,255,0.5)", fontSize:11, textTransform:"capitalize" }}>{currentUser?.role}</div>
            </div>
          </div>
          <div onClick={onLogout} style={{ display:"flex", alignItems:"center", gap:10, padding:"8px 12px", cursor:"pointer", color:"rgba(255,255,255,0.6)", fontSize:12, borderRadius:8, marginTop:4 }}>
            <LogOut size={14} /> Sign out
          </div>
        </div>
      </div>
      <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden" }}>
        <div style={{ background:"white", borderBottom:"1px solid #e5e7eb", padding:"0 24px", height:56, display:"flex", alignItems:"center", justifyContent:"space-between", flexShrink:0 }}>
          <div style={{ fontSize:16, fontWeight:700, color:"#111827" }}>{TITLES[active]}</div>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <div style={{ fontSize:12, color:"#9ca3af" }}>{new Date().toDateString()}</div>
            <div style={{ width:34, height:34, borderRadius:10, background:"#f3f4f6", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", position:"relative" }}>
              <Bell size={16} color="#6b7280" />
            </div>
          </div>
        </div>
        <div style={{ flex:1, overflowY:"auto", padding:"20px 24px" }}>
          {renderSection()}
        </div>
      </div>
    </div>
  );
}