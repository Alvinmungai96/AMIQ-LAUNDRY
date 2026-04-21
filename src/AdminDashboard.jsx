import { useState } from "react";
import { Waves, Home, Users, BarChart2, Bell, LogOut } from "lucide-react";

// ─── DESIGN TOKENS ─────────────────────────────────────────────────────────────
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
};

const PILL_COLORS = {
  Active:   { bg:"#d1fae5", color:"#065f46" },
  Inactive: { bg:"#fee2e2", color:"#991b1b" },
};
function Pill({ status }) {
  const c = PILL_COLORS[status] || { bg:"#f3f4f6", color:"#4b5563" };
  return <span style={{ display:"inline-block", padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:600, background:c.bg, color:c.color }}>{status}</span>;
}

const CUSTOMERS = [
  { name:"Jane Doe",      email:"jane.doe@email.com",   orders:12, spent:"KES 9,850",  joined:"Jan 2026", status:"Active"   },
  { name:"Brian Kamau",   email:"b.kamau@email.com",    orders:8,  spent:"KES 6,200",  joined:"Nov 2025", status:"Active"   },
  { name:"Amina Hassan",  email:"amina.h@email.com",    orders:5,  spent:"KES 3,500",  joined:"Feb 2026", status:"Active"   },
  { name:"Peter Njoroge", email:"p.njoroge@email.com",  orders:3,  spent:"KES 1,800",  joined:"Mar 2026", status:"Active"   },
  { name:"Cynthia Waweru",email:"c.waweru@email.com",   orders:0,  spent:"KES 0",      joined:"Mar 2026", status:"Inactive" },
];

const MONTHS  = ["Sep","Oct","Nov","Dec","Jan","Feb","Mar"];
const REV_VALS = [28400, 31200, 29800, 42100, 35600, 38900, 38450];

// ─── SHARED UI ─────────────────────────────────────────────────────────────────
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

function BarChart({ data, suffix = " orders" }) {
  const max = Math.max(...data.map(d => d[1]));
  return (
    <>
      {data.map(([label, val]) => (
        <div key={label} style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
          <div style={{ fontSize:11, color:"#6b7280", width:75, textAlign:"right", flexShrink:0 }}>{label}</div>
          <div style={{ flex:1, height:8, background:"#f3f4f6", borderRadius:99, overflow:"hidden" }}>
            <div style={{ height:"100%", width:`${Math.round(val/max*100)}%`, background:"linear-gradient(90deg,#1d4ed8,#60a5fa)", borderRadius:99 }} />
          </div>
          <div style={{ fontSize:11, color:"#374151", fontWeight:600, width:80 }}>{val}{suffix}</div>
        </div>
      ))}
    </>
  );
}

function MonthlyRevenueBar({ highlight = "Mar" }) {
  const max = Math.max(...REV_VALS);
  return (
    <div style={{ display:"flex", alignItems:"flex-end", gap:8, height:120, marginBottom:8 }}>
      {MONTHS.map((m, i) => {
        const h = Math.round(REV_VALS[i] / max * 100);
        return (
          <div key={m} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:3 }}>
            <div style={{ width:"100%", background: m===highlight?"#1d4ed8":"#bfdbfe", borderRadius:"5px 5px 0 0", height:h, transition:"height .5s ease" }} />
            <div style={{ fontSize:10, color:"#9ca3af" }}>{m}</div>
          </div>
        );
      })}
    </div>
  );
}

