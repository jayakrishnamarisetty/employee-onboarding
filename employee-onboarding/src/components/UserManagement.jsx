import { useEffect, useState } from "react";
import { fetchAllUsers } from "../data/auth";
import { COLORS } from "../data/constants";

function safeStr(val) {
  if (!val) return "—";
  if (typeof val === "string") return val;
  if (typeof val === "object" && val.display_value) return val.display_value;
  if (typeof val === "object" && val.value) return val.value;
  return "—";
}

const ROLE_COLORS = {
  admin:    { bg: "#fdecea", color: "#e74c3c" },
  hr:       { bg: "#f3e8fd", color: "#9b59b6" },
  employee: { bg: "#e8f4fd", color: COLORS.accent },
};

export default function UserManagement() {
  const [users,   setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState("");
  const [filter,  setFilter]  = useState("all");

  useEffect(() => {
    fetchAllUsers().then(u => {
      setUsers(u);
      setLoading(false);
    });
  }, []);

  const filtered = users.filter(u => {
    const name  = safeStr(u.name).toLowerCase();
    const email = safeStr(u.email).toLowerCase();
    const role  = safeStr(u.u_role).toLowerCase();
    const q     = search.toLowerCase();
    const matchSearch = name.includes(q) || email.includes(q);
    const matchFilter = filter === "all" || role === filter || (filter === "employee" && role === "—");
    return matchSearch && matchFilter;
  });

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 26, fontWeight: 900, color: COLORS.text, margin: 0 }}>
          User Management 👥
        </h1>
        <p style={{ color: COLORS.muted, marginTop: 4, fontSize: 14 }}>
          All users synced from ServiceNow · {users.length} total
        </p>
      </div>

      {/* Search + Filter */}
      <div style={{
        background: COLORS.card, borderRadius: 16, padding: "16px 20px",
        border: `1px solid ${COLORS.border}`, marginBottom: 20,
        display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap",
        boxShadow: "0 2px 12px #00000009"
      }}>
        <input
          placeholder="🔍 Search users..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            flex: 1, minWidth: 200, padding: "9px 14px", borderRadius: 10,
            border: `1px solid ${COLORS.border}`, fontSize: 13,
            outline: "none", fontFamily: "inherit", background: COLORS.surface
          }}
        />
        <div style={{ display: "flex", gap: 8 }}>
          {["all", "admin", "hr", "employee"].map(r => (
            <button key={r} onClick={() => setFilter(r)} style={{
              padding: "7px 14px", borderRadius: 20, border: "none",
              background: filter === r ? COLORS.accent : COLORS.surface,
              color: filter === r ? "#fff" : COLORS.muted,
              fontWeight: 700, fontSize: 12, cursor: "pointer",
              textTransform: "capitalize"
            }}>{r === "all" ? "All" : r}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div style={{
        background: COLORS.card, borderRadius: 16,
        border: `1px solid ${COLORS.border}`, overflow: "hidden",
        boxShadow: "0 2px 12px #00000009"
      }}>
        {/* Header */}
        <div style={{
          display: "grid", gridTemplateColumns: "2fr 2fr 1fr 1fr 1fr",
          padding: "12px 20px", background: COLORS.surface,
          borderBottom: `1px solid ${COLORS.border}`
        }}>
          {["Name", "Email", "Department", "Title", "Role"].map(h => (
            <div key={h} style={{ fontSize: 11, fontWeight: 800, color: COLORS.muted, letterSpacing: 0.8 }}>
              {h.toUpperCase()}
            </div>
          ))}
        </div>

        {loading && (
          <div style={{ padding: 40, textAlign: "center", color: COLORS.muted }}>
            ⏳ Loading from ServiceNow...
          </div>
        )}

        {!loading && filtered.map((u, i) => {
          const name  = safeStr(u.name);
          const email = safeStr(u.email);
          const dept  = safeStr(u.department);
          const title = safeStr(u.title);
          const role  = safeStr(u.u_role) !== "—" ? safeStr(u.u_role) : "employee";
          const rc    = ROLE_COLORS[role] || ROLE_COLORS.employee;
          const initials = name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();

          return (
            <div key={u.sys_id || i} style={{
              display: "grid", gridTemplateColumns: "2fr 2fr 1fr 1fr 1fr",
              padding: "13px 20px", alignItems: "center",
              borderBottom: i < filtered.length - 1 ? `1px solid ${COLORS.border}` : "none",
              background: i % 2 === 0 ? "#fff" : COLORS.surface,
              transition: "background 0.15s"
            }}
              onMouseEnter={e => e.currentTarget.style.background = "#f0f4ff"}
              onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? "#fff" : COLORS.surface}
            >
              {/* Name */}
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{
                  width: 32, height: 32, borderRadius: "50%", flexShrink: 0,
                  background: `linear-gradient(135deg, ${rc.color}, ${rc.color}88)`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: "#fff", fontWeight: 800, fontSize: 11
                }}>{initials}</div>
                <span style={{ fontWeight: 700, fontSize: 13, color: COLORS.text }}>{name}</span>
              </div>

              {/* Email */}
              <div style={{ fontSize: 12, color: COLORS.muted }}>{email}</div>

              {/* Dept */}
              <div style={{ fontSize: 12, color: COLORS.muted }}>{dept}</div>

              {/* Title */}
              <div style={{ fontSize: 12, color: COLORS.muted }}>{title}</div>

              {/* Role */}
              <div>
                <span style={{
                  fontSize: 11, fontWeight: 700, padding: "3px 10px",
                  borderRadius: 20, background: rc.bg, color: rc.color,
                  textTransform: "capitalize", border: `1px solid ${rc.color}30`
                }}>{role}</span>
              </div>
            </div>
          );
        })}

        {!loading && filtered.length === 0 && (
          <div style={{ padding: 40, textAlign: "center", color: COLORS.muted }}>
            No users found 🔍
          </div>
        )}
      </div>

      <div style={{ marginTop: 12, fontSize: 12, color: COLORS.muted, textAlign: "right" }}>
        Showing {filtered.length} of {users.length} users
      </div>
    </div>
  );
}