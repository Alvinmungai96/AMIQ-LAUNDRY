import { useState } from 'react';
import {
  Waves,
  Home,
  PlusCircle,
  Truck,
  List,
  User,
  Bell,
  LogOut,
} from 'lucide-react';

// ─── DESIGN TOKENS ─────────────────────────────────────────────────────────────
const T = {
  sidebar: 'linear-gradient(160deg,#1d4ed8 0%,#3b82f6 100%)',
  card: {
    background: 'white',
    borderRadius: 14,
    border: '1px solid #f3f4f6',
    marginBottom: 18,
  },
  cardHeader: {
    padding: '16px 18px',
    borderBottom: '1px solid #f3f4f6',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: { fontSize: 14, fontWeight: 700, color: '#111827' },
  cardBody: { padding: 18 },
  formLabel: {
    fontSize: 12,
    fontWeight: 600,
    color: '#374151',
    display: 'block',
    marginBottom: 5,
  },
  formInput: {
    width: '100%',
    border: '1.5px solid #e5e7eb',
    borderRadius: 9,
    padding: '9px 12px',
    fontSize: 13,
    color: '#111827',
    outline: 'none',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
  },
  btnPrimary: {
    background: 'linear-gradient(135deg,#1d4ed8,#3b82f6)',
    color: 'white',
    border: 'none',
    borderRadius: 9,
    padding: '10px 22px',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
  },
  btnGhost: {
    background: 'none',
    border: '1.5px solid #e5e7eb',
    borderRadius: 9,
    padding: '7px 14px',
    fontSize: 12,
    fontWeight: 600,
    color: '#374151',
    cursor: 'pointer',
  },
};

const PILL_COLORS = {
  Delivered: { bg: '#d1fae5', color: '#065f46' },
  'In Progress': { bg: '#dbeafe', color: '#1e40af' },
  Pending: { bg: '#fef9c3', color: '#854d0e' },
  Cancelled: { bg: '#fee2e2', color: '#991b1b' },
};

function Pill({ status }) {
  const c = PILL_COLORS[status] || { bg: '#f3f4f6', color: '#4b5563' };
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '3px 10px',
        borderRadius: 20,
        fontSize: 11,
        fontWeight: 600,
        background: c.bg,
        color: c.color,
      }}
    >
      {status}
    </span>
  );
}

const ORDERS = [
  {
    id: '#1042',
    service: 'Wash & Fold',
    items: '3 shirts, 2 trousers',
    date: 'Mar 14, 2026',
    status: 'Delivered',
    price: 'KES 850',
  },
  {
    id: '#1039',
    service: 'Dry Clean',
    items: '1 suit, 2 dresses',
    date: 'Mar 11, 2026',
    status: 'In Progress',
    price: 'KES 1,400',
  },
  {
    id: '#1034',
    service: 'Wash & Iron',
    items: '5 shirts',
    date: 'Mar 7, 2026',
    status: 'Delivered',
    price: 'KES 700',
  },
  {
    id: '#1028',
    service: 'Wash & Fold',
    items: 'Bed linen x2',
    date: 'Feb 28, 2026',
    status: 'Delivered',
    price: 'KES 600',
  },
  {
    id: '#1021',
    service: 'Express Wash',
    items: '4 shirts, 1 jacket',
    date: 'Feb 19, 2026',
    status: 'Cancelled',
    price: 'KES 1,100',
  },
];

// ─── SHARED UI PIECES ──────────────────────────────────────────────────────────
function StatCard({ label, value, sub, isDown, iconBg, iconFg }) {
  return (
    <div
      style={{
        background: 'white',
        borderRadius: 14,
        padding: '16px 18px',
        border: '1px solid #f3f4f6',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
        }}
      >
        <div>
          <div
            style={{
              fontSize: 12,
              color: '#6b7280',
              fontWeight: 500,
              marginBottom: 6,
            }}
          >
            {label}
          </div>
          <div
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: '#111827',
              lineHeight: 1,
            }}
          >
            {value}
          </div>
          <div
            style={{
              fontSize: 11,
              color: isDown ? '#ef4444' : '#10b981',
              marginTop: 4,
              fontWeight: 500,
            }}
          >
            {sub}
          </div>
        </div>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: iconBg,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              width: 12,
              height: 12,
              borderRadius: 3,
              background: iconFg,
              opacity: 0.7,
            }}
          />
        </div>
      </div>
    </div>
  );
}

