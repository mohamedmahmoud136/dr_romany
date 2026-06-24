const tests = [
  { identifier: 'admin@sciencesmart.com', password: 'Admin@1234', expectedRole: 'admin' }
];

async function runTests() {
  console.log('--- Testing Full Login Flow ---');
  let allPassed = true;
  for (const t of tests) {
    const response = await fetch('http://localhost:4000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: t.identifier, password: t.password })
    });
    
    const status = response.status;
    let data;
    try {
      data = await response.json();
    } catch {
      data = {};
    }

    const receivedRole = data?.user?.role;
    const hasToken = !!data?.token;

    const passed = status === 200 && receivedRole === t.expectedRole && hasToken;
    if (!passed) allPassed = false;

    console.log(`Testing: ${t.identifier}`);
    console.log(`- Status: ${status}`);
    console.log(`- Received Role: ${receivedRole || 'NONE'} (Expected: ${t.expectedRole})`);
    console.log(`- Token Received: ${hasToken ? 'YES' : 'NO'}`);
    console.log(`- Result: ${passed ? '✅ PASS' : '❌ FAIL'}\n`);
  }

  if (allPassed) {
    console.log('🎉 ALL LOGIN TESTS PASSED');
  } else {
    console.log('⚠️ SOME TESTS FAILED');
  }
}

runTests();
