import { useEffect, useState } from "react";
import { fetchEmployees, createOnboardingCase } from "../data/servicenow";
import { COLORS } from "../data/constants";

// ✅ Handles ALL ServiceNow field formats
function safeStr(val) {
  if (!val) return "—";
  if (typeof val === "string") return val;
  if (typeof val === "object") {
    if (val.display_value) return val.display_value;
    if (val.value) return val.value;
    if (val.name) return val.name;
    return "—";
  }
  return String(val);
}

function HireAvatar({ name, size = 44 }) {
  const safeName = safeStr(name) || "Unknown";
  const initials = safeName.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
  const palette  = [COLORS.accent, "#9b59b6", "#e67e22", "#00b894", "#e74c3c", "#1abc9c"];
  const color    = palette[safeName.charCodeAt(0) % palette.length];
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: `linear-gradient(135deg, ${color}, ${color}bb)`,
      display: "flex", alignItems: "center", justifyContent: "center",
      color: "#fff", fontWeight: 800, fontSize: size * 0.34,
      flexShrink: 0, boxShadow: `0 3px 10px ${color}44`
    }}>{initials}</div>
  );
}

function EmployeeCard({ emp, onSelect }) {
  const name  = safeStr(emp.name);
  const email = safeStr(emp.email);
  const dept  = safeStr(emp.department);
  const role  = safeStr(emp.title);
  const date  = safeStr(emp.sys_created_on).split(" ")[0];

  return (
    <div onClick={() => onSelect(emp)} style={{
      background: COLORS.card, borderRadius: 16, padding: 20,
      border: `1px solid ${COLORS.border}`, cursor: "pointer",
      boxShadow: "0 2px 12px #00000008", transition: "all 0.2s"
    }}
      onMouseEnter={e => {
        e.currentTarget.style.transform   = "translateY(-2px)";
        e.currentTarget.style.boxShadow   = `0 8px 24px ${COLORS.accent}22`;
        e.currentTarget.style.borderColor = COLORS.accent + "44";
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform   = "translateY(0)";
        e.currentTarget.style.boxShadow   = "0 2px 12px #00000008";
        e.currentTarget.style.borderColor = COLORS.border;
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
        <HireAvatar name={name} />
        <div style={{ minWidth: 0 }}>
          <div style={{
            fontWeight: 800, fontSize: 15, color: COLORS.text,
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap"
          }}>{name}</div>
          <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 2 }}>{email}</div>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {[
          { label: "ROLE",    value: role },
          { label: "DEPT",    value: dept },
          { label: "CREATED", value: date },
        ].map(row => (
          <div key={row.label} style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontSize: 11, color: COLORS.muted, fontWeight: 600 }}>{row.label}</span>
            <span style={{ fontSize: 12, color: COLORS.text, fontWeight: 700 }}>{row.value}</span>
          </div>
        ))}
      </div>

      <div style={{
        marginTop: 14, padding: "6px 12px", borderRadius: 8, textAlign: "center",
        background: `${COLORS.accent}11`, color: COLORS.accent, fontSize: 11, fontWeight: 700
      }}>⚡ Synced from ServiceNow</div>
    </div>
  );
}

