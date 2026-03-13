const SN_BASE = import.meta.env.VITE_SN_INSTANCE;
const SN_USER = import.meta.env.VITE_SN_USERNAME;
const SN_PASS = import.meta.env.VITE_SN_PASSWORD;

const getAdminHeaders = () => ({
  "Content-Type": "application/json",
  Accept: "application/json",
  Authorization: "Basic " + btoa(`${SN_USER}:${SN_PASS}`),
});

// Login — verify user exists in sys_user and check password via SN
export async function loginUser(username, password) {
  try {
    // Try authenticating directly with the user's credentials
    const res = await fetch(
      `${SN_BASE}/api/now/table/sys_user?sysparm_query=user_name=${username}&sysparm_fields=sys_id,name,email,user_name,title,department,u_role&sysparm_limit=1&sysparm_display_value=true`,
      {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: "Basic " + btoa(`${username}:${password}`),
        },
      }
    );

    if (!res.ok) return { success: false, error: "Invalid credentials" };

    const data = await res.json();
    if (!data.result || data.result.length === 0) {
      return { success: false, error: "User not found" };
    }

    const user = data.result[0];
    return {
      success: true,
      user: {
        id:       user.sys_id,
        name:     user.name,
        email:    user.email,
        username: user.user_name,
        role:     user.u_role || (username === "admin" ? "admin" : "employee"),
        dept:     user.department,
        title:    user.title,
      },
    };
  } catch (err) {
    console.error("Login error:", err);
    return { success: false, error: "Connection failed" };
  }
}

// Register — create new user in ServiceNow sys_user table
export async function registerUser({ name, email, username, password, role, department, title }) {
  try {
    const res = await fetch(
      `${SN_BASE}/api/now/table/sys_user`,
      {
        method: "POST",
        headers: getAdminHeaders(),
        body: JSON.stringify({
          first_name:  name.split(" ")[0] || "",
          last_name:   name.split(" ").slice(1).join(" ") || "",
          email,
          user_name:   username,
          user_password: password,
          title,
          department,
          u_role:      role,
          active:      true,
        }),
      }
    );
    const data = await res.json();
    if (data.result) {
      return { success: true, user: data.result };
    }
    return { success: false, error: data.error?.message || "Registration failed" };
  } catch (err) {
    console.error("Register error:", err);
    return { success: false, error: "Connection failed" };
  }
}

// Fetch all users with roles
export async function fetchAllUsers() {
  try {
    const res = await fetch(
      `${SN_BASE}/api/now/table/sys_user?sysparm_query=active=true&sysparm_fields=sys_id,name,email,user_name,title,department,u_role,sys_created_on&sysparm_limit=50&sysparm_display_value=true`,
      { headers: getAdminHeaders() }
    );
    const data = await res.json();
    return data.result || [];
  } catch (err) {
    console.error("fetchAllUsers error:", err);
    return [];
  }
}