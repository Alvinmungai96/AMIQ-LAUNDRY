import { useState, useEffect } from "react";
import { Waves, Home, Users, BarChart2, Bell, LogOut } from "lucide-react";
import { apiGetOrders, apiGetAllUsers, apiUpdateOrderStatus } from "./api";

const T = {
  sidebar: "linear-gradient(160deg,#1d4ed8 0%,#3b82f6 100%)",
  card: { background:"white", borderRadius:14, border:"1px solid #f3f4f6", marginBottom:18 },
  cardHeader: { padding:"16px 18px", borderBottom:"1px solid #f3f4f6", display:"flex", alignItems:"center", justifyContent:"space-between" },
  cardTitle: { fontSize:14, fontWeight:700, color:"#111827" },
  cardBody: { padding:18 },
  formLabel: { fontSize:12, fontWeight:600, color:"#374151", display:"block", marginBottom:5 },
  formInput: { width:"100%", border:"1.5px solid #e5e7eb", borderRadius:9, padding:"9px 12px", fontSize:13, color:"#111827", outline:"none", fontFamily:"inherit", boxSizing:"border-box" },
  btnGhost: { background:"none", border:"1.5px solid #e5e7eb", borderRadius:9, padding:"7px 14px", fontSize:12, fontWeight:600, color:"#374151", cursor:"pointer" },
  btnSmall: { background:"none", border:"1.5px solid #e5e7eb", borderRadius:7, padding:"4px 10px", fontSize:11, fontWeight:600, color:"#374151", cursor:"pointer" },
  btnPrimary: { background:"linear-gradient(135deg,#1d4ed8,#3b82f6)", color:"white", border:"none", borderRadius:9, padding:"8px 16px", fontSize:12, fontWeight:600, cursor:"pointer" },
};

const PILL_COLORS = {
  Active:        { bg:"#d1fae5", color:"#065f46" },
  Inactive:      { bg:"#fee2e2", color:"#991b1b" },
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

function BarChart({ data, suffix="" }) {
  const max = Math.max(...data.map(d => d[1]), 1);
  return (
    <>
      {data.map(([label, val]) => (
        <div key={label} style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
          <div style={{ fontSize:11, color:"#6b7280", width:80, textAlign:"right", flexShrink:0 }}>{label}</div>
          <div style={{ flex:1, height:8, background:"#f3f4f6", borderRadius:99, overflow:"hidden" }}>
            <div style={{ height:"100%", width:`${Math.round(val/max*100)}%`, background:"linear-gradient(90deg,#1d4ed8,#60a5fa)", borderRadius:99 }} />
          </div>
          <div style={{ fontSize:11, color:"#374151", fontWeight:600, width:80 }}>{suffix}{typeof val === "number" && suffix === "KES " ? val.toLocaleString() : val}</div>
        </div>
      ))}
    </>
  );
}

function MonthlyRevenueBar({ orders }) {
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const now = new Date();
  const last7 = Array.from({ length:7 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (6 - i), 1);
    return { label: months[d.getMonth()], year: d.getFullYear(), month: d.getMonth() };
  });
  const revenueByMonth = last7.map(({ label, year, month }) => {
    const total = orders.filter(o => {
      const d = new Date(o.created_at);
      return d.getFullYear() === year && d.getMonth() === month && o.status === "Delivered";
    }).reduce((s, o) => s + Number(o.price), 0);
    return { label, total };
  });
  const max = Math.max(...revenueByMonth.map(r => r.total), 1);
  const currentMonth = months[now.getMonth()];
  return (
    <div style={{ display:"flex", alignItems:"flex-end", gap:8, height:120, marginBottom:8 }}>
      {revenueByMonth.map(({ label, total }) => (
        <div key={label} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:3 }}>
          <div style={{ width:"100%", background: label===currentMonth?"#1d4ed8":"#bfdbfe", borderRadius:"5px 5px 0 0", height:`${Math.round(total/max*100)}px`, minHeight:4, transition:"height .5s ease" }} />
          <div style={{ fontSize:10, color:"#9ca3af" }}>{label}</div>
        </div>
      ))}
    </div>
  );
}

