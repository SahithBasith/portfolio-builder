// test-server.js
const http = require('http');

console.log('🔍 Testing server connection...');

const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/',
    method: 'GET'
};

const req = http.request(options, (res) => {
    console.log(`✅ Server is running! Status: ${res.statusCode}`);
    console.log(`📍 URL: http://localhost:3000`);
    console.log(`\nTry these pages:`);
    console.log(`   • http://localhost:3000/login`);
    console.log(`   • http://localhost:3000/register`);
    console.log(`   • http://localhost:3000/dashboard`);
});

req.on('error', (error) => {
    console.error('❌ Server is NOT running!');
    console.error(`   Error: ${error.message}`);
    console.error(`\n👉 Make sure to run: node server.js first`);
});

req.end();
