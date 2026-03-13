import { fetchEmployees } from "./servicenow";

export async function testSNConnection() {
  console.log("🔄 Testing ServiceNow connection...");
  const result = await fetchEmployees();
  console.log("✅ Users from ServiceNow:", result);
  result.forEach(u => console.log(" →", u.name, "|", u.title, "|", u.department));
}