function TrackBar({ steps, activeIdx }) {
  return (
    <div
      style={{ display: 'flex', alignItems: 'flex-start', margin: '16px 0' }}
    >
      {steps.map((step, i) => {
        const done = i < activeIdx;
        const active = i === activeIdx;
        return (
          <div
            key={step}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              position: 'relative',
            }}
          >
            {i < steps.length - 1 && (
              <div
                style={{
                  position: 'absolute',
                  top: 14,
                  left: '50%',
                  width: '100%',
                  height: 2,
                  background: done ? '#3b82f6' : '#e5e7eb',
                  zIndex: 0,
                }}
              />
            )}
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 11,
                fontWeight: 700,
                zIndex: 1,
                flexShrink: 0,
                background: done ? '#1d4ed8' : active ? '#3b82f6' : '#f3f4f6',
                color: !done && !active ? '#9ca3af' : 'white',
                boxShadow: active ? '0 0 0 4px #dbeafe' : 'none',
                border: !done && !active ? '2px solid #e5e7eb' : 'none',
              }}
            >
              {done ? '✓' : i + 1}
            </div>
            <div
              style={{
                fontSize: 10,
                color: done || active ? '#1d4ed8' : '#9ca3af',
                marginTop: 5,
                textAlign: 'center',
              }}
            >
              {step}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function BarChart({ data }) {
  const max = Math.max(...data.map((d) => d[1]));
  return (
    <>
      {data.map(([label, val]) => (
        <div
          key={label}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            marginBottom: 10,
          }}
        >
          <div
            style={{
              fontSize: 11,
              color: '#6b7280',
              width: 70,
              textAlign: 'right',
              flexShrink: 0,
            }}
          >
            {label}
          </div>
          <div
            style={{
              flex: 1,
              height: 8,
              background: '#f3f4f6',
              borderRadius: 99,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${Math.round((val / max) * 100)}%`,
                background: 'linear-gradient(90deg,#1d4ed8,#60a5fa)',
                borderRadius: 99,
              }}
            />
          </div>
          <div
            style={{
              fontSize: 11,
              color: '#374151',
              fontWeight: 600,
              width: 60,
            }}
          >
            {val} orders
          </div>
        </div>
      ))}
    </>
  );
}

function OrdersTable({ orders }) {
  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
      <thead>
        <tr>
          {['Order ID', 'Service', 'Items', 'Date', 'Status', 'Price'].map(
            (h) => (
              <th
                key={h}
                style={{
                  textAlign: 'left',
                  color: '#9ca3af',
                  fontSize: 11,
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  padding: '8px 12px',
                  borderBottom: '1px solid #f3f4f6',
                }}
              >
                {h}
              </th>
            )
          )}
        </tr>
      </thead>
      <tbody>
        {orders.map((o, i) => {
          const td = {
            padding: '11px 12px',
            borderBottom: i < orders.length - 1 ? '1px solid #f9fafb' : 'none',
          };
          return (
            <tr key={o.id}>
              <td style={{ ...td, fontWeight: 600, color: '#1d4ed8' }}>
                {o.id}
              </td>
              <td style={td}>{o.service}</td>
              <td style={{ ...td, color: '#6b7280' }}>{o.items}</td>
              <td style={{ ...td, color: '#9ca3af' }}>{o.date}</td>
              <td style={td}>
                <Pill status={o.status} />
              </td>
              <td style={{ ...td, fontWeight: 600 }}>{o.price}</td>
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
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4,minmax(0,1fr))',
          gap: 14,
          marginBottom: 20,
        }}
      >
        <StatCard
          label="Total Orders"
          value="12"
          sub="↑ 2 this month"
          iconBg="#dbeafe"
          iconFg="#1d4ed8"
        />
        <StatCard
          label="Active Orders"
          value="2"
          sub="Pickup today"
          iconBg="#d1fae5"
          iconFg="#059669"
        />
        <StatCard
          label="Total Spent"
          value="KES 9,850"
          sub="↑ KES 1,250 vs last month"
          iconBg="#fef9c3"
          iconFg="#b45309"
        />
        <StatCard
          label="Loyalty Points"
          value="480 pts"
          sub="20 pts to next reward"
          iconBg="#ede9fe"
          iconFg="#6d28d9"
        />
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0,1.4fr) minmax(0,1fr)',
          gap: 14,
          marginBottom: 18,
        }}
      >
        <div style={T.card}>
          <div style={T.cardHeader}>
            <span style={T.cardTitle}>Active Order Status</span>
          </div>
          <div style={T.cardBody}>
            <div
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: '#111827',
                marginBottom: 2,
              }}
            >
              #1039 — Dry Clean
            </div>
            <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 14 }}>
              Est. delivery: Mar 17, 2026
            </div>
            <TrackBar
              steps={['Picked Up', 'Washing', 'Drying', 'Ready', 'Delivered']}
              activeIdx={2}
            />
          </div>
        </div>
        <div style={T.card}>
          <div style={T.cardHeader}>
            <span style={T.cardTitle}>Service Breakdown</span>
          </div>
          <div style={T.cardBody}>
            <BarChart
              data={[
                ['Wash & Fold', 70],
                ['Dry Clean', 50],
                ['Wash & Iron', 40],
                ['Express', 25],
              ]}
            />
          </div>
        </div>
      </div>

      <div style={T.card}>
        <div style={T.cardHeader}>
          <span style={T.cardTitle}>Recent Orders</span>
          <button style={T.btnGhost} onClick={() => navigate('history')}>
            View all
          </button>
        </div>
        <OrdersTable orders={ORDERS.slice(0, 3)} />
      </div>
    </>
  );
}

function NewOrder() {
  const services = ['Wash & Fold', 'Dry Clean', 'Wash & Iron', 'Express Wash'];
  const times = [
    'Morning (8am–12pm)',
    'Afternoon (12pm–5pm)',
    'Evening (5pm–8pm)',
  ];
  const itemList = [
    'Shirts',
    'Trousers',
    'Dresses',
    'Suits',
    'Bed Linen',
    'Towels',
    'Jackets',
    'Other',
  ];
  const [selectedItems, setSelectedItems] = useState(['Shirts']);
  const [service, setService] = useState(services[0]);
  const [time, setTime] = useState(times[0]);

  const toggle = (item) =>
    setSelectedItems((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );

  return (
    <div style={T.card}>
      <div style={T.cardHeader}>
        <span style={T.cardTitle}>New Laundry Order</span>
      </div>
      <div style={T.cardBody}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 12,
            marginBottom: 14,
          }}
        >
          <div>
            <label style={T.formLabel}>Service Type</label>
            <select
              style={T.formInput}
              value={service}
              onChange={(e) => setService(e.target.value)}
            >
              {services.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={T.formLabel}>Pickup Date</label>
            <input type="date" style={T.formInput} />
          </div>
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 12,
            marginBottom: 14,
          }}
        >
          <div>
            <label style={T.formLabel}>Pickup Time</label>
            <select
              style={T.formInput}
              value={time}
              onChange={(e) => setTime(e.target.value)}
            >
              {times.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={T.formLabel}>Delivery Address</label>
            <input
              style={T.formInput}
              placeholder="e.g. 14 Ngong Road, Nairobi"
            />
          </div>
        </div>
        <div style={{ marginBottom: 14 }}>
          <label style={T.formLabel}>Items</label>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4,minmax(0,1fr))',
              gap: 10,
            }}
          >
            {itemList.map((item) => {
              const sel = selectedItems.includes(item);
              return (
                <div
                  key={item}
                  onClick={() => toggle(item)}
                  style={{
                    padding: '8px 10px',
                    borderRadius: 9,
                    textAlign: 'center',
                    cursor: 'pointer',
                    fontSize: 12,
                    fontWeight: 600,
                    border: sel ? '2px solid #3b82f6' : '1.5px solid #e5e7eb',
                    background: sel ? '#eff6ff' : 'white',
                    color: sel ? '#1d4ed8' : '#6b7280',
                  }}
                >
                  {item}
                </div>
              );
            })}
          </div>
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 12,
            marginBottom: 16,
          }}
        >
          <div>
            <label style={T.formLabel}>Special Instructions</label>
            <textarea
              style={{ ...T.formInput, resize: 'none', height: 72 }}
              placeholder="e.g. use fragrance-free detergent…"
            />
          </div>
          <div>
            <label style={T.formLabel}>Estimated Cost</label>
            <div
              style={{
                border: '1.5px solid #e5e7eb',
                borderRadius: 9,
                padding: '9px 12px',
                background: '#f9fafb',
                height: 72,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
              }}
            >
              <span style={{ fontSize: 24, fontWeight: 700, color: '#1d4ed8' }}>
                KES 750
              </span>
              <span style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>
                Based on selected items
              </span>
            </div>
          </div>
        </div>
        <button style={T.btnPrimary}>Confirm Order →</button>
      </div>
    </div>
  );
}

function TrackOrders() {
  return (
    <>
      <div style={T.card}>
        <div style={T.cardHeader}>
          <span style={T.cardTitle}>Order #1039 — Dry Clean</span>
          <Pill status="In Progress" />
        </div>
        <div style={T.cardBody}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr',
              gap: 12,
              marginBottom: 16,
            }}
          >
            {[
              ['Items', '1 suit, 2 dresses'],
              ['Placed', 'Mar 11, 2026'],
              ['Est. Delivery', 'Mar 17, 2026'],
            ].map(([l, v]) => (
              <div
                key={l}
                style={{
                  background: '#f9fafb',
                  borderRadius: 9,
                  padding: '10px 12px',
                }}
              >
                <div style={{ fontSize: 11, color: '#9ca3af' }}>{l}</div>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: '#111827',
                    marginTop: 2,
                  }}
                >
                  {v}
                </div>
              </div>
            ))}
          </div>
          <TrackBar
            steps={['Picked Up', 'Washing', 'Drying', 'Ready', 'Delivered']}
            activeIdx={2}
          />
          <div
            style={{
              marginTop: 16,
              padding: 12,
              background: '#eff6ff',
              borderRadius: 10,
              fontSize: 12,
              color: '#1e40af',
            }}
          >
            <strong>Update:</strong> Your clothes are currently being dried.
            Expected ready for delivery tomorrow.
          </div>
        </div>
      </div>
      <div style={T.card}>
        <div style={T.cardHeader}>
          <span style={T.cardTitle}>All Active Orders</span>
        </div>
        <OrdersTable
          orders={ORDERS.filter((o) => o.status === 'In Progress')}
        />
      </div>
    </>
  );
}

function OrderHistory() {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const filtered = ORDERS.filter(
    (o) =>
      (filter === 'All' || o.status === filter) &&
      (o.id.includes(search) ||
        o.service.toLowerCase().includes(search.toLowerCase()))
  );
  return (
    <div style={T.card}>
      <div style={T.cardHeader}>
        <span style={T.cardTitle}>Order History</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            style={{ ...T.formInput, width: 180, padding: '6px 10px' }}
            placeholder="Search orders…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            style={{ ...T.formInput, width: 140, padding: '6px 10px' }}
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            {['All', 'Delivered', 'In Progress', 'Cancelled'].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>
      <OrdersTable orders={filtered} />
      <div
        style={{
          padding: '14px 18px',
          borderTop: '1px solid #f3f4f6',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <span style={{ fontSize: 12, color: '#9ca3af' }}>
          Showing {filtered.length} of {ORDERS.length} orders
        </span>
        <div style={{ display: 'flex', gap: 6 }}>
          <button style={T.btnGhost}>‹ Prev</button>
          <button style={T.btnGhost}>Next ›</button>
        </div>
      </div>
    </div>
  );
}

function Profile() {
  const [form, setForm] = useState({
    name: 'Jane Doe',
    email: 'jane.doe@email.com',
    phone: '+254 712 345 678',
    address: '14 Ngong Road, Nairobi',
  });
  const handle = (f) => (e) => setForm({ ...form, [f]: e.target.value });
  return (
    <div style={T.card}>
      <div style={T.cardHeader}>
        <span style={T.cardTitle}>Profile & Settings</span>
      </div>
      <div style={T.cardBody}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            marginBottom: 20,
            paddingBottom: 20,
            borderBottom: '1px solid #f3f4f6',
          }}
        >
          <div
            style={{
              width: 60,
              height: 60,
              borderRadius: '50%',
              background: 'linear-gradient(135deg,#1d4ed8,#3b82f6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontWeight: 700,
              fontSize: 20,
            }}
          >
            JD
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#111827' }}>
              {form.name}
            </div>
            <div style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>
              {form.email}
            </div>
            <span
              style={{
                display: 'inline-block',
                marginTop: 6,
                padding: '3px 10px',
                borderRadius: 20,
                fontSize: 11,
                fontWeight: 600,
                background: '#dbeafe',
                color: '#1e40af',
              }}
            >
              Customer
            </span>
          </div>
          <button style={{ ...T.btnGhost, marginLeft: 'auto' }}>
            Edit Photo
          </button>
        </div>
        <div
          style={{
            fontSize: 13,
            fontWeight: 700,
            color: '#374151',
            marginBottom: 10,
          }}
        >
          Personal Information
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 12,
            marginBottom: 14,
          }}
        >
          {[
            ['Full Name', 'name', 'text'],
            ['Email', 'email', 'email'],
            ['Phone', 'phone', 'tel'],
            ['Default Address', 'address', 'text'],
          ].map(([l, f, t]) => (
            <div key={f}>
              <label style={T.formLabel}>{l}</label>
              <input
                type={t}
                style={T.formInput}
                value={form[f]}
                onChange={handle(f)}
              />
            </div>
          ))}
        </div>
        <div
          style={{
            fontSize: 13,
            fontWeight: 700,
            color: '#374151',
            marginBottom: 10,
          }}
        >
          Preferences
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 12,
            marginBottom: 14,
          }}
        >
          <div>
            <label style={T.formLabel}>Preferred Service</label>
            <select style={T.formInput}>
              <option>Wash &amp; Fold</option>
              <option>Dry Clean</option>
              <option>Express Wash</option>
            </select>
          </div>
          <div>
            <label style={T.formLabel}>Preferred Pickup Time</label>
            <select style={T.formInput}>
              <option>Morning (8am–12pm)</option>
              <option>Afternoon</option>
              <option>Evening</option>
            </select>
          </div>
        </div>
        <div
          style={{
            fontSize: 13,
            fontWeight: 700,
            color: '#374151',
            marginBottom: 10,
          }}
        >
          Change Password
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 12,
            marginBottom: 16,
          }}
        >
          <div>
            <label style={T.formLabel}>Current Password</label>
            <input type="password" style={T.formInput} placeholder="••••••••" />
          </div>
          <div>
            <label style={T.formLabel}>New Password</label>
            <input
              type="password"
              style={T.formInput}
              placeholder="Min. 8 characters"
            />
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button style={T.btnPrimary}>Save Changes</button>
          <button style={T.btnGhost}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

// ─── NAV CONFIG ────────────────────────────────────────────────────────────────
const NAV = [
  { id: 'overview', label: 'Overview', Icon: Home },
  { id: 'new-order', label: 'Place Order', Icon: PlusCircle },
  { id: 'track', label: 'Track Orders', Icon: Truck },
  { id: 'history', label: 'Order History', Icon: List },
  { id: 'profile', label: 'Profile & Settings', Icon: User },
];

const TITLES = {
  overview: 'Overview',
  'new-order': 'Place New Order',
  track: 'Track Orders',
  history: 'Order History',
  profile: 'Profile & Settings',
};

// ─── MAIN EXPORT ───────────────────────────────────────────────────────────────
export default function CustomerDashboard({ onLogout }) {
  const [active, setActive] = useState('overview');

  const renderSection = () => {
    switch (active) {
      case 'overview':
        return <Overview navigate={setActive} />;
      case 'new-order':
        return <NewOrder />;
      case 'track':
        return <TrackOrders />;
      case 'history':
        return <OrderHistory />;
      case 'profile':
        return <Profile />;
      default:
        return null;
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        height: '100vh',
        background: '#f3f4f6',
        fontFamily: "'DM Sans','Segoe UI',sans-serif",
      }}
    >
      {/* Sidebar */}
      <div
        style={{
          width: 220,
          background: T.sidebar,
          display: 'flex',
          flexDirection: 'column',
          flexShrink: 0,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '20px 18px',
            borderBottom: '1px solid rgba(255,255,255,0.12)',
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: 'rgba(255,255,255,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Waves size={18} color="white" />
          </div>
          <div>
            <div style={{ color: 'white', fontWeight: 700, fontSize: 15 }}>
              Amiq
            </div>
            <div
              style={{
                color: 'rgba(255,255,255,0.6)',
                fontSize: 10,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
              }}
            >
              Laundry
            </div>
          </div>
        </div>
        <div style={{ padding: '14px 10px', flex: 1, overflowY: 'auto' }}>
          {NAV.map(({ id, label, Icon }) => (
            <div
              key={id}
              onClick={() => setActive(id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '9px 12px',
                borderRadius: 10,
                cursor: 'pointer',
                marginBottom: 2,
                color: active === id ? 'white' : 'rgba(255,255,255,0.75)',
                background:
                  active === id ? 'rgba(255,255,255,0.2)' : 'transparent',
                fontSize: 13,
                fontWeight: 500,
              }}
            >
              <Icon size={15} />
              {label}
            </div>
          ))}
        </div>
        <div
          style={{
            padding: '14px 10px',
            borderTop: '1px solid rgba(255,255,255,0.12)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '8px 12px',
            }}
          >
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontWeight: 700,
                fontSize: 12,
              }}
            >
              JD
            </div>
            <div>
              <div style={{ color: 'white', fontSize: 13, fontWeight: 600 }}>
                Jane Doe
              </div>
              <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11 }}>
                Customer
              </div>
            </div>
          </div>
          <div
            onClick={onLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '8px 12px',
              cursor: 'pointer',
              color: 'rgba(255,255,255,0.6)',
              fontSize: 12,
              borderRadius: 8,
              marginTop: 4,
            }}
          >
            <LogOut size={14} /> Sign out
          </div>
        </div>
      </div>

      {/* Main */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            background: 'white',
            borderBottom: '1px solid #e5e7eb',
            padding: '0 24px',
            height: 56,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
          }}
        >
          <div style={{ fontSize: 16, fontWeight: 700, color: '#111827' }}>
            {TITLES[active]}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ fontSize: 12, color: '#9ca3af' }}>
              Mon, Mar 16 2026
            </div>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                background: '#f3f4f6',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                position: 'relative',
              }}
            >
              <Bell size={16} color="#6b7280" />
              <div
                style={{
                  position: 'absolute',
                  top: 7,
                  right: 7,
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: '#ef4444',
                  border: '2px solid white',
                }}
              />
            </div>
          </div>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>
          {renderSection()}
        </div>
      </div>
    </div>
  );
}
// ─── MAIN EXPORT ───────────────────────────────────────────────────────────────
