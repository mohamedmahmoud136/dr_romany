const response = await fetch('http://localhost:4000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ 
    email: 'admin@sciencesmart.com', 
    password: 'Admin@1234' 
  })
})
const data = await response.json()
console.log('Status:', response.status)
console.log('Response:', JSON.stringify(data, null, 2))