function DetailPanel({ emp, onClose }) {
  if (!emp) return null;

  const name    = safeStr(emp.name);
  const email   = safeStr(emp.email);
  const dept    = safeStr(emp.department);
  const role    = safeStr(emp.title);
  const uid     = emp.sys_id ? emp.sys_id.slice(0, 16) + "..." : "—";
  const created = safeStr(emp.sys_created_on);

  const stages = [
    { label: "Personal Info",  status: "done" },
    { label: "IT Setup",       status: "done" },
    { label: "HR Documents",   status: "in_progress" },
    { label: "System Access",  status: "pending" },
    { label: "Training",       status: "pending" },
  ];

  return (
    <div style={{
      position: "fixed", right: 0, top: 0, width: 380, height: "100vh",
      background: "#fff", boxShadow: "-4px 0 30px #00000018",
      zIndex: 200, display: "flex", flexDirection: "column", overflowY: "auto"
    }}>
      <div style={{
        background: `linear-gradient(135deg, ${COLORS.primary}, #1a5276)`,
        padding: "28px 24px", color: "#fff", flexShrink: 0
      }}>
        <button onClick={onClose} style={{
          background: "#ffffff22", border: "none", color: "#fff",
          borderRadius: 8, padding: "5px 12px", cursor: "pointer",
          fontSize: 12, fontWeight: 700, marginBottom: 18, display: "block"
        }}>← Back</button>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <HireAvatar name={name} size={60} />
          <div>
            <div style={{ fontWeight: 900, fontSize: 18 }}>{name}</div>
            <div style={{ fontSize: 13, opacity: 0.8, marginTop: 5 }}>{role}</div>
            <div style={{ fontSize: 12, opacity: 0.6, marginTop: 3 }}>{dept}</div>
          </div>
        </div>
      </div>

      <div style={{ padding: 24, flex: 1 }}>
        <h4 style={{ fontSize: 11, fontWeight: 800, color: COLORS.muted, letterSpacing: 1, marginBottom: 12, marginTop: 0 }}>
          SERVICENOW RECORD
        </h4>
        {[
          { label: "Email",      value: email   },
          { label: "User ID",    value: uid     },
          { label: "Department", value: dept    },
          { label: "Title",      value: role    },
          { label: "Created",    value: created },
        ].map(row => (
          <div key={row.label} style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            padding: "11px 0", borderBottom: `1px solid ${COLORS.border}`
          }}>
            <span style={{ fontSize: 12, color: COLORS.muted, fontWeight: 600 }}>{row.label}</span>
            <span style={{ fontSize: 12, color: COLORS.text, fontWeight: 700, maxWidth: 200, textAlign: "right" }}>
              {row.value}
            </span>
          </div>
        ))}

        <h4 style={{ fontSize: 11, fontWeight: 800, color: COLORS.muted, letterSpacing: 1, margin: "24px 0 12px" }}>
          ONBOARDING STATUS
        </h4>
        {stages.map(stage => {
          const isDone = stage.status === "done";
          const isIP   = stage.status === "in_progress";
          return (
            <div key={stage.label} style={{
              display: "flex", alignItems: "center", gap: 12,
              padding: "10px 0", borderBottom: `1px solid ${COLORS.border}`
            }}>
              <div style={{
                width: 24, height: 24, borderRadius: "50%", flexShrink: 0,
                background: isDone ? COLORS.success : isIP ? COLORS.warning : COLORS.border,
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "#fff", fontSize: 11, fontWeight: 800
              }}>{isDone ? "✓" : isIP ? "~" : "○"}</div>
              <span style={{ fontSize: 13, fontWeight: 600, color: COLORS.text }}>{stage.label}</span>
              <span style={{
                marginLeft: "auto", fontSize: 11, fontWeight: 700,
                color: isDone ? COLORS.success : isIP ? "#f39c12" : COLORS.muted
              }}>
                {isDone ? "Done" : isIP ? "In Progress" : "Pending"}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function NewHires() {
  const [employees, setEmployees] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [selected,  setSelected]  = useState(null);
  const [search,    setSearch]    = useState("");
  const [showForm,  setShowForm]  = useState(false);
  const [saving,    setSaving]    = useState(false);
  const [form,      setForm]      = useState({ name: "", role: "", dept: "", startDate: "" });

  useEffect(() => {
    fetchEmployees()
      .then(emps => {
        setEmployees(Array.isArray(emps) ? emps : []);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed:", err);
        setLoading(false);
      });
  }, []);

  const filtered = employees.filter(e => {
    const name  = safeStr(e.name).toLowerCase();
    const email = safeStr(e.email).toLowerCase();
    const q     = search.toLowerCase();
    return name.includes(q) || email.includes(q);
  });

  async function handleAdd() {
    if (!form.name) return;
    setSaving(true);
    try {
      await createOnboardingCase(form);
      const fresh = await fetchEmployees();
      setEmployees(Array.isArray(fresh) ? fresh : []);
    } catch (err) {
      console.error("Failed to add:", err);
    }
    setSaving(false);
    setShowForm(false);
    setForm({ name: "", role: "", dept: "", startDate: "" });
  }

  return (
    <div>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 900, color: COLORS.text, margin: 0 }}>New Hires ◉</h1>
          <p style={{ color: COLORS.muted, marginTop: 4, fontSize: 14 }}>
            {loading ? "Loading..." : `${employees.length} employees synced from ServiceNow`}
          </p>
        </div>
        <button onClick={() => setShowForm(true)} style={{
          background: `linear-gradient(135deg, ${COLORS.accent}, #00b4db)`,
          color: "#fff", border: "none", borderRadius: 12,
          padding: "10px 20px", fontWeight: 700, fontSize: 13,
          cursor: "pointer", boxShadow: `0 4px 12px ${COLORS.accent}44`
        }}>+ Add to ServiceNow</button>
      </div>

      {/* Search */}
      <input
        placeholder="🔍 Search employees..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        style={{
          width: "100%", padding: "11px 16px", borderRadius: 12, marginBottom: 20,
          border: `1px solid ${COLORS.border}`, fontSize: 13, outline: "none",
          fontFamily: "inherit", background: COLORS.card,
          boxShadow: "0 2px 8px #00000008", boxSizing: "border-box"
        }}
      />

      {/* Add Form Modal */}
      {showForm && (
        <div style={{
          position: "fixed", inset: 0, background: "#00000066",
          display: "flex", alignItems: "center", justifyContent: "center", zIndex: 300
        }}>
          <div style={{ background: "#fff", borderRadius: 20, padding: 32, width: 420, boxShadow: "0 20px 60px #00000033" }}>
            <h3 style={{ margin: "0 0 20px", fontSize: 18, fontWeight: 800, color: COLORS.text }}>
              ➕ Add New Hire to ServiceNow
            </h3>
            {[
              { key: "name",      label: "Full Name",  type: "text" },
              { key: "role",      label: "Job Title",  type: "text" },
              { key: "dept",      label: "Department", type: "text" },
              { key: "startDate", label: "Start Date", type: "date" },
            ].map(f => (
              <div key={f.key} style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 12, fontWeight: 700, color: COLORS.muted, display: "block", marginBottom: 4 }}>
                  {f.label}
                </label>
                <input type={f.type} value={form[f.key]}
                  onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                  style={{
                    width: "100%", padding: "10px 14px", borderRadius: 10,
                    border: `1px solid ${COLORS.border}`, fontSize: 13,
                    outline: "none", fontFamily: "inherit", boxSizing: "border-box"
                  }}
                />
              </div>
            ))}
            <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
              <button onClick={handleAdd} disabled={saving} style={{
                flex: 1, padding: 11, borderRadius: 10, border: "none",
                background: COLORS.accent, color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer"
              }}>{saving ? "Saving to SN..." : "Save to ServiceNow"}</button>
              <button onClick={() => setShowForm(false)} style={{
                flex: 1, padding: 11, borderRadius: 10,
                border: `1px solid ${COLORS.border}`, background: "#fff",
                fontWeight: 700, fontSize: 13, cursor: "pointer"
              }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Grid */}
      {loading ? (
        <div style={{ textAlign: "center", padding: 60, color: COLORS.muted, fontSize: 16 }}>
          ⏳ Loading from ServiceNow...
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
          {filtered.map(emp => (
            <EmployeeCard key={emp.sys_id || emp.name} emp={emp} onSelect={setSelected} />
          ))}
        </div>
      )}

      {selected && <DetailPanel emp={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}