import { useState, useEffect } from "react";
import { fetchEmployees, createOnboardingCase } from "../data/servicenow";
import { COLORS, MOCK_TASKS } from "../data/constants";

const STAGES = [
  { id: "personal",  label: "Personal Info",  icon: "👤" },
  { id: "it_setup",  label: "IT Setup",        icon: "💻" },
  { id: "hr_docs",   label: "HR Documents",    icon: "📋" },
  { id: "access",    label: "System Access",   icon: "🔐" },
  { id: "training",  label: "Training",        icon: "🎓" },
  { id: "complete",  label: "Complete",        icon: "✅" },
];

function StageBar({ current, setCurrent }) {
  return (
    <div style={{ display: "flex", alignItems: "center", marginBottom: 32, overflowX: "auto", paddingBottom: 8 }}>
      {STAGES.map((stage, i) => {
        const done    = i < STAGES.findIndex(s => s.id === current);
        const active  = stage.id === current;
        return (
          <div key={stage.id} style={{ display: "flex", alignItems: "center", flex: i < STAGES.length - 1 ? 1 : 0 }}>
            <div onClick={() => setCurrent(stage.id)} style={{
              display: "flex", flexDirection: "column", alignItems: "center",
              cursor: "pointer", gap: 6
            }}>
              <div style={{
                width: 44, height: 44, borderRadius: "50%",
                background: done ? COLORS.success : active ? COLORS.accent : COLORS.border,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 18, color: done || active ? "#fff" : COLORS.muted,
                boxShadow: active ? `0 0 0 4px ${COLORS.accent}33` : "none",
                transition: "all 0.3s"
              }}>
                {done ? "✓" : stage.icon}
              </div>
              <div style={{
                fontSize: 10, fontWeight: active ? 800 : 500,
                color: active ? COLORS.accent : done ? COLORS.success : COLORS.muted,
                whiteSpace: "nowrap"
              }}>{stage.label}</div>
            </div>
            {i < STAGES.length - 1 && (
              <div style={{
                flex: 1, height: 2, margin: "0 6px", marginBottom: 20,
                background: done ? COLORS.success : COLORS.border,
                transition: "background 0.3s"
              }} />
            )}
          </div>
        );
      })}
    </div>
  );
}