// ─── ORDERS TABLE WITH STATUS UPDATE ──────────────────────────────────────────
function OrdersTable({ orders, onStatusUpdate }) {
  const STATUSES = ["Pending","Picked Up","Washing","Drying","Ready","Delivered","Cancelled"];
  if (!orders.length) return (
    <div style={{ padding:"32px", textAlign:"center", color:"#9ca3af", fontSize:13 }}>No orders yet.</div>
  );
  return (
    <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
      <thead>
        <tr>
          {["ID","Customer","Service","Items","Date","Status","Update"].map(h => (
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
              <td style={td}>
                <div style={{ fontWeight:600, color:"#111827" }}>{o.customer_name || "—"}</div>
                <div style={{ fontSize:11, color:"#9ca3af" }}>{o.customer_email || ""}</div>
              </td>
              <td style={td}>{o.service}</td>
              <td style={{ ...td, color:"#6b7280", maxWidth:120, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{o.items}</td>
              <td style={{ ...td, color:"#9ca3af" }}>{new Date(o.created_at).toLocaleDateString()}</td>
              <td style={td}><Pill status={o.status} /></td>
              <td style={td}>
                <select
                  style={{ ...T.formInput, width:"auto", padding:"4px 8px", fontSize:11 }}
                  value={o.status}
                  onChange={e => onStatusUpdate(o.id, e.target.value)}
                >
                  {STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function CustomersTable({ customers }) {
  if (!customers.length) return (
    <div style={{ padding:"32px", textAlign:"center", color:"#9ca3af", fontSize:13 }}>No customers yet.</div>
  );
  return (
    <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
      <thead>
        <tr>
          {["Customer","Orders","Joined","Role","Status"].map(h => (
            <th key={h} style={{ textAlign:"left", color:"#9ca3af", fontSize:11, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.06em", padding:"8px 12px", borderBottom:"1px solid #f3f4f6" }}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {customers.map((c, i) => {
          const initials = c.full_name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0,2);
          const td = { padding:"11px 12px", borderBottom: i < customers.length-1 ? "1px solid #f9fafb":"none" };
          return (
            <tr key={c.id}>
              <td style={td}>
                <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                  <div style={{ width:28, height:28, borderRadius:"50%", background:"#dbeafe", display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:700, color:"#1e40af", flexShrink:0 }}>{initials}</div>
                  <div>
                    <div style={{ fontWeight:600, color:"#111827" }}>{c.full_name}</div>
                    <div style={{ fontSize:11, color:"#9ca3af" }}>{c.email}</div>
                  </div>
                </div>
              </td>
              <td style={td}>{c.order_count || 0}</td>
              <td style={{ ...td, color:"#9ca3af" }}>{new Date(c.created_at).toLocaleDateString()}</td>
              <td style={td}><span style={{ textTransform:"capitalize" }}>{c.role}</span></td>
              <td style={td}><Pill status={c.order_count > 0 ? "Active":"Inactive"} /></td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

// ─── SECTIONS ──────────────────────────────────────────────────────────────────
function Overview({ orders, users, navigate, onStatusUpdate }) {
  const totalRevenue   = orders.filter(o => o.status === "Delivered").reduce((s,o) => s + Number(o.price), 0);
  const ordersToday    = orders.filter(o => new Date(o.created_at).toDateString() === new Date().toDateString()).length;
  const activeCustomers = users.filter(u => u.order_count > 0).length;
  const avgOrderValue  = orders.length ? Math.round(orders.reduce((s,o) => s + Number(o.price), 0) / orders.length) : 0;

  const serviceCounts = orders.reduce((acc, o) => { acc[o.service] = (acc[o.service]||0)+1; return acc; }, {});
  const barData = Object.entries(serviceCounts).slice(0,4);

  return (
    <>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,minmax(0,1fr))", gap:14, marginBottom:20 }}>
        <StatCard label="Total Revenue"    value={`KES ${totalRevenue.toLocaleString()}`}  sub={totalRevenue===0?"No revenue yet":"From delivered orders"} iconBg="#dbeafe" iconFg="#1d4ed8" />
        <StatCard label="Orders Today"     value={ordersToday}    sub={ordersToday===0?"No orders today":"Orders placed today"}   iconBg="#d1fae5" iconFg="#059669" />
        <StatCard label="Active Customers" value={activeCustomers} sub={`${users.length} total registered`}                        iconBg="#fef9c3" iconFg="#b45309" />
        <StatCard label="Avg Order Value"  value={`KES ${avgOrderValue.toLocaleString()}`} sub={orders.length===0?"No orders yet":`Across ${orders.length} orders`} iconBg="#ede9fe" iconFg="#6d28d9" />
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"minmax(0,1.4fr) minmax(0,1fr)", gap:14, marginBottom:18 }}>
        <div style={T.card}>
          <div style={T.cardHeader}><span style={T.cardTitle}>Monthly Revenue</span></div>
          <div style={T.cardBody}><MonthlyRevenueBar orders={orders} /></div>
        </div>
        <div style={T.card}>
          <div style={T.cardHeader}><span style={T.cardTitle}>Orders by Service</span></div>
          <div style={T.cardBody}>
            {barData.length ? <BarChart data={barData} /> : <div style={{ color:"#9ca3af", fontSize:13, textAlign:"center", padding:"16px 0" }}>No orders yet.</div>}
          </div>
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"minmax(0,1.2fr) minmax(0,1fr)", gap:14 }}>
        <div style={T.card}>
          <div style={T.cardHeader}>
            <span style={T.cardTitle}>Recent Orders</span>
            <button style={T.btnGhost} onClick={() => navigate("orders")}>View all</button>
          </div>
          <OrdersTable orders={orders.slice(0,3)} onStatusUpdate={onStatusUpdate} />
        </div>
        <div style={T.card}>
          <div style={T.cardHeader}>
            <span style={T.cardTitle}>Recent Customers</span>
            <button style={T.btnGhost} onClick={() => navigate("customers")}>View all</button>
          </div>
          <CustomersTable customers={users.slice(0,3)} />
        </div>
      </div>
    </>
  );
}

function ManageOrders({ orders, onStatusUpdate }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const filtered = orders.filter(o =>
    (filter === "All" || o.status === filter) &&
    (`#${o.id}`.includes(search) || (o.customer_name||"").toLowerCase().includes(search.toLowerCase()) || o.service.toLowerCase().includes(search.toLowerCase()))
  );
  return (
    <>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,minmax(0,1fr))", gap:14, marginBottom:18 }}>
        <StatCard label="Total Orders"   value={orders.length}                                                  sub="All time"           iconBg="#dbeafe" iconFg="#1d4ed8" />
        <StatCard label="Active"         value={orders.filter(o=>!["Delivered","Cancelled"].includes(o.status)).length} sub="In progress" iconBg="#d1fae5" iconFg="#059669" />
        <StatCard label="Delivered"      value={orders.filter(o=>o.status==="Delivered").length}                sub="Completed"          iconBg="#fef9c3" iconFg="#b45309" />
      </div>
      <div style={T.card}>
        <div style={T.cardHeader}>
          <span style={T.cardTitle}>All Orders</span>
          <div style={{ display:"flex", gap:8 }}>
            <input style={{ ...T.formInput, width:190, padding:"6px 10px" }} placeholder="Search orders…" value={search} onChange={e => setSearch(e.target.value)} />
            <select style={{ ...T.formInput, width:130, padding:"6px 10px" }} value={filter} onChange={e => setFilter(e.target.value)}>
              {["All","Pending","Picked Up","Washing","Drying","Ready","Delivered","Cancelled"].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <OrdersTable orders={filtered} onStatusUpdate={onStatusUpdate} />
        <div style={{ padding:"14px 18px", borderTop:"1px solid #f3f4f6", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <span style={{ fontSize:12, color:"#9ca3af" }}>Showing {filtered.length} of {orders.length} orders</span>
        </div>
      </div>
    </>
  );
}

function ManageCustomers({ users }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const filtered = users.filter(u =>
    (filter === "All" || (filter === "Active" ? u.order_count > 0 : u.order_count === 0)) &&
    (u.full_name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()))
  );
  return (
    <>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,minmax(0,1fr))", gap:14, marginBottom:18 }}>
        <StatCard label="Total Customers" value={users.length}                               sub="All registered users"   iconBg="#dbeafe" iconFg="#1d4ed8" />
        <StatCard label="Active"          value={users.filter(u=>u.order_count>0).length}    sub="Have placed orders"     iconBg="#d1fae5" iconFg="#059669" />
        <StatCard label="New This Month"  value={users.filter(u => new Date(u.created_at).getMonth() === new Date().getMonth()).length} sub="Joined this month" iconBg="#fef9c3" iconFg="#b45309" />
      </div>
      <div style={T.card}>
        <div style={T.cardHeader}>
          <span style={T.cardTitle}>All Customers</span>
          <div style={{ display:"flex", gap:8 }}>
            <input style={{ ...T.formInput, width:190, padding:"6px 10px" }} placeholder="Search customers…" value={search} onChange={e => setSearch(e.target.value)} />
            <select style={{ ...T.formInput, width:120, padding:"6px 10px" }} value={filter} onChange={e => setFilter(e.target.value)}>
              {["All","Active","Inactive"].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <CustomersTable customers={filtered} />
        <div style={{ padding:"14px 18px", borderTop:"1px solid #f3f4f6", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <span style={{ fontSize:12, color:"#9ca3af" }}>Showing {filtered.length} of {users.length} customers</span>
        </div>
      </div>
    </>
  );
}

function Revenue({ orders }) {
  const totalRevenue  = orders.filter(o=>o.status==="Delivered").reduce((s,o)=>s+Number(o.price),0);
  const thisMonth     = orders.filter(o=>o.status==="Delivered" && new Date(o.created_at).getMonth()===new Date().getMonth()).reduce((s,o)=>s+Number(o.price),0);
  const daysThisMonth = new Date().getDate();
  const avgDaily      = daysThisMonth ? Math.round(thisMonth / daysThisMonth) : 0;
  const unpaid        = orders.filter(o=>!["Delivered","Cancelled"].includes(o.status)).reduce((s,o)=>s+Number(o.price),0);

  const serviceRevenue = orders.filter(o=>o.status==="Delivered").reduce((acc,o) => {
    acc[o.service] = (acc[o.service]||0) + Number(o.price);
    return acc;
  }, {});
  const serviceBar = Object.entries(serviceRevenue).slice(0,4);

  return (
    <>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,minmax(0,1fr))", gap:14, marginBottom:18 }}>
        <StatCard label="Total Revenue"  value={`KES ${totalRevenue.toLocaleString()}`}  sub="All delivered orders"     iconBg="#dbeafe" iconFg="#1d4ed8" />
        <StatCard label="This Month"     value={`KES ${thisMonth.toLocaleString()}`}     sub={new Date().toLocaleString("default",{month:"long",year:"numeric"})} iconBg="#d1fae5" iconFg="#059669" />
        <StatCard label="Avg Daily"      value={`KES ${avgDaily.toLocaleString()}`}      sub={`Based on ${daysThisMonth} days`} iconBg="#fef9c3" iconFg="#b45309" />
        <StatCard label="Pending Value"  value={`KES ${unpaid.toLocaleString()}`}        sub="Orders in progress"       iconBg="#fee2e2" iconFg="#991b1b" isDown />
      </div>

      <div style={T.card}>
        <div style={T.cardHeader}><span style={T.cardTitle}>Revenue by Month</span></div>
        <div style={T.cardBody}><MonthlyRevenueBar orders={orders} /></div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
        <div style={T.card}>
          <div style={T.cardHeader}><span style={T.cardTitle}>Revenue by Service</span></div>
          <div style={T.cardBody}>
            {serviceBar.length
              ? <BarChart data={serviceBar} suffix="KES " />
              : <div style={{ color:"#9ca3af", fontSize:13, textAlign:"center", padding:"16px 0" }}>No revenue data yet.</div>}
          </div>
        </div>
        <div style={T.card}>
          <div style={T.cardHeader}><span style={T.cardTitle}>Order Status Breakdown</span></div>
          <div style={T.cardBody}>
            {["Pending","Picked Up","Washing","Drying","Ready","Delivered","Cancelled"].map(status => {
              const count = orders.filter(o=>o.status===status).length;
              if (!count) return null;
              return (
                <div key={status} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
                  <Pill status={status} />
                  <span style={{ fontSize:13, fontWeight:600, color:"#374151" }}>{count} order{count!==1?"s":""}</span>
                </div>
              );
            })}
            {!orders.length && <div style={{ color:"#9ca3af", fontSize:13, textAlign:"center", padding:"16px 0" }}>No orders yet.</div>}
          </div>
        </div>
      </div>
    </>
  );
}

// ─── NAV ───────────────────────────────────────────────────────────────────────
const NAV = [
  { id:"overview",  label:"Overview",         Icon:Home      },
  { id:"orders",    label:"Manage Orders",     Icon:BarChart2 },
  { id:"customers", label:"Manage Customers",  Icon:Users     },
  { id:"revenue",   label:"Revenue & Reports", Icon:BarChart2 },
];

const TITLES = { overview:"Overview", orders:"Manage Orders", customers:"Manage Customers", revenue:"Revenue & Reports" };

// ─── MAIN EXPORT ───────────────────────────────────────────────────────────────
export default function AdminDashboard({ user, onLogout }) {
  const [active, setActive]   = useState("overview");
  const [orders, setOrders]   = useState([]);
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [ordersRes, usersRes] = await Promise.all([apiGetOrders(), apiGetAllUsers()]);
      setOrders(ordersRes.orders);
      setUsers(usersRes.users);
    } catch(err) {
      console.error("Failed to load admin data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleStatusUpdate = async (orderId, status) => {
    try {
      await apiUpdateOrderStatus(orderId, status);
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
    } catch(err) {
      alert("Failed to update status: " + err.message);
    }
  };

  const renderSection = () => {
    if (loading) return <div style={{ textAlign:"center", padding:"60px 0", color:"#9ca3af" }}>Loading data…</div>;
    switch (active) {
      case "overview":  return <Overview  orders={orders} users={users} navigate={setActive} onStatusUpdate={handleStatusUpdate} />;
      case "orders":    return <ManageOrders orders={orders} onStatusUpdate={handleStatusUpdate} />;
      case "customers": return <ManageCustomers users={users} />;
      case "revenue":   return <Revenue orders={orders} />;
      default:          return null;
    }
  };

  const initials = user?.full_name?.split(" ").map(w=>w[0]).join("").toUpperCase().slice(0,2) || "AD";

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
              <div style={{ color:"white", fontSize:13, fontWeight:600 }}>{user?.full_name}</div>
              <div style={{ color:"rgba(255,255,255,0.5)", fontSize:11 }}>Admin</div>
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