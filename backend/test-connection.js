// test-connection.js
// Quick test script to verify Google Sheets connection

const { google } = require('googleapis');
require('dotenv').config();

async function testConnection() {
  console.log('🔍 Testing Google Sheets connection...\n');

  // Check environment variables
  console.log('1️⃣ Checking environment variables...');
  const SPREADSHEET_ID = process.env.SPREADSHEET_ID;
  
  if (!SPREADSHEET_ID) {
    console.error('❌ SPREADSHEET_ID not found in .env file');
    console.log('   Create a .env file and add: SPREADSHEET_ID=your_id_here');
    process.exit(1);
  }
  console.log(`✅ Spreadsheet ID found: ${SPREADSHEET_ID}\n`);

  // Check credentials file
  console.log('2️⃣ Checking credentials.json...');
  const fs = require('fs');
  if (!fs.existsSync('credentials.json')) {
    console.error('❌ credentials.json not found');
    console.log('   Download it from Google Cloud Console');
    process.exit(1);
  }
  console.log('✅ credentials.json found\n');

  // Test API connection
  console.log('3️⃣ Testing Google Sheets API connection...');
  try {
    const auth = new google.auth.GoogleAuth({
      keyFile: 'credentials.json',
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    const sheets = google.sheets({ version: 'v4', auth });

    // Try to read pilots
    const result = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: 'pilot_roster!A1:H2',
    });

    console.log('✅ Successfully connected to Google Sheets!');
    console.log(`   Found ${result.data.values?.length || 0} rows\n`);

    if (result.data.values && result.data.values.length > 0) {
      console.log('📊 Sample data:');
      console.log('   Headers:', result.data.values[0]);
      if (result.data.values[1]) {
        console.log('   First row:', result.data.values[1]);
      }
    }

    console.log('\n✅ All tests passed! Your backend is ready to run.');
    console.log('\n📝 Next steps:');
    console.log('   1. Run: npm run dev');
    console.log('   2. Test: curl http://localhost:3001/api/health');
    console.log('   3. Try: curl http://localhost:3001/api/pilots\n');

  } catch (error) {
    console.error('❌ Connection failed:', error.message);
    
    if (error.message.includes('permission')) {
      console.log('\n💡 Fix: Make sure you shared the Sheet with the service account email');
      console.log('   Email is in credentials.json: client_email field');
    } else if (error.message.includes('not found')) {
      console.log('\n💡 Fix: Check your SPREADSHEET_ID in .env');
    } else {
      console.log('\n💡 Full error:', error);
    }
    process.exit(1);
  }
}

testConnection();