function TaskList({ stageId, tasks, onToggle }) {
  return (
    <div>
      {tasks.map(task => (
        <div key={task.id} style={{
          display: "flex", alignItems: "center", gap: 14,
          padding: "14px 16px", borderRadius: 12, marginBottom: 8,
          border: `1px solid ${task.status === "completed" ? COLORS.success + "44" : COLORS.border}`,
          background: task.status === "completed" ? "#e8faf4" : COLORS.card,
          transition: "all 0.2s"
        }}>
          <div onClick={() => onToggle(stageId, task.id)} style={{
            width: 22, height: 22, borderRadius: 6, flexShrink: 0,
            border: `2px solid ${task.status === "completed" ? COLORS.success : COLORS.border}`,
            background: task.status === "completed" ? COLORS.success : "transparent",
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer", color: "#fff", fontSize: 13, transition: "all 0.2s"
          }}>
            {task.status === "completed" && "✓"}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{
              fontWeight: 700, fontSize: 13, color: COLORS.text,
              textDecoration: task.status === "completed" ? "line-through" : "none",
              opacity: task.status === "completed" ? 0.6 : 1
            }}>{task.title}</div>
            <div style={{ fontSize: 11, color: COLORS.muted, marginTop: 2 }}>
              👤 {task.assignee} · ⏰ {task.due}
            </div>
          </div>
          <span style={{
            fontSize: 10, padding: "3px 10px", borderRadius: 20, fontWeight: 700,
            background: task.status === "completed" ? "#e8faf4" :
                        task.status === "in_progress" ? "#fff8e1" : "#e8f4fd",
            color: task.status === "completed" ? COLORS.success :
                   task.status === "in_progress" ? "#f39c12" : COLORS.accent,
          }}>
            {task.status === "completed" ? "Done" :
             task.status === "in_progress" ? "In Progress" : "Open"}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function OnboardingFlow() {
  const [currentStage, setCurrentStage] = useState("personal");
  const [tasks, setTasks]               = useState(MOCK_TASKS);
  const [employees, setEmployees]       = useState([]);
  const [selected, setSelected]         = useState(null);
  const [showForm, setShowForm]         = useState(false);
  const [form, setForm]                 = useState({ name: "", role: "", dept: "", startDate: "" });
  const [saving, setSaving]             = useState(false);

  useEffect(() => {
    fetchEmployees().then(emps => {
      setEmployees(emps);
      if (emps.length > 0) setSelected(emps[0]);
    });
  }, []);

  function toggleTask(stageId, taskId) {
    setTasks(prev => ({
      ...prev,
      [stageId]: prev[stageId].map(t =>
        t.id === taskId
          ? { ...t, status: t.status === "completed" ? "open" : "completed" }
          : t
      )
    }));
  }

  function getProgress() {
    const all  = Object.values(tasks).flat();
    const done = all.filter(t => t.status === "completed").length;
    return Math.round((done / all.length) * 100);
  }

  async function handleCreateCase() {
    setSaving(true);
    await createOnboardingCase(form);
    setSaving(false);
    setShowForm(false);
    setForm({ name: "", role: "", dept: "", startDate: "" });
    const emps = await fetchEmployees();
    setEmployees(emps);
  }

  const stageTasks   = tasks[currentStage] || [];
  const stageIdx     = STAGES.findIndex(s => s.id === currentStage);
  const progress     = getProgress();

  return (
    <div>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 900, color: COLORS.text, margin: 0 }}>
            Onboarding Flow ◈
          </h1>
          <p style={{ color: COLORS.muted, marginTop: 4, fontSize: 14 }}>
            Track and complete onboarding tasks via ServiceNow
          </p>
        </div>
        <button onClick={() => setShowForm(true)} style={{
          background: `linear-gradient(135deg, ${COLORS.accent}, #00b4db)`,
          color: "#fff", border: "none", borderRadius: 12,
          padding: "10px 20px", fontWeight: 700, fontSize: 13,
          cursor: "pointer", boxShadow: `0 4px 12px ${COLORS.accent}44`
        }}>+ New Hire</button>
      </div>

      {/* New Hire Form Modal */}
      {showForm && (
        <div style={{
          position: "fixed", inset: 0, background: "#00000055",
          display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100
        }}>
          <div style={{
            background: "#fff", borderRadius: 20, padding: 32, width: 420,
            boxShadow: "0 20px 60px #00000033"
          }}>
            <h3 style={{ margin: "0 0 20px", fontSize: 18, fontWeight: 800 }}>➕ Add New Hire to ServiceNow</h3>
            {["name", "role", "dept", "startDate"].map(field => (
              <div key={field} style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 12, fontWeight: 700, color: COLORS.muted, display: "block", marginBottom: 4 }}>
                  {field === "startDate" ? "Start Date" : field.charAt(0).toUpperCase() + field.slice(1)}
                </label>
                <input
                  type={field === "startDate" ? "date" : "text"}
                  value={form[field]}
                  onChange={e => setForm(p => ({ ...p, [field]: e.target.value }))}
                  style={{
                    width: "100%", padding: "10px 14px", borderRadius: 10,
                    border: `1px solid ${COLORS.border}`, fontSize: 13,
                    outline: "none", fontFamily: "inherit"
                  }}
                />
              </div>
            ))}
            <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
              <button onClick={handleCreateCase} disabled={saving} style={{
                flex: 1, padding: "11px", borderRadius: 10, border: "none",
                background: COLORS.accent, color: "#fff", fontWeight: 700,
                fontSize: 13, cursor: "pointer"
              }}>{saving ? "Creating in SN..." : "Create in ServiceNow"}</button>
              <button onClick={() => setShowForm(false)} style={{
                flex: 1, padding: "11px", borderRadius: 10,
                border: `1px solid ${COLORS.border}`, background: "#fff",
                fontWeight: 700, fontSize: 13, cursor: "pointer"
              }}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", gap: 20 }}>

        {/* Employee List */}
        <div style={{
          background: COLORS.card, borderRadius: 16, padding: 20,
          boxShadow: "0 2px 12px #00000009", border: `1px solid ${COLORS.border}`,
          height: "fit-content"
        }}>
          <h4 style={{ margin: "0 0 14px", fontSize: 12, fontWeight: 800, color: COLORS.muted, letterSpacing: 1 }}>
  NEW HIRES ({employees.length})
</h4>
{employees.length === 0 && (
  <div style={{ color: COLORS.muted, fontSize: 12, textAlign: "center", padding: "20px 0" }}>
    ⏳ Loading from ServiceNow...
  </div>
)}
{employees.slice(0, 8).map(emp => ( 
            <div key={emp.sys_id} onClick={() => setSelected(emp)} style={{
              display: "flex", alignItems: "center", gap: 10,
              padding: "10px 12px", borderRadius: 10, marginBottom: 6,
              cursor: "pointer",
              background: selected?.sys_id === emp.sys_id ? `${COLORS.accent}11` : "transparent",
              border: `1px solid ${selected?.sys_id === emp.sys_id ? COLORS.accent + "44" : COLORS.border}`,
              transition: "all 0.15s"
            }}>
              <div style={{
                width: 32, height: 32, borderRadius: "50%",
                background: `linear-gradient(135deg, ${COLORS.accent}, #00b4db)`,
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "#fff", fontWeight: 800, fontSize: 11, flexShrink: 0
              }}>
                {emp.name?.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.text }}>{emp.name}</div>
                <div style={{ fontSize: 10, color: COLORS.muted }}>{emp.email?.split("@")[0]}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Stage Content */}
        <div>
          {/* Progress Bar */}
          <div style={{
            background: COLORS.card, borderRadius: 16, padding: 20, marginBottom: 16,
            boxShadow: "0 2px 12px #00000009", border: `1px solid ${COLORS.border}`
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.text }}>
                Overall Progress — {selected?.name || "Select a hire"}
              </span>
              <span style={{ fontSize: 13, fontWeight: 900, color: COLORS.accent }}>{progress}%</span>
            </div>
            <div style={{ background: COLORS.border, borderRadius: 99, height: 8 }}>
              <div style={{
                width: `${progress}%`, height: "100%", borderRadius: 99,
                background: `linear-gradient(90deg, ${COLORS.accent}, #00b4db)`,
                transition: "width 0.6s ease"
              }} />
            </div>
          </div>

          {/* Stage Bar */}
          <div style={{
            background: COLORS.card, borderRadius: 16, padding: "20px 24px",
            boxShadow: "0 2px 12px #00000009", border: `1px solid ${COLORS.border}`,
            marginBottom: 16
          }}>
            <StageBar current={currentStage} setCurrent={setCurrentStage} />
          </div>

          {/* Tasks */}
          <div style={{
            background: COLORS.card, borderRadius: 16, padding: 24,
            boxShadow: "0 2px 12px #00000009", border: `1px solid ${COLORS.border}`
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: COLORS.text }}>
                {STAGES[stageIdx]?.icon} {STAGES[stageIdx]?.label} Tasks
              </h3>
              <span style={{ fontSize: 12, color: COLORS.muted }}>
                {stageTasks.filter(t => t.status === "completed").length}/{stageTasks.length} done
              </span>
            </div>
            <TaskList stageId={currentStage} tasks={stageTasks} onToggle={toggleTask} />

            {/* Next Stage Button */}
            {currentStage !== "complete" && (
              <button onClick={() => setCurrentStage(STAGES[Math.min(stageIdx + 1, STAGES.length - 1)].id)}
                style={{
                  marginTop: 16, width: "100%", padding: "12px",
                  borderRadius: 12, border: "none",
                  background: `linear-gradient(135deg, ${COLORS.accent}, #00b4db)`,
                  color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer"
                }}>
                Next Stage →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}