function CustomersTable({ customers }) {
  return (
    <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
      <thead>
        <tr>
          {["Customer","Orders","Total Spent","Joined","Status",""].map(h => (
            <th key={h} style={{ textAlign:"left", color:"#9ca3af", fontSize:11, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.06em", padding:"8px 12px", borderBottom:"1px solid #f3f4f6" }}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {customers.map((c, i) => {
          const initials = c.name.split(" ").map(w => w[0]).join("");
          const td = { padding:"11px 12px", borderBottom: i < customers.length-1 ? "1px solid #f9fafb":"none" };
          return (
            <tr key={c.email}>
              <td style={td}>
                <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                  <div style={{ width:28, height:28, borderRadius:"50%", background:"#dbeafe", display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:700, color:"#1e40af", flexShrink:0 }}>{initials}</div>
                  <div>
                    <div style={{ fontWeight:600, color:"#111827" }}>{c.name}</div>
                    <div style={{ fontSize:11, color:"#9ca3af" }}>{c.email}</div>
                  </div>
                </div>
              </td>
              <td style={td}>{c.orders}</td>
              <td style={{ ...td, fontWeight:600, color:"#1d4ed8" }}>{c.spent}</td>
              <td style={{ ...td, color:"#9ca3af" }}>{c.joined}</td>
              <td style={td}><Pill status={c.status} /></td>
              <td style={td}><button style={T.btnSmall}>View</button></td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

// ─── SECTIONS ──────────────────────────────────────────────────────────────────
function Overview({ navigate }) {
  return (
    <>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,minmax(0,1fr))", gap:14, marginBottom:20 }}>
        <StatCard label="Total Revenue"    value="KES 148,200" sub="↑ 12% this month"      iconBg="#dbeafe" iconFg="#1d4ed8" />
        <StatCard label="Orders Today"     value="23"          sub="↑ 5 vs yesterday"       iconBg="#d1fae5" iconFg="#059669" />
        <StatCard label="Active Customers" value="47"          sub="↑ 8 this month"         iconBg="#fef9c3" iconFg="#b45309" />
        <StatCard label="Avg Order Value"  value="KES 1,240"   sub="↓ KES 80 vs last month" iconBg="#ede9fe" iconFg="#6d28d9" isDown />
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"minmax(0,1.4fr) minmax(0,1fr)", gap:14, marginBottom:18 }}>
        <div style={T.card}>
          <div style={T.cardHeader}><span style={T.cardTitle}>Monthly Revenue</span></div>
          <div style={T.cardBody}><MonthlyRevenueBar /></div>
        </div>
        <div style={T.card}>
          <div style={T.cardHeader}><span style={T.cardTitle}>Orders by Service</span></div>
          <div style={T.cardBody}>
            <BarChart data={[["Wash & Fold",85],["Dry Clean",60],["Wash & Iron",45],["Express",30]]} />
          </div>
        </div>
      </div>

      <div style={T.card}>
        <div style={T.cardHeader}>
          <span style={T.cardTitle}>Recent Customers</span>
          <button style={T.btnGhost} onClick={() => navigate("customers")}>View all</button>
        </div>
        <CustomersTable customers={CUSTOMERS.slice(0,3)} />
      </div>
    </>
  );
}

function ManageCustomers() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const filtered = CUSTOMERS.filter(c =>
    (filter === "All" || c.status === filter) &&
    (c.name.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase()))
  );
  return (
    <>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,minmax(0,1fr))", gap:14, marginBottom:18 }}>
        <StatCard label="Total Customers" value="52" sub="↑ 8 this month"      iconBg="#dbeafe" iconFg="#1d4ed8" />
        <StatCard label="Active"          value="47" sub="90% retention rate"   iconBg="#d1fae5" iconFg="#059669" />
        <StatCard label="New This Month"  value="8"  sub="vs 5 last month"      iconBg="#fef9c3" iconFg="#b45309" />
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
          <span style={{ fontSize:12, color:"#9ca3af" }}>Showing {filtered.length} of {CUSTOMERS.length} customers</span>
          <div style={{ display:"flex", gap:6 }}>
            <button style={T.btnGhost}>‹ Prev</button>
            <button style={T.btnGhost}>Next ›</button>
          </div>
        </div>
      </div>
    </>
  );
}

function Revenue() {
  return (
    <>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,minmax(0,1fr))", gap:14, marginBottom:18 }}>
        <StatCard label="Total Revenue"    value="KES 148,200" sub="↑ 12% vs last month"   iconBg="#dbeafe" iconFg="#1d4ed8" />
        <StatCard label="This Month"       value="KES 38,450"  sub="Mar 2026"               iconBg="#d1fae5" iconFg="#059669" />
        <StatCard label="Avg Daily"        value="KES 2,563"   sub="Based on 15 days"       iconBg="#fef9c3" iconFg="#b45309" />
        <StatCard label="Unpaid Orders"    value="KES 4,200"   sub="3 outstanding"          iconBg="#fee2e2" iconFg="#991b1b" isDown />
      </div>

      <div style={T.card}>
        <div style={T.cardHeader}>
          <span style={T.cardTitle}>Revenue by Month</span>
          <select style={{ ...T.formInput, width:100, padding:"5px 10px", fontSize:12 }}><option>2026</option><option>2025</option></select>
        </div>
        <div style={T.cardBody}><MonthlyRevenueBar /></div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"minmax(0,1fr) minmax(0,1fr)", gap:14 }}>
        <div style={T.card}>
          <div style={T.cardHeader}><span style={T.cardTitle}>Revenue by Service</span></div>
          <div style={T.cardBody}>
            <BarChart
              data={[["Wash & Fold",85000],["Dry Clean",48000],["Wash & Iron",26000],["Express",18000]]}
              suffix=""
            />
          </div>
        </div>
        <div style={T.card}>
          <div style={T.cardHeader}><span style={T.cardTitle}>Top Customers by Revenue</span></div>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
            <thead>
              <tr>
                {["Customer","Orders","Revenue"].map(h => (
                  <th key={h} style={{ textAlign:"left", color:"#9ca3af", fontSize:11, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.06em", padding:"8px 12px", borderBottom:"1px solid #f3f4f6" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CUSTOMERS.filter(c => c.orders > 0).map((c, i, arr) => {
                const td = { padding:"11px 12px", borderBottom: i < arr.length-1 ? "1px solid #f9fafb":"none" };
                return (
                  <tr key={c.email}>
                    <td style={{ ...td, fontWeight:600, color:"#111827" }}>{c.name}</td>
                    <td style={td}>{c.orders}</td>
                    <td style={{ ...td, fontWeight:600, color:"#1d4ed8" }}>{c.spent}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

// ─── NAV CONFIG ────────────────────────────────────────────────────────────────
const NAV = [
  { id:"overview",   label:"Overview",           Icon:Home     },
  { id:"customers",  label:"Manage Customers",   Icon:Users    },
  { id:"revenue",    label:"Revenue & Reports",  Icon:BarChart2 },
];

const TITLES = { overview:"Overview", customers:"Manage Customers", revenue:"Revenue & Reports" };

// ─── MAIN EXPORT ───────────────────────────────────────────────────────────────
export default function AdminDashboard({ onLogout }) {
  const [active, setActive] = useState("overview");

  const renderSection = () => {
    switch (active) {
      case "overview":  return <Overview navigate={setActive} />;
      case "customers": return <ManageCustomers />;
      case "revenue":   return <Revenue />;
      default:          return null;
    }
  };

  return (
    <div style={{ display:"flex", height:"100vh", background:"#f3f4f6", fontFamily:"'DM Sans','Segoe UI',sans-serif" }}>
      {/* Sidebar */}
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
            <div style={{ width:32, height:32, borderRadius:"50%", background:"rgba(255,255,255,0.2)", display:"flex", alignItems:"center", justifyContent:"center", color:"white", fontWeight:700, fontSize:12 }}>AO</div>
            <div>
              <div style={{ color:"white", fontSize:13, fontWeight:600 }}>Alex Ouma</div>
              <div style={{ color:"rgba(255,255,255,0.5)", fontSize:11 }}>Admin</div>
            </div>
          </div>
          <div onClick={onLogout} style={{ display:"flex", alignItems:"center", gap:10, padding:"8px 12px", cursor:"pointer", color:"rgba(255,255,255,0.6)", fontSize:12, borderRadius:8, marginTop:4 }}>
            <LogOut size={14} /> Sign out
          </div>
        </div>
      </div>

      {/* Main */}
      <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden" }}>
        <div style={{ background:"white", borderBottom:"1px solid #e5e7eb", padding:"0 24px", height:56, display:"flex", alignItems:"center", justifyContent:"space-between", flexShrink:0 }}>
          <div style={{ fontSize:16, fontWeight:700, color:"#111827" }}>{TITLES[active]}</div>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <div style={{ fontSize:12, color:"#9ca3af" }}>Mon, Mar 16 2026</div>
            <div style={{ width:34, height:34, borderRadius:10, background:"#f3f4f6", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", position:"relative" }}>
              <Bell size={16} color="#6b7280" />
              <div style={{ position:"absolute", top:7, right:7, width:8, height:8, borderRadius:"50%", background:"#ef4444", border:"2px solid white" }} />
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
