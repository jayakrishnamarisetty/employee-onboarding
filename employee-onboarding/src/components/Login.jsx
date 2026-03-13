import { useState } from "react";
import { loginUser, registerUser } from "../data/auth";
import { useAuth } from "../context/AuthContext";
import { COLORS } from "../data/constants";

const ROLES = ["employee", "hr", "admin"];

export default function Login() {
  const { login } = useAuth();
  const [mode,    setMode]    = useState("login"); // login | register
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");
  const [form,    setForm]    = useState({
    name: "", email: "", username: "", password: "",
    role: "employee", department: "", title: ""
  });

  function update(key, val) {
    setForm(p => ({ ...p, [key]: val }));
    setError("");
  }

  async function handleLogin() {
    if (!form.username || !form.password) {
      setError("Please enter username and password");
      return;
    }
    setLoading(true);
    const res = await loginUser(form.username, form.password);
    setLoading(false);
    if (res.success) {
      login(res.user);
    } else {
      setError(res.error || "Login failed");
    }
  }

  async function handleRegister() {
    if (!form.name || !form.username || !form.password || !form.email) {
      setError("Please fill all required fields");
      return;
    }
    setLoading(true);
    const res = await registerUser(form);
    setLoading(false);
    if (res.success) {
      // Auto login after register
      const loginRes = await loginUser(form.username, form.password);
      if (loginRes.success) login(loginRes.user);
      else setMode("login");
    } else {
      setError(res.error || "Registration failed");
    }
  }

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: `linear-gradient(135deg, ${COLORS.primary} 0%, #1a5276 50%, #0d2137 100%)`,
      fontFamily: "'Segoe UI', sans-serif"
    }}>
      {/* Background decoration */}
      <div style={{
        position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none"
      }}>
        {[...Array(6)].map((_, i) => (
          <div key={i} style={{
            position: "absolute",
            width: 200 + i * 80, height: 200 + i * 80,
            borderRadius: "50%",
            border: "1px solid #ffffff08",
            top: `${10 + i * 12}%`, left: `${-5 + i * 15}%`,
          }} />
        ))}
      </div>

      <div style={{
        background: "#fff", borderRadius: 24, padding: 40,
        width: "100%", maxWidth: 440, position: "relative",
        boxShadow: "0 30px 80px #00000044"
      }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{
            width: 56, height: 56, borderRadius: 16, margin: "0 auto 12px",
            background: "linear-gradient(135deg, #1e90ff, #00b894)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 26, boxShadow: "0 8px 24px #1e90ff44"
          }}>🚀</div>
          <h1 style={{ fontSize: 22, fontWeight: 900, color: COLORS.text, margin: 0 }}>OnboardPro</h1>
          <p style={{ color: COLORS.muted, fontSize: 13, marginTop: 4 }}>ServiceNow Powered Onboarding</p>
        </div>

        {/* Toggle */}
        <div style={{
          display: "flex", background: COLORS.surface, borderRadius: 12,
          padding: 4, marginBottom: 28
        }}>
          {["login", "register"].map(m => (
            <button key={m} onClick={() => { setMode(m); setError(""); }} style={{
              flex: 1, padding: "9px", borderRadius: 9, border: "none",
              background: mode === m ? "#fff" : "transparent",
              color: mode === m ? COLORS.text : COLORS.muted,
              fontWeight: mode === m ? 800 : 600, fontSize: 13, cursor: "pointer",
              boxShadow: mode === m ? "0 2px 8px #00000012" : "none",
              transition: "all 0.2s"
            }}>
              {m === "login" ? "Sign In" : "Sign Up"}
            </button>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div style={{
            background: "#fdecea", color: COLORS.danger, padding: "10px 14px",
            borderRadius: 10, fontSize: 13, fontWeight: 600, marginBottom: 16,
            border: `1px solid ${COLORS.danger}22`
          }}>⚠️ {error}</div>
        )}

        {/* Fields */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

          {mode === "register" && (
            <Field label="Full Name *" value={form.name}
              onChange={v => update("name", v)} placeholder="John Smith" />
          )}

          <Field label="Username *" value={form.username}
            onChange={v => update("username", v)} placeholder="john.smith" />

          {mode === "register" && (
            <Field label="Email *" value={form.email} type="email"
              onChange={v => update("email", v)} placeholder="john@company.com" />
          )}

          <Field label="Password *" value={form.password} type="password"
            onChange={v => update("password", v)} placeholder="••••••••" />

          {mode === "register" && (
            <>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: COLORS.muted, display: "block", marginBottom: 4 }}>
                  Role *
                </label>
                <select value={form.role} onChange={e => update("role", e.target.value)}
                  style={{
                    width: "100%", padding: "10px 14px", borderRadius: 10,
                    border: `1px solid ${COLORS.border}`, fontSize: 13,
                    outline: "none", fontFamily: "inherit", background: "#fff"
                  }}>
                  <option value="employee">Employee</option>
                  <option value="hr">HR Staff</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <Field label="Job Title" value={form.title}
                onChange={v => update("title", v)} placeholder="Software Engineer" />
              <Field label="Department" value={form.department}
                onChange={v => update("department", v)} placeholder="Engineering" />
            </>
          )}
        </div>

        {/* Submit */}
        <button
          onClick={mode === "login" ? handleLogin : handleRegister}
          disabled={loading}
          style={{
            width: "100%", marginTop: 24, padding: "13px",
            borderRadius: 12, border: "none",
            background: loading ? COLORS.border : `linear-gradient(135deg, ${COLORS.accent}, #00b4db)`,
            color: "#fff", fontWeight: 800, fontSize: 14,
            cursor: loading ? "not-allowed" : "pointer",
            boxShadow: loading ? "none" : `0 4px 16px ${COLORS.accent}44`,
            transition: "all 0.2s"
          }}>
          {loading
            ? "⏳ Connecting to ServiceNow..."
            : mode === "login" ? "Sign In →" : "Create Account →"}
        </button>

        {/* Hint */}
        <p style={{ textAlign: "center", color: COLORS.muted, fontSize: 12, marginTop: 16, marginBottom: 0 }}>
          {mode === "login"
            ? "Use your ServiceNow credentials to sign in"
            : "Account will be created directly in ServiceNow"}
        </p>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, type = "text" }) {
  return (
    <div>
      <label style={{ fontSize: 12, fontWeight: 700, color: COLORS.muted, display: "block", marginBottom: 4 }}>
        {label}
      </label>
      <input
        type={type} value={value} placeholder={placeholder}
        onChange={e => onChange(e.target.value)}
        style={{
          width: "100%", padding: "10px 14px", borderRadius: 10,
          border: `1px solid ${COLORS.border}`, fontSize: 13,
          outline: "none", fontFamily: "inherit", boxSizing: "border-box",
          transition: "border-color 0.2s"
        }}
        onFocus={e => e.target.style.borderColor = "#1e90ff"}
        onBlur={e => e.target.style.borderColor = "#dde3f0"}
      />
    </div>
  );
}