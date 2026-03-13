const SN_BASE = import.meta.env.VITE_SN_INSTANCE;
const SN_USER = import.meta.env.VITE_SN_USERNAME;
const SN_PASS = import.meta.env.VITE_SN_PASSWORD;

const getHeaders = () => ({
  "Content-Type": "application/json",
  Accept: "application/json",
  Authorization: "Basic " + btoa(`${SN_USER}:${SN_PASS}`),
});

// ──────────────────────────────────────────
// FETCH all onboarding HR cases
// ──────────────────────────────────────────
export async function fetchEmployees() {
  try {
    const res = await fetch(
      `${SN_BASE}/api/now/table/sys_user?sysparm_query=active=true&sysparm_fields=sys_id,name,email,department,title,sys_created_on&sysparm_limit=10&sysparm_display_value=true`,
      { headers: getHeaders() }
    );
    const data = await res.json();
    return data.result || [];
  } catch (err) {
    console.error("SN fetchEmployees error:", err);
    return [];
  }
}

// Uses sc_task table — available on all PDIs
export async function fetchOnboardingTasks() {
  try {
    const res = await fetch(
      `${SN_BASE}/api/now/table/sc_task?sysparm_fields=sys_id,short_description,assigned_to,state,due_date&sysparm_limit=20`,
      { headers: getHeaders() }
    );
    const data = await res.json();
    return data.result || [];
  } catch (err) {
    console.error("SN fetchOnboardingTasks error:", err);
    return [];
  }
}

// ──────────────────────────────────────────
// UPDATE task status
// ──────────────────────────────────────────
export async function updateTaskStatus(taskId, newState) {
  const stateMap = {
    open: "1",
    in_progress: "2",
    completed: "3",
    blocked: "-5",
  };
  try {
    const res = await fetch(
      `${SN_BASE}/api/now/table/sc_task/${taskId}`,
      {
        method: "PATCH",
        headers: getHeaders(),
        body: JSON.stringify({ state: stateMap[newState] }),
      }
    );
    const data = await res.json();
    return data.result;
  } catch (err) {
    console.error("SN updateTaskStatus error:", err);
  }
}

// ──────────────────────────────────────────
// CREATE new onboarding HR case
// ──────────────────────────────────────────
export async function createOnboardingCase(employeeData) {
  try {
    const res = await fetch(
      `${SN_BASE}/api/now/table/sys_user`,
      {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          first_name: employeeData.name?.split(" ")[0] || "",
          last_name:  employeeData.name?.split(" ")[1] || "",
          title:      employeeData.role,
          department: employeeData.dept,
          user_name:  employeeData.name?.toLowerCase().replace(" ", ".") || "",
        }),
      }
    );
    const data = await res.json();
    return data.result;
  } catch (err) {
    console.error("SN createOnboardingCase error:", err);
  }
}       