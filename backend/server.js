// server.js
// Backend API for Drone Operations Coordinator with Google Sheets Integration
// Author: Claude AI for Skylark Drones Assignment

const express = require('express');
const { google } = require('googleapis');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// ==================== MIDDLEWARE ====================
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? process.env.FRONTEND_URL 
    : '*'
}));
app.use(express.json());

// ==================== GOOGLE SHEETS SETUP ====================
const auth = new google.auth.GoogleAuth({
  keyFile: process.env.GOOGLE_CREDENTIALS_PATH || 'credentials.json',
  scopes: ['https://www.googleapis.com/auth/spreadsheets'],
});

const sheets = google.sheets({ version: 'v4', auth });
const SPREADSHEET_ID = process.env.SPREADSHEET_ID;

if (!SPREADSHEET_ID) {
  console.error('❌ ERROR: SPREADSHEET_ID not set in environment variables');
  process.exit(1);
}

// ==================== HELPER FUNCTIONS ====================

function rowToPilot(row) {
  if (!row || row.length === 0) return null;
  return {
    id: row[0] || '',
    name: row[1] || '',
    skills: row[2] ? row[2].split(', ').map(s => s.trim()) : [],
    certifications: row[3] ? row[3].split(', ').map(c => c.trim()) : [],
    location: row[4] || '',
    status: row[5] || 'Available',
    currentAssignment: (row[6] === '–' || row[6] === '' || !row[6]) ? null : row[6],
    availableFrom: row[7] || ''
  };
}

function rowToDrone(row) {
  if (!row || row.length === 0) return null;
  return {
    id: row[0] || '',
    model: row[1] || '',
    capabilities: row[2] ? row[2].split(', ').map(c => c.trim()) : [],
    status: row[3] || 'Available',
    location: row[4] || '',
    currentAssignment: (row[5] === '–' || row[5] === '' || !row[5]) ? null : row[5],
    maintenanceDue: row[6] || ''
  };
}

function rowToMission(row) {
  if (!row || row.length === 0) return null;
  return {
    id: row[0] || '',
    client: row[1] || '',
    location: row[2] || '',
    requiredSkills: row[3] ? row[3].split(', ').map(s => s.trim()) : [],
    requiredCerts: row[4] ? row[4].split(', ').map(c => c.trim()) : [],
    startDate: row[5] || '',
    endDate: row[6] || '',
    priority: row[7] || 'Standard',
    assignedPilot: (row[8] === '–' || row[8] === '' || !row[8]) ? null : row[8],
    assignedDrone: (row[9] === '–' || row[9] === '' || !row[9]) ? null : row[9]
  };
}

// ==================== API ENDPOINTS ====================

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Drone Coordinator API is running',
    timestamp: new Date().toISOString(),
    spreadsheetId: SPREADSHEET_ID
  });
});

