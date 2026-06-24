async function test() {
  console.log("=== Test 1: Health Check ===");
  try {
    const res1 = await fetch('http://localhost:4000/api/healthz');
    console.log(await res1.text());
  } catch(e) { console.error(e.message); }

  console.log("\n=== Test 2: Login Admin ===");
  let token = "";
  try {
    const res2 = await fetch('http://localhost:4000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: 'admin@sciencesmart.com', password: 'Admin@1234' })
    });
    const data2 = await res2.json();
    console.log(JSON.stringify(data2, null, 2));
    token = data2.token;
  } catch(e) { console.error(e.message); }

  console.log("\n=== Test 3: Get Me ===");
  try {
    if(!token) { console.log("No token, skipping get me"); return; }
    const res3 = await fetch('http://localhost:4000/api/auth/me', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data3 = await res3.json();
    console.log(JSON.stringify(data3, null, 2));
  } catch(e) { console.error(e.message); }
}

test();
