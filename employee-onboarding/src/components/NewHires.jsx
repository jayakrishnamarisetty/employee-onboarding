import { useEffect, useState } from "react";
import { fetchEmployees, createOnboardingCase } from "../data/servicenow";
import { COLORS } from "../data/constants";

function Avatar({ name, size = 44 }) {
  const initials = name?.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() || "?";
  const palette  = [COLORS.accent, "#9b59b6", "#e67e22", "#00b894", "#e74c3c", "#1abc9c"];
  const color    = palette[name?.charCodeAt(0) % palette.length] || COLORS.accent;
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
  const dept = emp.department?.display_value || emp.department || "—";
  const role = emp.title?.display_value       || emp.title       || "User";
  const date = emp.sys_created_on?.split(" ")[0] || "—";

  return (
    <div onClick={() => onSelect(emp)}
      style={{
        background: COLORS.card, borderRadius: 16, padding: 20,
        border: `1px solid ${COLORS.border}`, cursor: "pointer",
        boxShadow: "0 2px 12px #00000008", transition: "all 0.2s"
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = "translateY(-2px)";
        e.currentTarget.style.boxShadow = `0 8px 24px ${COLORS.accent}22`;
        e.currentTarget.style.borderColor = COLORS.accent + "44";
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "0 2px 12px #00000008";
        e.currentTarget.style.borderColor = COLORS.border;
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
        <Avatar name={emp.name} />
        <div>
          <div style={{ fontWeight: 800, fontSize: 15, color: COLORS.text }}>{emp.name}</div>
          <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 2 }}>{emp.email || "No email"}</div>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span style={{ fontSize: 11, color: COLORS.muted, fontWeight: 600 }}>ROLE</span>
          <span style={{ fontSize: 12, color: COLORS.text, fontWeight: 700 }}>{role}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span style={{ fontSize: 11, color: COLORS.muted, fontWeight: 600 }}>DEPT</span>
          <span style={{ fontSize: 12, color: COLORS.text, fontWeight: 700 }}>{dept}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span style={{ fontSize: 11, color: COLORS.muted, fontWeight: 600 }}>CREATED</span>
          <span style={{ fontSize: 12, color: COLORS.text, fontWeight: 700 }}>{date}</span>
        </div>
      </div>
      <div style={{
        marginTop: 14, padding: "6px 12px", borderRadius: 8, textAlign: "center",
        background: `${COLORS.accent}11`, color: COLORS.accent,
        fontSize: 11, fontWeight: 700
      }}>
        ⚡ Synced from ServiceNow
      </div>
    </div>
  );
}

