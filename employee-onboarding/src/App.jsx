import { useState } from "react";
import { useAuth } from "./context/AuthContext";
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import OnboardingFlow from "./components/OnboardingFlow";
import TasksPage from "./components/TasksPage";
import NewHires from "./components/NewHires";
import Login from "./components/Login";
import UserManagement from "./components/UserManagement";
import { COLORS } from "./data/constants";

function App() {
  const { user, logout, loading } = useAuth();
  const [view, setView] = useState("dashboard");

  if (loading) return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center",
      justifyContent: "center", background: COLORS.primary, flexDirection: "column", gap: 16
    }}>
      <div style={{ fontSize: 40 }}>🚀</div>
      <div style={{ color: "#fff", fontSize: 16, fontWeight: 700 }}>Loading OnboardPro...</div>
    </div>
  );

  if (!user) return <Login />;

  // Role-based page access guard
  const canAccess = (page) => {
    const role = user.role;
    if (role === "admin") return true;
    if (role === "hr") return ["dashboard", "onboarding", "tasks", "employees"].includes(page);
    return ["dashboard", "onboarding", "tasks"].includes(page);
  };

  return (
    <div style={{ display: "flex" }}>
      <Sidebar view={view} setView={setView} user={user} onLogout={logout} />
      <div style={{
        marginLeft: 230, padding: 32, flex: 1,
        minHeight: "100vh", background: COLORS.surface
      }}>
        {view === "dashboard"  && <Dashboard user={user} />}
        {view === "onboarding" && <OnboardingFlow user={user} />}
        {view === "tasks"      && <TasksPage user={user} />}
        {view === "employees"  && canAccess("employees") && <NewHires user={user} />}
        {view === "users"      && user.role === "admin"  && <UserManagement />}
        {!canAccess(view) && (
          <div style={{ textAlign: "center", padding: 80 }}>
            <div style={{ fontSize: 48 }}>🔒</div>
            <h2 style={{ color: COLORS.text, marginTop: 16 }}>Access Restricted</h2>
            <p style={{ color: COLORS.muted }}>You don't have permission to view this page.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;