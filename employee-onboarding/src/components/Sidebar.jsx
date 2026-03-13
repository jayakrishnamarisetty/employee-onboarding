import { COLORS, NAV_ITEMS_BY_ROLE } from "../data/constants";

function Sidebar({ view, setView, user, onLogout }) {
  const role     = user?.role || "employee";
  const navItems = NAV_ITEMS_BY_ROLE[role] || NAV_ITEMS_BY_ROLE.employee;

  const roleColors = {
    admin:    "#e74c3c",
    hr:       "#9b59b6",
    employee: COLORS.accent,
  };
  const roleColor = roleColors[role] || COLORS.accent;

  return (
    <div style={{
      width: 230, background: COLORS.primary, height: "100vh",
      display: "flex", flexDirection: "column",
      position: "fixed", left: 0, top: 0,
      boxShadow: "4px 0 20px #00000022"
    }}>

      {/* Logo */}
      <div style={{ padding: "28px 20px 20px", borderBottom: "1px solid #ffffff15" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: "linear-gradient(135deg, #1e90ff, #00b894)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 18
          }}>🚀</div>
          <div>
            <div style={{ color: "#fff", fontWeight: 800, fontSize: 15 }}>OnboardPro</div>
            <div style={{ color: "#ffffff66", fontSize: 10, letterSpacing: 1 }}>SERVICENOW POWERED</div>
          </div>
        </div>
      </div>

      {/* Nav Links */}
      <nav style={{ padding: "16px 12px", flex: 1 }}>
        {navItems.map(item => (
          <button key={item.id} onClick={() => setView(item.id)}
            style={{
              width: "100%", display: "flex", alignItems: "center", gap: 12,
              padding: "11px 14px", borderRadius: 10, border: "none",
              cursor: "pointer",
              background: view === item.id ? "#1e90ff22" : "transparent",
              color: view === item.id ? "#fff" : "#ffffff88",
              fontWeight: view === item.id ? 700 : 500,
              fontSize: 13, marginBottom: 4, textAlign: "left",
              borderLeft: view === item.id ? `3px solid #1e90ff` : "3px solid transparent",
              transition: "all 0.2s"
            }}>
            <span style={{ fontSize: 16 }}>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      {/* Footer */}
      <div style={{ padding: 16, borderTop: "1px solid #ffffff15" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
          <div style={{
            width: 34, height: 34, borderRadius: "50%",
            background: `linear-gradient(135deg, ${roleColor}, ${roleColor}aa)`,
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "#fff", fontWeight: 800, fontSize: 12, flexShrink: 0
          }}>
            {user?.name?.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() || "U"}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{
              color: "#fff", fontSize: 12, fontWeight: 700,
              overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap"
            }}>{user?.name || "User"}</div>
            <div style={{
              fontSize: 10, textTransform: "capitalize", fontWeight: 700,
              color: roleColor
            }}>● {role}</div>
          </div>
        </div>
        <button onClick={onLogout} style={{
          width: "100%", padding: "7px", borderRadius: 8,
          background: "#ffffff11", border: "1px solid #ffffff22",
          color: "#ffffff88", fontSize: 11, fontWeight: 700,
          cursor: "pointer", transition: "all 0.2s"
        }}
          onMouseEnter={e => e.currentTarget.style.background = "#ff444422"}
          onMouseLeave={e => e.currentTarget.style.background = "#ffffff11"}
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}

export default Sidebar;