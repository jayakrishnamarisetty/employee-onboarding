import { useEffect, useState } from "react";
import { fetchEmployees, fetchOnboardingTasks } from "../data/servicenow";
import { COLORS } from "../data/constants";

function StatCard({ label, value, icon, color }) {
  return (
    <div style={{
      background: COLORS.card, borderRadius: 16, padding: "20px 22px",
      boxShadow: "0 2px 12px #00000009", border: `1px solid ${COLORS.border}`,
      display: "flex", alignItems: "center", gap: 16
    }}>
      <div style={{
        width: 48, height: 48, borderRadius: 14,
        background: `${color}18`, display: "flex",
        alignItems: "center", justifyContent: "center", fontSize: 22
      }}>{icon}</div>
      <div>
        <div style={{ fontSize: 26, fontWeight: 900, color, lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: 12, color: COLORS.muted, marginTop: 3, fontWeight: 600 }}>{label}</div>
      </div>
    </div>
  );
}

function Avatar({ name, size = 38 }) {
  const initials = name ? name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() : "?";
  const colors = [COLORS.accent, "#9b59b6", "#e67e22", "#00b894", "#e74c3c"];
  const color = colors[name?.charCodeAt(0) % colors.length] || COLORS.accent;
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: `linear-gradient(135deg, ${color}, ${color}aa)`,
      display: "flex", alignItems: "center", justifyContent: "center",
      color: "#fff", fontWeight: 800, fontSize: size * 0.36,
      flexShrink: 0, boxShadow: `0 2px 8px ${color}44`
    }}>{initials}</div>
  );
}

function Statebadge({ state }) {
  const map = {
    "1": { label: "Open",        bg: "#e8f4fd", color: COLORS.accent },
    "2": { label: "In Progress", bg: "#fff8e1", color: "#f39c12" },
    "3": { label: "Completed",   bg: "#e8faf4", color: COLORS.success },
    "-5": { label: "Blocked",   bg: "#fdecea", color: COLORS.danger },
  };
  const s = map[state] || map["1"];
  return (
    <span style={{
      background: s.bg, color: s.color, padding: "2px 10px",
      borderRadius: 20, fontSize: 11, fontWeight: 700,
      border: `1px solid ${s.color}30`
    }}>{s.label}</span>
  );
}

export default function Dashboard() {
  const [employees, setEmployees] = useState([]);
  const [tasks, setTasks]         = useState([]);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    async function load() {
      const [emps, tsks] = await Promise.all([
        fetchEmployees(),
        fetchOnboardingTasks(),
      ]);
      setEmployees(emps);
      setTasks(tsks);
      setLoading(false);
    }
    load();
  }, []);

  const openTasks      = tasks.filter(t => t.state === "1").length;
  const inProgressTask = tasks.filter(t => t.state === "2").length;
  const completedTasks = tasks.filter(t => t.state === "3").length;

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh", flexDirection: "column", gap: 16 }}>
      <div style={{ fontSize: 40 }}>⚡</div>
      <div style={{ color: COLORS.muted, fontWeight: 600 }}>Loading from ServiceNow...</div>
    </div>
  );

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 900, color: COLORS.text, margin: 0 }}>
          Dashboard 👋
        </h1>
        <p style={{ color: COLORS.muted, marginTop: 4, fontSize: 14 }}>
          Live data from ServiceNow · {new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
        </p>
      </div>

      {/* Stat Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 28 }}>
        <StatCard label="Total Users"      value={employees.length} icon="👥" color={COLORS.accent}   />
        <StatCard label="Open Tasks"       value={openTasks}        icon="📋" color={COLORS.warning}  />
        <StatCard label="In Progress"      value={inProgressTask}   icon="🔄" color="#9b59b6"         />
        <StatCard label="Completed Tasks"  value={completedTasks}   icon="✅" color={COLORS.success}  />
      </div>

      {/* Two column layout */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>

        {/* Users from ServiceNow */}
        <div style={{
          background: COLORS.card, borderRadius: 16, padding: 24,
          boxShadow: "0 2px 12px #00000009", border: `1px solid ${COLORS.border}`
        }}>
          <h3 style={{ margin: "0 0 18px", fontSize: 15, fontWeight: 800, color: COLORS.text }}>
            👥 Users from ServiceNow
          </h3>
          {employees.slice(0, 8).map(emp => (
            <div key={emp.sys_id} style={{
              display: "flex", alignItems: "center", gap: 12,
              padding: "10px 12px", borderRadius: 10, marginBottom: 6,
              border: `1px solid ${COLORS.border}`,
              transition: "background 0.15s", cursor: "default"
            }}
              onMouseEnter={e => e.currentTarget.style.background = COLORS.surface}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}
            >
              <Avatar name={emp.name} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 13, color: COLORS.text }}>{emp.name}</div>
                <div style={{ fontSize: 11, color: COLORS.muted }}>{emp.email || "No email"}</div>
              </div>
              <div style={{
                fontSize: 10, color: COLORS.muted, background: COLORS.surface,
                padding: "2px 8px", borderRadius: 8, fontWeight: 600
              }}>
                {emp.title?.display_value || emp.title || "User"}
              </div>
            </div>
          ))}
        </div>

        {/* Tasks from ServiceNow */}
        <div style={{
          background: COLORS.card, borderRadius: 16, padding: 24,
          boxShadow: "0 2px 12px #00000009", border: `1px solid ${COLORS.border}`
        }}>
          <h3 style={{ margin: "0 0 18px", fontSize: 15, fontWeight: 800, color: COLORS.text }}>
            📋 ServiceNow Tasks
          </h3>
          {tasks.length === 0 ? (
            <div style={{ color: COLORS.muted, fontSize: 13, textAlign: "center", padding: "30px 0" }}>
              No tasks found in sc_task table
            </div>
          ) : (
            tasks.slice(0, 8).map(task => (
              <div key={task.sys_id} style={{
                padding: "10px 12px", borderRadius: 10, marginBottom: 6,
                border: `1px solid ${COLORS.border}`,
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ fontWeight: 700, fontSize: 13, color: COLORS.text }}>
                    {task.short_description || "Untitled Task"}
                  </div>
                  <Statebadge state={task.state} />
                </div>
                <div style={{ fontSize: 11, color: COLORS.muted, marginTop: 4 }}>
                  Assigned to: {task.assigned_to?.display_value || "Unassigned"}
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
}