// GET: Read all data at once
app.get('/api/all', async (req, res) => {
  try {
    const [pilotsResult, dronesResult, missionsResult] = await Promise.all([
      sheets.spreadsheets.values.get({
        spreadsheetId: SPREADSHEET_ID,
        range: 'pilot_roster!A2:H',
      }),
      sheets.spreadsheets.values.get({
        spreadsheetId: SPREADSHEET_ID,
        range: 'drone_fleet!A2:G',
      }),
      sheets.spreadsheets.values.get({
        spreadsheetId: SPREADSHEET_ID,
        range: 'missions!A2:J',
      })
    ]);

    const pilots = (pilotsResult.data.values || []).map(rowToPilot).filter(Boolean);
    const drones = (dronesResult.data.values || []).map(rowToDrone).filter(Boolean);
    const missions = (missionsResult.data.values || []).map(rowToMission).filter(Boolean);

    res.json({ 
      success: true, 
      data: { pilots, drones, missions }
    });
  } catch (error) {
    console.error('Error reading all data:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// GET: Read all pilots
app.get('/api/pilots', async (req, res) => {
  try {
    const result = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: 'pilot_roster!A2:H',
    });

    const rows = result.data.values || [];
    const pilots = rows.map(rowToPilot).filter(Boolean);

    res.json({ success: true, data: pilots });
  } catch (error) {
    console.error('Error reading pilots:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET: Read single pilot
app.get('/api/pilots/:pilotId', async (req, res) => {
  try {
    const { pilotId } = req.params;
    
    const result = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: 'pilot_roster!A2:H',
    });

    const rows = result.data.values || [];
    const pilot = rows.map(rowToPilot).find(p => p && p.id === pilotId);

    if (!pilot) {
      return res.status(404).json({ success: false, error: 'Pilot not found' });
    }

    res.json({ success: true, data: pilot });
  } catch (error) {
    console.error('Error reading pilot:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET: Read all drones
app.get('/api/drones', async (req, res) => {
  try {
    const result = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: 'drone_fleet!A2:G',
    });

    const rows = result.data.values || [];
    const drones = rows.map(rowToDrone).filter(Boolean);

    res.json({ success: true, data: drones });
  } catch (error) {
    console.error('Error reading drones:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET: Read all missions
app.get('/api/missions', async (req, res) => {
  try {
    const result = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: 'missions!A2:J',
    });

    const rows = result.data.values || [];
    const missions = rows.map(rowToMission).filter(Boolean);

    res.json({ success: true, data: missions });
  } catch (error) {
    console.error('Error reading missions:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT: Update pilot status
app.put('/api/pilots/:pilotId/status', async (req, res) => {
  try {
    const { pilotId } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ success: false, error: 'Status is required' });
    }

    // Get all pilots to find row
    const result = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: 'pilot_roster!A2:A',
    });

    const rows = result.data.values || [];
    const rowIndex = rows.findIndex(row => row[0] === pilotId);

    if (rowIndex === -1) {
      return res.status(404).json({ success: false, error: 'Pilot not found' });
    }

    // Update status (column F)
    const actualRow = rowIndex + 2;
    await sheets.spreadsheets.values.update({
      spreadsheetId: SPREADSHEET_ID,
      range: `pilot_roster!F${actualRow}`,
      valueInputOption: 'RAW',
      resource: {
        values: [[status]]
      }
    });

    console.log(`✅ Updated pilot ${pilotId} status to ${status}`);

    res.json({ 
      success: true, 
      message: `Pilot ${pilotId} status updated to ${status}`,
      data: { pilotId, status }
    });
  } catch (error) {
    console.error('Error updating pilot status:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT: Update pilot assignment
app.put('/api/pilots/:pilotId/assignment', async (req, res) => {
  try {
    const { pilotId } = req.params;
    const { currentAssignment } = req.body;

    const result = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: 'pilot_roster!A2:A',
    });

    const rows = result.data.values || [];
    const rowIndex = rows.findIndex(row => row[0] === pilotId);

    if (rowIndex === -1) {
      return res.status(404).json({ success: false, error: 'Pilot not found' });
    }

    const actualRow = rowIndex + 2;
    
    // Update both status and assignment
    await sheets.spreadsheets.values.batchUpdate({
      spreadsheetId: SPREADSHEET_ID,
      resource: {
        valueInputOption: 'RAW',
        data: [
          {
            range: `pilot_roster!F${actualRow}`,
            values: [[currentAssignment ? 'Assigned' : 'Available']]
          },
          {
            range: `pilot_roster!G${actualRow}`,
            values: [[currentAssignment || '–']]
          }
        ]
      }
    });

    console.log(`✅ Updated pilot ${pilotId} assignment to ${currentAssignment || 'none'}`);

    res.json({ 
      success: true, 
      message: `Pilot ${pilotId} assignment updated`,
      data: { pilotId, currentAssignment }
    });
  } catch (error) {
    console.error('Error updating pilot assignment:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT: Update mission assignment
app.put('/api/missions/:missionId/assignment', async (req, res) => {
  try {
    const { missionId } = req.params;
    const { assignedPilot, assignedDrone } = req.body;

    const result = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: 'missions!A2:A',
    });

    const rows = result.data.values || [];
    const rowIndex = rows.findIndex(row => row[0] === missionId);

    if (rowIndex === -1) {
      return res.status(404).json({ success: false, error: 'Mission not found' });
    }

    const actualRow = rowIndex + 2;
    const updates = [];

    // Update assigned pilot (column I)
    if (assignedPilot !== undefined) {
      updates.push({
        range: `missions!I${actualRow}`,
        values: [[assignedPilot || '–']]
      });
    }

    // Update assigned drone (column J)
    if (assignedDrone !== undefined) {
      updates.push({
        range: `missions!J${actualRow}`,
        values: [[assignedDrone || '–']]
      });
    }

    if (updates.length > 0) {
      await sheets.spreadsheets.values.batchUpdate({
        spreadsheetId: SPREADSHEET_ID,
        resource: {
          valueInputOption: 'RAW',
          data: updates
        }
      });
    }

    console.log(`✅ Updated mission ${missionId} assignments`);

    res.json({ 
      success: true, 
      message: `Mission ${missionId} updated`,
      data: { missionId, assignedPilot, assignedDrone }
    });
  } catch (error) {
    console.error('Error updating mission assignment:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT: Update drone status
app.put('/api/drones/:droneId/status', async (req, res) => {
  try {
    const { droneId } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ success: false, error: 'Status is required' });
    }

    const result = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: 'drone_fleet!A2:A',
    });

    const rows = result.data.values || [];
    const rowIndex = rows.findIndex(row => row[0] === droneId);

    if (rowIndex === -1) {
      return res.status(404).json({ success: false, error: 'Drone not found' });
    }

    const actualRow = rowIndex + 2;
    await sheets.spreadsheets.values.update({
      spreadsheetId: SPREADSHEET_ID,
      range: `drone_fleet!D${actualRow}`,
      valueInputOption: 'RAW',
      resource: {
        values: [[status]]
      }
    });

    console.log(`✅ Updated drone ${droneId} status to ${status}`);

    res.json({ 
      success: true, 
      message: `Drone ${droneId} status updated to ${status}`,
      data: { droneId, status }
    });
  } catch (error) {
    console.error('Error updating drone status:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ 
    success: false, 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    success: false, 
    error: 'Endpoint not found',
    path: req.path 
  });
});

// ==================== START SERVER ====================
app.listen(PORT, () => {
  console.log('');
  console.log('🚀 ========================================');
  console.log('   Drone Coordinator API Server');
  console.log('   ========================================');
  console.log(`   📡 Server: http://localhost:${PORT}`);
  console.log(`   📊 Spreadsheet ID: ${SPREADSHEET_ID}`);
  console.log(`   🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log('   ========================================');
  console.log('');
  console.log('   Available endpoints:');
  console.log('   GET  /api/health');
  console.log('   GET  /api/all');
  console.log('   GET  /api/pilots');
  console.log('   GET  /api/drones');
  console.log('   GET  /api/missions');
  console.log('   PUT  /api/pilots/:id/status');
  console.log('   PUT  /api/pilots/:id/assignment');
  console.log('   PUT  /api/missions/:id/assignment');
  console.log('   PUT  /api/drones/:id/status');
  console.log('');
  console.log('✅ Ready to sync with Google Sheets!');
  console.log('');
});

module.exports = app;
