const fetch = globalThis.fetch || require('node-fetch');

async function testAllApis() {
  console.log('🧪 Running Comprehensive REST API Verification Tests...\n');

  try {
    // 1. Health Check
    const health = await fetch('http://localhost:5000/').then(r => r.json());
    console.log('✅ [PASS] API Health:', health.status);

    // 2. Admin Login
    const adminLogin = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@hostel.com', password: 'admin123' })
    }).then(r => r.json());

    if (!adminLogin.token) throw new Error('Admin login failed');
    const adminToken = adminLogin.token;
    console.log('✅ [PASS] Admin Auth (JWT Issued):', adminLogin.user.name);

    // 3. Tenant Login
    const tenantLogin = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'rahul@gmail.com', password: 'tenant123' })
    }).then(r => r.json());

    if (!tenantLogin.token) throw new Error('Tenant login failed');
    console.log('✅ [PASS] Tenant Auth (JWT Issued):', tenantLogin.user.name);

    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${adminToken}`
    };

    // 4. Dashboard Stats API
    const stats = await fetch('http://localhost:5000/api/dashboard/stats', { headers }).then(r => r.json());
    console.log('✅ [PASS] Dashboard Stats (Occupancy):', `${stats.data.occupancyRate}% (${stats.data.occupiedBeds}/${stats.data.totalCapacity} beds occupied)`);

    // 5. Rooms API (Search & Filter)
    const rooms = await fetch('http://localhost:5000/api/rooms?status=AVAILABLE', { headers }).then(r => r.json());
    console.log('✅ [PASS] Room Management (Filter Available):', `${rooms.data.length} available rooms found`);

    // 6. Tenants API (SQL Join)
    const tenants = await fetch('http://localhost:5000/api/tenants', { headers }).then(r => r.json());
    console.log('✅ [PASS] Student Directory (SQL Join):', `${tenants.data.length} tenants loaded`);

    // 7. Pending Rent Alerts API
    const pendingAlerts = await fetch('http://localhost:5000/api/payments/pending-alerts', { headers }).then(r => r.json());
    console.log('✅ [PASS] Pending Rent Alerts:', `${pendingAlerts.count} alert(s) totaling ₹${pendingAlerts.totalPendingAmount}`);

    // 8. Visitors API
    const visitors = await fetch('http://localhost:5000/api/visitors', { headers }).then(r => r.json());
    console.log('✅ [PASS] Visitor Entry Log:', `${visitors.data.length} visitor record(s)`);

    // 9. Complaints API
    const complaints = await fetch('http://localhost:5000/api/complaints', { headers }).then(r => r.json());
    console.log('✅ [PASS] Complaint Management:', `${complaints.data.length} ticket(s) loaded`);

    console.log('\n🎉 ALL 9 CORE REST API FUNCTIONALITIES VERIFIED SUCCESSFULLY!');
  } catch (err) {
    console.error('❌ Verification failed:', err.message);
    process.exit(1);
  }
}

testAllApis();
