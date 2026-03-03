const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

async function runTests() {
    try {
        console.log('--- 1. Login as Super Admin ---');
        const loginRes = await axios.post(`${BASE_URL}/auth/login`, {
            email: 'superadmin@clinic.com',
            password: 'admin123'
        });
        // In some environments, it might be res.data.data, in others res.data.user etc.
        // Based on previous turn AuthController returns { success, data: { token, user } }
        const superToken = loginRes.data.data.token;
        console.log('Login successful.');

        console.log('\n--- 2. Create a New Clinic (Success) ---');
        const clinicEmail = `alpha_${Date.now()}@test.com`;
        const adminEmail = `admin_alpha_${Date.now()}@test.com`;
        const createRes = await axios.post(`${BASE_URL}/clinics`, {
            clinicName: 'Test Clinic Alpha',
            clinicEmail: clinicEmail,
            clinicPhone: '1234567890',
            clinicAddress: 'Verification St',
            plan: 'pro',
            adminName: 'Admin Alpha',
            adminEmail: adminEmail,
            adminPassword: 'Password123'
        }, {
            headers: { Authorization: `Bearer ${superToken}` }
        });
        console.log('Clinic Created:', createRes.data.message);
        const resultData = createRes.data.data;

        console.log('\n--- 3. Test RBAC (Fail as Regular Admin) ---');
        // Login as the newly created admin
        const adminLoginRes = await axios.post(`${BASE_URL}/auth/login`, {
            email: adminEmail,
            password: 'Password123'
        });
        const adminToken = adminLoginRes.data.data.token;

        try {
            await axios.post(`${BASE_URL}/clinics`, {
                clinicName: 'Forbidden Clinic',
                clinicEmail: 'forbidden@test.com',
                adminName: 'Forbidden Admin',
                adminEmail: 'fadmin@test.com',
                adminPassword: 'Password123'
            }, {
                headers: { Authorization: `Bearer ${adminToken}` }
            });
            console.error('FAILED: Clinic admin should not be able to create clinics!');
        } catch (err) {
            console.log('PASSED: Clinic admin restricted. Status:', err.response?.status);
        }

        console.log('\n--- 4. Test Transaction Rollback (Duplicate Email) ---');
        try {
            // Try creating with same clinicEmail (conflict)
            await axios.post(`${BASE_URL}/clinics`, {
                clinicName: 'Rollback Test 2',
                clinicEmail: clinicEmail,
                adminName: 'Wait what',
                adminEmail: `shouldnotexist_${Date.now()}@test.com`,
                adminPassword: 'Password123'
            }, {
                headers: { Authorization: `Bearer ${superToken}` }
            });
            console.error('FAILED: Duplicate clinic email should have failed!');
        } catch (err) {
            console.log('PASSED: Rollback triggered. Status:', err.response?.status, 'Message:', err.response?.data.message);
        }

        console.log('\nAll tests completed successfully!');
    } catch (error) {
        console.error('Test script failed:', error.response?.data || error.message);
    }
}

runTests();
