import { useState } from "react";
import {
  Eye, EyeOff, Mail, Lock, User, ChevronDown,
  Waves, Shirt, Wind, Star, ArrowRight, AlertCircle, Check
} from "lucide-react";
import CustomerDashboard from "./CustomerDashboard";
import AdminDashboard    from "./AdminDashboard";
import { apiLogin, apiSignup, apiLogout, getStoredUser } from "./api";

const S = {
  page: { fontFamily: "'DM Sans', 'Segoe UI', sans-serif", minHeight: "100vh", display: "flex", background: "#f9fafb" },
  sidePanel: { width: "42%", flexDirection: "column", justifyContent: "space-between", position: "relative", overflow: "hidden", background: "linear-gradient(145deg, #1d4ed8 0%, #3b82f6 55%, #60a5fa 100%)" },
  formArea: { flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", padding: "2.5rem 1.5rem", overflowY: "auto" },
  formCard: { width: "100%", maxWidth: 440 },
  h1: { fontSize: 28, fontWeight: 700, color: "#111827", marginBottom: 4 },
  subtitle: { color: "#6b7280", fontSize: 14, marginBottom: 28 },
  label: { display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 },
  inputWrap: (error, focused) => ({ display: "flex", alignItems: "center", gap: 12, background: "white", borderRadius: 12, padding: "12px 16px", border: `2px solid ${error ? "#f87171" : focused ? "#3b82f6" : "#e5e7eb"}`, transition: "border-color 0.2s" }),
  input: { flex: 1, fontSize: 14, color: "#111827", outline: "none", border: "none", background: "transparent" },
  iconBtn: { background: "none", border: "none", cursor: "pointer", color: "#9ca3af", display: "flex" },
  errorMsg: { display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: "#ef4444", marginTop: 4 },
  submitBtn: (loading) => ({ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "14px 0", borderRadius: 12, fontWeight: 600, color: "white", fontSize: 14, border: "none", cursor: loading ? "not-allowed" : "pointer", background: loading ? "#93c5fd" : "linear-gradient(135deg,#1d4ed8,#3b82f6)", marginTop: 8, opacity: loading ? 0.8 : 1 }),
  textBtn: { background: "none", border: "none", cursor: "pointer", color: "#3b82f6", fontWeight: 600, fontSize: 14 },
  ghostBtn: { background: "none", border: "none", cursor: "pointer", color: "#3b82f6", fontSize: 13, fontWeight: 500 },
  serverError: { display: "flex", alignItems: "center", gap: 8, background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10, padding: "12px 14px", fontSize: 13, color: "#dc2626", marginBottom: 16 },
};

const Spinner = () => (
  <svg style={{ animation: "spin 1s linear infinite", width: 16, height: 16 }} viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="3" strokeDasharray="60" strokeDashoffset="20" />
  </svg>
);

const ResponsiveStyles = () => (
  <style>{`
    @keyframes spin { to { transform: rotate(360deg); } }
    .amiq-side { display: none !important; }
    .amiq-mobile-logo { display: flex !important; }
    @media (min-width: 1024px) {
      .amiq-side { display: flex !important; }
      .amiq-mobile-logo { display: none !important; }
    }
  `}</style>
);

function AuthLayout({ children }) {
  return (
    <div style={S.page}>
      <ResponsiveStyles />
      <div className="amiq-side" style={S.sidePanel}>
        {[{ w: 320, h: 320, top: -80, left: -80, op: 0.1 }, { w: 200, h: 200, top: "30%", right: -60, op: 0.08 }, { w: 160, h: 160, bottom: "10%", left: "10%", op: 0.12 }, { w: 100, h: 100, top: "15%", left: "55%", op: 0.07 }].map((b, i) => (
          <div key={i} style={{ position: "absolute", borderRadius: "50%", background: "white", width: b.w, height: b.h, top: b.top, left: b.left, right: b.right, bottom: b.bottom, opacity: b.op }} />
        ))}
        <svg style={{ position: "absolute", bottom: 0, left: 0, width: "100%", opacity: 0.1 }} viewBox="0 0 400 120" fill="none">
          <path d="M0 60 Q100 20 200 60 T400 60 V120 H0Z" fill="white" />
          <path d="M0 80 Q100 40 200 80 T400 80 V120 H0Z" fill="white" opacity="0.5" />
        </svg>
        <div style={{ position: "relative", zIndex: 10, padding: "2.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 48, height: 48, borderRadius: 16, background: "rgba(255,255,255,0.2)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 24px rgba(0,0,0,0.2)" }}>
              <Waves size={26} color="white" />
            </div>
            <div>
              <p style={{ color: "rgba(255,255,255,0.7)", fontSize: 11, letterSpacing: "0.15em", textTransform: "uppercase", fontWeight: 600, margin: 0 }}>Amiq</p>
              <p style={{ color: "white", fontSize: 20, fontWeight: 700, lineHeight: 1, margin: 0 }}>Laundry</p>
            </div>
          </div>
        </div>
        <div style={{ position: "relative", zIndex: 10, display: "flex", flexDirection: "column", alignItems: "center", padding: "0 2.5rem 2rem" }}>
          <div style={{ position: "relative", marginBottom: 32 }}>
            <div style={{ width: 144, height: 144, borderRadius: "50%", background: "rgba(255,255,255,0.1)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 16px 48px rgba(0,0,0,0.2)" }}>
              <Shirt size={72} color="white" />
            </div>
            <div style={{ position: "absolute", top: -12, right: -12, width: 48, height: 48, borderRadius: 12, background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", transform: "rotate(12deg)" }}>
              <Wind size={22} color="white" />
            </div>
            <div style={{ position: "absolute", bottom: -8, left: -12, width: 40, height: 40, borderRadius: 10, background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", transform: "rotate(-6deg)" }}>
              <Star size={18} color="#fef08a" />
            </div>
          </div>
          <h2 style={{ color: "white", fontSize: 24, fontWeight: 700, textAlign: "center", lineHeight: 1.4, marginBottom: 12 }}>Fresh Clothes,<br />Happy Life</h2>
          <p style={{ color: "rgba(255,255,255,0.7)", fontSize: 14, textAlign: "center", lineHeight: 1.7, maxWidth: 280, margin: 0 }}>
            Seamlessly manage your laundry orders, track deliveries, and keep customers smiling — all in one place.
          </p>
          <div style={{ display: "flex", gap: 32, marginTop: 32 }}>
            {[["500+", "Customers"], ["98%", "Satisfaction"], ["24h", "Turnaround"]].map(([val, label]) => (
              <div key={label} style={{ textAlign: "center" }}>
                <p style={{ color: "white", fontSize: 18, fontWeight: 700, margin: 0 }}>{val}</p>
                <p style={{ color: "rgba(255,255,255,0.6)", fontSize: 12, margin: 0 }}>{label}</p>
              </div>
            ))}
          </div>
        </div>
        <div style={{ position: "relative", zIndex: 10, padding: "2.5rem" }}>
          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 12, margin: 0 }}>© 2025 Amiq Laundry. All rights reserved.</p>
        </div>
      </div>

      <div style={S.formArea}>
        <div className="amiq-mobile-logo" style={{ alignItems: "center", gap: 12, marginBottom: 32 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: "linear-gradient(135deg,#1d4ed8,#3b82f6)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Waves size={20} color="white" />
          </div>
          <p style={{ color: "#111827", fontSize: 20, fontWeight: 700, margin: 0 }}>Amiq Laundry</p>
        </div>
        <div style={S.formCard}>{children}</div>
      </div>
    </div>
  );
}

function InputField({ icon: Icon, label, type = "text", value, onChange, error, placeholder, rightEl }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={S.label}>{label}</label>
      <div style={S.inputWrap(error, focused)}>
        <Icon size={18} color={error ? "#f87171" : focused ? "#3b82f6" : "#9ca3af"} />
        <input type={type} value={value} onChange={onChange} placeholder={placeholder} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} style={S.input} />
        {rightEl}
      </div>
      {error && <p style={S.errorMsg}><AlertCircle size={12} /> {error}</p>}
    </div>
  );
}

// ─── LOGIN ─────────────────────────────────────────────────────────────────────
function LoginForm({ onSwitch, onLogin }) {
  const [form, setForm]           = useState({ email: "", password: "" });
  const [errors, setErrors]       = useState({});
  const [serverErr, setServerErr] = useState("");
  const [showPw, setShowPw]       = useState(false);
  const [loading, setLoading]     = useState(false);
  const [showForgot, setShowForgot]     = useState(false);
const [forgotEmail, setForgotEmail]   = useState("");
const [forgotMsg, setForgotMsg]       = useState("");
const [forgotLoading, setForgotLoading] = useState(false);

const sendReset = async () => {
  if (!forgotEmail) return;
  setForgotLoading(true);
  try {
    const res = await fetch("http://localhost:5050/api/reset/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: forgotEmail }),
    });
    const data = await res.json();
    setForgotMsg(data.message);
  } catch(err) {
    setForgotMsg("Failed to send. Please try again.");
  } finally {
    setForgotLoading(false);
  }
};
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const validate = () => {
    const e = {};
    if (!form.email) e.email = "Email is required.";
    else if (!EMAIL_RE.test(form.email)) e.email = "Enter a valid email address.";
    if (!form.password) e.password = "Password is required.";
    else if (form.password.length < 6) e.password = "At least 6 characters.";
    return e;
  };

  const handle = (field) => (ev) => {
    setForm({ ...form, [field]: ev.target.value });
    setServerErr("");
  };

  const submit = async () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setLoading(true);
    setServerErr("");
    try {
      const { user } = await apiLogin({ email: form.email, password: form.password });
      onLogin(user);
    } catch (err) {
      setServerErr(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <h1 style={S.h1}>Welcome back 👋</h1>
      <p style={S.subtitle}>Sign in to your Amiq Laundry account.</p>
      {serverErr && (
        <div style={S.serverError}><AlertCircle size={15} /> {serverErr}</div>
      )}
      <InputField icon={Mail} label="Email Address" type="email" value={form.email} onChange={handle("email")} error={errors.email} placeholder="you@example.com" />
      <InputField icon={Lock} label="Password" type={showPw ? "text" : "password"} value={form.password} onChange={handle("password")} error={errors.password} placeholder="••••••••"
        rightEl={<button style={S.iconBtn} type="button" onClick={() => setShowPw(!showPw)}>{showPw ? <EyeOff size={16} /> : <Eye size={16} />}</button>} />
     <div style={{ display:"flex", justifyContent:"flex-end", marginBottom:24 }}>
  <button style={S.ghostBtn} type="button" onClick={() => setShowForgot(true)}>Forgot password?</button>
</div>

{showForgot && (
  <div style={{ position:"fixed", top:0, left:0, right:0, bottom:0, background:"rgba(0,0,0,0.5)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:100 }}>
    <div style={{ background:"white", borderRadius:16, padding:32, width:"100%", maxWidth:400, margin:"0 16px" }}>
      <h3 style={{ fontSize:18, fontWeight:700, color:"#111827", marginBottom:8 }}>Reset Password</h3>
      <p style={{ fontSize:13, color:"#6b7280", marginBottom:20 }}>Enter your email and we'll send you a reset link.</p>
      {forgotMsg ? (
        <div style={{ background:"#d1fae5", color:"#065f46", padding:"12px 16px", borderRadius:10, fontSize:13, marginBottom:16 }}>{forgotMsg}</div>
      ) : (
        <>
          <input
            style={{ border:"1.5px solid #e5e7eb", borderRadius:10, padding:"11px 14px", width:"100%", marginBottom:14, boxSizing:"border-box", fontSize:14, color:"#111827", outline:"none" }}
            placeholder="you@example.com"
            value={forgotEmail}
            onChange={e => setForgotEmail(e.target.value)}
          />
          <button onClick={sendReset} disabled={forgotLoading} style={S.submitBtn(forgotLoading)}>
            {forgotLoading ? <Spinner /> : "Send Reset Link"}
          </button>
        </>
      )}
      <button onClick={() => { setShowForgot(false); setForgotMsg(""); setForgotEmail(""); }}
        style={{ width:"100%", marginTop:12, padding:"11px 0", borderRadius:10, border:"1.5px solid #e5e7eb", background:"none", cursor:"pointer", fontSize:14, color:"#374151", fontWeight:600 }}>
        Cancel
      </button>
    </div>
  </div>
)}
      <button onClick={submit} disabled={loading} style={S.submitBtn(loading)}>
        {loading ? <Spinner /> : <><span>Sign In</span><ArrowRight size={16} /></>}
      </button>
      <p style={{ textAlign: "center", fontSize: 14, color: "#6b7280", marginTop: 24 }}>
        Don't have an account?{" "}
        <button onClick={onSwitch} style={S.textBtn}>Create one</button>
      </p>
    </AuthLayout>
  );
}

// ─── SIGNUP ────────────────────────────────────────────────────────────────────
function SignupForm({ onSwitch, onLogin }) {
  const [form, setForm]             = useState({ name: "", email: "", password: "", confirm: "", role: "customer" });
  const [errors, setErrors]         = useState({});
  const [serverErr, setServerErr]   = useState("");
  const [showPw, setShowPw]         = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading]       = useState(false);
  const [roleOpen, setRoleOpen]     = useState(false);
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Full name is required.";
    if (!form.email) e.email = "Email is required.";
    else if (!EMAIL_RE.test(form.email)) e.email = "Enter a valid email address.";
    if (!form.password) e.password = "Password is required.";
    else if (form.password.length < 8) e.password = "At least 8 characters required.";
    if (!form.confirm) e.confirm = "Please confirm your password.";
    else if (form.confirm !== form.password) e.confirm = "Passwords do not match.";
    return e;
  };

  const handle = (field) => (ev) => {
    setForm({ ...form, [field]: ev.target.value });
    setServerErr("");
  };

  const submit = async () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setLoading(true);
    setServerErr("");
    try {
      const { user } = await apiSignup({
        full_name: form.name,
        email:     form.email,
        password:  form.password,
        role:      form.role,
      });
      onLogin(user);
    } catch (err) {
      setServerErr(err.message);
    } finally {
      setLoading(false);
    }
  };

  const pwStrength = (() => {
    const p = form.password; if (!p) return 0; let s = 0;
    if (p.length >= 8) s++; if (/[A-Z]/.test(p)) s++; if (/[0-9]/.test(p)) s++; if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  })();
  const strengthLabel = ["", "Weak", "Fair", "Good", "Strong"];
  const strengthColor = ["", "#ef4444", "#f97316", "#eab308", "#22c55e"];
  const roles = [
    { value: "customer", label: "Customer", desc: "Place & track laundry orders" },
    { value: "admin",    label: "Admin",    desc: "Manage all orders & users"    },
  ];

  return (
    <AuthLayout>
      <h1 style={S.h1}>Create account ✨</h1>
      <p style={S.subtitle}>Join Amiq Laundry and simplify your laundry today.</p>
      {serverErr && (
        <div style={S.serverError}><AlertCircle size={15} /> {serverErr}</div>
      )}
      <div style={{ marginBottom: 16, position: "relative" }}>
        <label style={S.label}>Account Type</label>
        <button type="button" onClick={() => setRoleOpen(!roleOpen)} style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", background: "white", border: `2px solid ${roleOpen ? "#3b82f6" : "#e5e7eb"}`, borderRadius: 12, padding: "12px 16px", cursor: "pointer" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <User size={18} color="#9ca3af" />
            <div style={{ textAlign: "left" }}>
              <p style={{ fontSize: 14, fontWeight: 600, color: "#111827", textTransform: "capitalize", margin: 0 }}>{form.role}</p>
              <p style={{ fontSize: 12, color: "#9ca3af", margin: 0 }}>{roles.find(r => r.value === form.role)?.desc}</p>
            </div>
          </div>
          <ChevronDown size={16} color="#9ca3af" style={{ transform: roleOpen ? "rotate(180deg)" : "rotate(0)", transition: "transform 0.2s" }} />
        </button>
        {roleOpen && (
          <div style={{ position: "absolute", zIndex: 20, marginTop: 4, width: "100%", background: "white", border: "1px solid #f3f4f6", borderRadius: 12, boxShadow: "0 10px 40px rgba(0,0,0,0.12)", overflow: "hidden" }}>
            {roles.map(r => (
              <button key={r.value} type="button" onClick={() => { setForm({ ...form, role: r.value }); setRoleOpen(false); }}
                style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", cursor: "pointer", border: "none", background: form.role === r.value ? "#eff6ff" : "white" }}>
                <div style={{ textAlign: "left" }}>
                  <p style={{ fontSize: 14, fontWeight: 600, color: "#111827", margin: 0, textTransform: "capitalize" }}>{r.label}</p>
                  <p style={{ fontSize: 12, color: "#9ca3af", margin: 0 }}>{r.desc}</p>
                </div>
                {form.role === r.value && <Check size={16} color="#3b82f6" />}
              </button>
            ))}
          </div>
        )}
      </div>
      <InputField icon={User} label="Full Name" value={form.name} onChange={handle("name")} error={errors.name} placeholder="John Doe" />
      <InputField icon={Mail} label="Email Address" type="email" value={form.email} onChange={handle("email")} error={errors.email} placeholder="you@example.com" />
      <InputField icon={Lock} label="Password" type={showPw ? "text" : "password"} value={form.password} onChange={handle("password")} error={errors.password} placeholder="Min. 8 characters"
        rightEl={<button style={S.iconBtn} type="button" onClick={() => setShowPw(!showPw)}>{showPw ? <EyeOff size={16} /> : <Eye size={16} />}</button>} />
      {form.password.length > 0 && (
        <div style={{ marginTop: -8, marginBottom: 16 }}>
          <div style={{ display: "flex", gap: 4, marginBottom: 4 }}>
            {[1,2,3,4].map(i => <div key={i} style={{ height: 4, flex: 1, borderRadius: 4, background: i <= pwStrength ? strengthColor[pwStrength] : "#e5e7eb", transition: "background 0.3s" }} />)}
          </div>
          <p style={{ fontSize: 12, fontWeight: 500, color: strengthColor[pwStrength], margin: 0 }}>{strengthLabel[pwStrength]}</p>
        </div>
      )}
      <InputField icon={Lock} label="Confirm Password" type={showConfirm ? "text" : "password"} value={form.confirm} onChange={handle("confirm")} error={errors.confirm} placeholder="Re-enter password"
        rightEl={<button style={S.iconBtn} type="button" onClick={() => setShowConfirm(!showConfirm)}>{showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}</button>} />
      <button onClick={submit} disabled={loading} style={S.submitBtn(loading)}>
        {loading ? <Spinner /> : <><span>Create Account</span><ArrowRight size={16} /></>}
      </button>
      <p style={{ textAlign: "center", fontSize: 14, color: "#6b7280", marginTop: 20 }}>
        Already have an account?{" "}
        <button onClick={onSwitch} style={S.textBtn}>Sign in</button>
      </p>
    </AuthLayout>
  );
}

// ─── ROOT APP ──────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(() => getStoredUser());
  const [mode, setMode] = useState("login");

  const handleLogin  = (userData) => setUser(userData);
  const handleLogout = () => { apiLogout(); setUser(null); setMode("login"); };

  if (user?.role === "admin")    return <AdminDashboard    user={user} onLogout={handleLogout} />;
  if (user?.role === "customer") return <CustomerDashboard user={user} onLogout={handleLogout} />;

  return mode === "login"
    ? <LoginForm  onSwitch={() => setMode("signup")} onLogin={handleLogin} />
    : <SignupForm onSwitch={() => setMode("login")}  onLogin={handleLogin} />;
}