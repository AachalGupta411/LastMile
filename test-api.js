// Simple test script to verify API endpoints
const API_BASE = 'http://localhost:5001';

async function testAPI() {
  console.log('Testing Courier Flow API...\n');
  
  try {
    // Test 1: Check if server is running
    console.log('1. Testing server connection...');
    const healthResponse = await fetch(`${API_BASE}/`);
    const healthText = await healthResponse.text();
    console.log('✅ Server is running:', healthText);
    
    // Test 2: Test user registration
    console.log('\n2. Testing user registration...');
    const registerData = {
      name: 'Test User',
      email: 'test@example.com',
      phone: '1234567890',
      address: 'Test Address',
      password: 'password123'
    };
    
    const registerResponse = await fetch(`${API_BASE}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(registerData)
    });
    
    if (registerResponse.ok) {
      const registerResult = await registerResponse.json();
      console.log('✅ User registration successful');
      console.log('Token received:', registerResult.token ? 'Yes' : 'No');
      
      // Test 3: Test delivery creation with auth
      console.log('\n3. Testing delivery creation...');
      const deliveryData = {
        customerId: 'test-customer-id',
        pickup: {
          address: '123 Pickup St',
          location: { type: 'Point', coordinates: [77.2090, 28.6139] }
        },
        drop: {
          address: '456 Drop Ave',
          location: { type: 'Point', coordinates: [77.2090, 28.6139] }
        },
        priority: 'normal'
      };
      
      const deliveryResponse = await fetch(`${API_BASE}/deliveries`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${registerResult.token}`
        },
        body: JSON.stringify(deliveryData)
      });
      
      if (deliveryResponse.ok) {
        const deliveryResult = await deliveryResponse.json();
        console.log('✅ Delivery creation successful');
        console.log('Delivery ID:', deliveryResult._id);
      } else {
        const errorText = await deliveryResponse.text();
        console.log('❌ Delivery creation failed:', errorText);
      }
      
    } else {
      const errorText = await registerResponse.text();
      console.log('❌ User registration failed:', errorText);
    }
    
  } catch (error) {
    console.log('❌ Test failed:', error.message);
  }
}

// Run the test
testAPI();