function DetailPanel({ emp, onClose }) {
  if (!emp) return null;
  const dept = emp.department?.display_value || emp.department || "—";
  const role = emp.title?.display_value       || emp.title       || "User";

  return (
    <div style={{
      position: "fixed", right: 0, top: 0, width: 380, height: "100vh",
      background: "#fff", boxShadow: "-4px 0 30px #00000018",
      zIndex: 200, display: "flex", flexDirection: "column", overflowY: "auto"
    }}>
      {/* Top bar */}
      <div style={{
        background: `linear-gradient(135deg, ${COLORS.primary}, #1a5276)`,
        padding: "28px 24px", color: "#fff"
      }}>
        <button onClick={onClose} style={{
          background: "#ffffff22", border: "none", color: "#fff",
          borderRadius: 8, padding: "4px 10px", cursor: "pointer",
          fontSize: 12, fontWeight: 700, marginBottom: 16
        }}>← Back</button>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Avatar name={emp.name} size={60} />
          <div>
            <div style={{ fontWeight: 900, fontSize: 20 }}>{emp.name}</div>
            <div style={{ fontSize: 13, opacity: 0.8, marginTop: 4 }}>{role}</div>
            <div style={{ fontSize: 12, opacity: 0.6, marginTop: 2 }}>{dept}</div>
          </div>
        </div>
      </div>

      {/* Details */}
      <div style={{ padding: 24, flex: 1 }}>
        <h4 style={{ fontSize: 12, fontWeight: 800, color: COLORS.muted, letterSpacing: 1, marginBottom: 14 }}>
          SERVICENOW RECORD
        </h4>
        {[
          { label: "Email",      value: emp.email },
          { label: "User ID",    value: emp.sys_id?.slice(0, 16) + "..." },
          { label: "Department", value: dept },
          { label: "Title",      value: role },
          { label: "Created",    value: emp.sys_created_on },
        ].map(row => (
          <div key={row.label} style={{
            display: "flex", justifyContent: "space-between",
            padding: "12px 0", borderBottom: `1px solid ${COLORS.border}`
          }}>
            <span style={{ fontSize: 12, color: COLORS.muted, fontWeight: 600 }}>{row.label}</span>
            <span style={{ fontSize: 12, color: COLORS.text, fontWeight: 700, maxWidth: 200, textAlign: "right" }}>
              {row.value || "—"}
            </span>
          </div>
        ))}

        <div style={{ marginTop: 24 }}>
          <h4 style={{ fontSize: 12, fontWeight: 800, color: COLORS.muted, letterSpacing: 1, marginBottom: 14 }}>
            ONBOARDING STATUS
          </h4>
          {["Personal Info", "IT Setup", "HR Documents", "System Access", "Training"].map((stage, i) => (
            <div key={stage} style={{
              display: "flex", alignItems: "center", gap: 12,
              padding: "10px 0", borderBottom: `1px solid ${COLORS.border}`
            }}>
              <div style={{
                width: 24, height: 24, borderRadius: "50%", flexShrink: 0,
                background: i < 2 ? COLORS.success : i === 2 ? COLORS.warning : COLORS.border,
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "#fff", fontSize: 11, fontWeight: 800
              }}>{i < 2 ? "✓" : i === 2 ? "~" : "○"}</div>
              <span style={{ fontSize: 13, fontWeight: 600, color: COLORS.text }}>{stage}</span>
              <span style={{
                marginLeft: "auto", fontSize: 11, fontWeight: 700,
                color: i < 2 ? COLORS.success : i === 2 ? "#f39c12" : COLORS.muted
              }}>
                {i < 2 ? "Done" : i === 2 ? "In Progress" : "Pending"}
              </span>
            </div>
          ))}
        </div>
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
    fetchEmployees().then(emps => {
      setEmployees(emps);
      setLoading(false);
    });
  }, []);

  const filtered = employees.filter(e =>
    e.name?.toLowerCase().includes(search.toLowerCase()) ||
    e.email?.toLowerCase().includes(search.toLowerCase())
  );

  async function handleAdd() {
    setSaving(true);
    await createOnboardingCase(form);
    const fresh = await fetchEmployees();
    setEmployees(fresh);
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
            {employees.length} employees synced from ServiceNow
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
          border: `1px solid ${COLORS.border}`, fontSize: 13,
          outline: "none", fontFamily: "inherit", background: COLORS.card,
          boxShadow: "0 2px 8px #00000008"
        }}
      />

      {/* Add Form Modal */}
      {showForm && (
        <div style={{
          position: "fixed", inset: 0, background: "#00000055",
          display: "flex", alignItems: "center", justifyContent: "center", zIndex: 300
        }}>
          <div style={{
            background: "#fff", borderRadius: 20, padding: 32,
            width: 420, boxShadow: "0 20px 60px #00000033"
          }}>
            <h3 style={{ margin: "0 0 20px", fontSize: 18, fontWeight: 800 }}>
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
                <input
                  type={f.type}
                  value={form[f.key]}
                  onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                  style={{
                    width: "100%", padding: "10px 14px", borderRadius: 10,
                    border: `1px solid ${COLORS.border}`, fontSize: 13,
                    outline: "none", fontFamily: "inherit"
                  }}
                />
              </div>
            ))}
            <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
              <button onClick={handleAdd} disabled={saving} style={{
                flex: 1, padding: 11, borderRadius: 10, border: "none",
                background: COLORS.accent, color: "#fff",
                fontWeight: 700, fontSize: 13, cursor: "pointer"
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
        <div style={{ textAlign: "center", padding: 60, color: COLORS.muted }}>
          ⏳ Loading from ServiceNow...
        </div>
      ) : (
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
          gap: 16
        }}>
          {filtered.map(emp => (
            <EmployeeCard key={emp.sys_id} emp={emp} onSelect={setSelected} />
          ))}
        </div>
      )}

      {/* Detail Slide Panel */}
      {selected && <DetailPanel emp={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}