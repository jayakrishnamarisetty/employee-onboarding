export const COLORS = {
  primary: "#0a3d62",
  accent: "#1e90ff",
  success: "#00b894",
  warning: "#fdcb6e",
  danger: "#d63031",
  surface: "#f4f6fb",
  card: "#ffffff",
  border: "#dde3f0",
  text: "#1a2340",
  muted: "#6b7a99",
};

export const NAV_ITEMS_BY_ROLE = {
  admin: [
    { id: "dashboard",  label: "Dashboard",        icon: "⊞" },
    { id: "onboarding", label: "Onboarding Flow",  icon: "◈" },
    { id: "tasks",      label: "ServiceNow Tasks", icon: "⬡" },
    { id: "employees",  label: "New Hires",        icon: "◉" },
    { id: "users",      label: "User Management",  icon: "👥" },
  ],
  hr: [
    { id: "dashboard",  label: "Dashboard",        icon: "⊞" },
    { id: "onboarding", label: "Onboarding Flow",  icon: "◈" },
    { id: "tasks",      label: "ServiceNow Tasks", icon: "⬡" },
    { id: "employees",  label: "New Hires",        icon: "◉" },
  ],
  employee: [
    { id: "dashboard",  label: "My Dashboard",     icon: "⊞" },
    { id: "onboarding", label: "My Onboarding",    icon: "◈" },
    { id: "tasks",      label: "My Tasks",         icon: "⬡" },
  ],
};

// Keep NAV_ITEMS as fallback
export const NAV_ITEMS = NAV_ITEMS_BY_ROLE.admin;
export const MOCK_TASKS = {
  personal: [
    { id: "t1", title: "Profile Photo Upload",   assignee: "HR Team",  due: "Day 1", status: "completed" },
    { id: "t2", title: "Emergency Contact Form", assignee: "Employee", due: "Day 1", status: "in_progress" },
    { id: "t3", title: "Direct Deposit Setup",   assignee: "Payroll",  due: "Day 2", status: "open" },
  ],
  it_setup: [
    { id: "t4", title: "Laptop Provisioning",    assignee: "IT Helpdesk",  due: "Day 1", status: "completed" },
    { id: "t5", title: "Email Account Creation", assignee: "IT Admin",     due: "Day 1", status: "completed" },
    { id: "t6", title: "VPN Access Setup",       assignee: "Network Team", due: "Day 2", status: "in_progress" },
    { id: "t7", title: "Software Installation",  assignee: "IT Helpdesk",  due: "Day 3", status: "open" },
  ],
  hr_docs: [
    { id: "t8",  title: "Offer Letter Acknowledgement", assignee: "Employee",       due: "Day 1", status: "completed" },
    { id: "t9",  title: "NDA Signing",                  assignee: "Legal/Employee", due: "Day 1", status: "in_progress" },
    { id: "t10", title: "I-9 Verification",             assignee: "HR Team",        due: "Day 3", status: "open" },
    { id: "t11", title: "Benefits Enrollment",          assignee: "Employee",       due: "Day 5", status: "open" },
  ],
  access: [
    { id: "t12", title: "Active Directory Account", assignee: "IT Admin", due: "Day 1", status: "completed" },
    { id: "t13", title: "Jira/Confluence Access",   assignee: "IT Admin", due: "Day 2", status: "in_progress" },
    { id: "t14", title: "Slack Workspace Invite",   assignee: "IT Admin", due: "Day 1", status: "completed" },
    { id: "t15", title: "HRIS Self-Service Portal", assignee: "HR Team",  due: "Day 2", status: "open" },
  ],
  training: [
    { id: "t16", title: "Security Awareness Training", assignee: "Employee", due: "Week 1", status: "open" },
    { id: "t17", title: "Compliance & Ethics Course",  assignee: "Employee", due: "Week 2", status: "open" },
    { id: "t18", title: "Product Overview Session",    assignee: "Manager",  due: "Week 1", status: "open" },
    { id: "t19", title: "Team Introductions Meeting",  assignee: "Manager",  due: "Day 1",  status: "completed" },
  ],
  complete: [],
};