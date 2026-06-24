

const BASE_URL = 'http://localhost:4000/api';

async function login(email, password) {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: email, password: password })
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(`Login failed for ${email}: ${JSON.stringify(data)}`);
  }
  return data.token;
}

async function testEndpoint(endpoint, email, password) {
  try {
    const token = await login(email, password);
    const res = await fetch(`${BASE_URL}${endpoint}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    console.log(`\n--- [${res.status}] GET ${endpoint} (${email}) ---`);
    console.log(JSON.stringify(data, null, 2));
    if (res.ok) return "PASS";
    return "FAIL";
  } catch (err) {
    console.error(`Error testing ${endpoint}:`, err.message);
    return "FAIL";
  }
}

async function testAdminUsers(email, password) {
  try {
    const token = await login(email, password);
    const res = await fetch(`${BASE_URL}/admin/users`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    console.log(`\n--- [${res.status}] GET /admin/users (${email}) ---`);
    console.log(`Returned ${data.length} users`);
    if (res.ok) return "PASS";
    return "FAIL";
  } catch (err) {
    console.error(`Error testing admin users:`, err.message);
    return "FAIL";
  }
}

async function testFacultyStudents(email, password) {
  try {
    const token = await login(email, password);
    const res = await fetch(`${BASE_URL}/faculty/students`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    console.log(`\n--- [${res.status}] GET /faculty/students (${email}) ---`);
    console.log(`Returned ${data.length} students`);
    if (res.ok) return "PASS";
    return "FAIL";
  } catch (err) {
    console.error(`Error testing faculty students:`, err.message);
    return "FAIL";
  }
}

async function run() {
  const results = {};
  
  results["Admin user management"] = await testAdminUsers('admin@sciencesmart.com', 'Admin@1234');
  results["Student dashboard stats"] = await testEndpoint('/student/stats', '20210001@student.sci.nvu.edu', 'Student@1234');
  results["Faculty dashboard stats"] = await testEndpoint('/faculty/stats', 'ahmed.hassan@sci.nvu.edu', 'Faculty@1234');
  results["Employee dashboard stats"] = await testEndpoint('/employee/stats', 'mona.aziz@sci.nvu.edu', 'Employee@1234');
  results["Admin dashboard stats"] = await testEndpoint('/admin/stats', 'admin@sciencesmart.com', 'Admin@1234');
  results["Faculty students list"] = await testFacultyStudents('ahmed.hassan@sci.nvu.edu', 'Faculty@1234');

  console.log("\n\n=== FINAL RESULTS ===");
  for (const [k, v] of Object.entries(results)) {
    console.log(`${k}: ${v}`);
  }
}

run();
