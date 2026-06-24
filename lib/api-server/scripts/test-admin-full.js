// Test script for all admin endpoints
const BASE = 'http://localhost:4000/api';

async function login(identifier, password) {
  const res = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier, password })
  });
  const data = await res.json();
  return data.token;
}

async function testEndpoint(method, path, token, body = null) {
  const opts = {
    method,
    headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
  };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(`${BASE}${path}`, opts);
  const data = await res.json();
  const status = res.status < 300 ? '✅' : '❌';
  console.log(`${status} [${res.status}] ${method} ${path}`);
  if (res.status >= 300) console.log('  Error:', JSON.stringify(data).substring(0, 200));
  return { status: res.status, data };
}

async function main() {
  console.log('=== ADMIN ENDPOINT TESTS ===\n');

  const token = await login('admin@sciencesmart.com', 'Admin@1234');
  if (!token) { console.log('❌ Login failed'); return; }
  console.log('✅ Login successful\n');

  // Dashboard
  console.log('--- Dashboard ---');
  await testEndpoint('GET', '/admin/stats', token);
  await testEndpoint('GET', '/admin/recent-activity', token);

  // Approvals
  console.log('\n--- Approvals ---');
  await testEndpoint('GET', '/admin/approvals', token);

  // Reports  
  console.log('\n--- Reports ---');
  await testEndpoint('GET', '/admin/reports/summary', token);
  await testEndpoint('GET', '/admin/reports/activity', token);
  await testEndpoint('GET', '/admin/reports/requests-by-type', token);
  await testEndpoint('GET', '/admin/reports/complaints-by-category', token);

  // Decisions CRUD
  console.log('\n--- Decisions ---');
  await testEndpoint('GET', '/decisions', token);
  const { data: newDec } = await testEndpoint('POST', '/decisions', token, { title: 'Test Decision', description: 'Test' });
  if (newDec?.id) {
    await testEndpoint('PATCH', `/decisions/${newDec.id}`, token, { status: 'published' });
    await testEndpoint('PATCH', `/decisions/${newDec.id}`, token, { status: 'archived' });
    await testEndpoint('DELETE', `/decisions/${newDec.id}`, token);
  }

  // User Management
  console.log('\n--- User Management ---');
  await testEndpoint('GET', '/admin/users', token);
  const { data: newUser } = await testEndpoint('POST', '/admin/users', token, { 
    name: 'Test User', email: `test-${Date.now()}@test.com`, password: 'Test@1234', role: 'student'
  });
  if (newUser?.id) {
    await testEndpoint('PATCH', `/admin/users/${newUser.id}`, token, { name: 'Updated Test User' });
    await testEndpoint('PATCH', `/admin/users/${newUser.id}/toggle-active`, token);
    await testEndpoint('DELETE', `/admin/users/${newUser.id}`, token);
  }

  console.log('\n=== ALL TESTS COMPLETE ===');
}

main().catch(console.error);
