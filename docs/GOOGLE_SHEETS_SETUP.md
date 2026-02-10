# 🔗 Google Sheets Integration - Complete Implementation Guide

## Overview

This guide will show you **exactly** how to add Google Sheets 2-way sync to the Drone Coordinator.

**What you'll build:**
- ✅ Read data from Google Sheets
- ✅ Write updates back to Google Sheets
- ✅ Real-time sync when pilot status changes
- ✅ Secure authentication with Google

**Time needed:** 30-45 minutes

---

## Step 1: Google Cloud Setup (10 minutes)

### 1.1 Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Click **"New Project"**
3. Name: `drone-coordinator`
4. Click **"Create"**

### 1.2 Enable Google Sheets API

1. In Google Cloud Console, go to **"APIs & Services"** → **"Library"**
2. Search for **"Google Sheets API"**
3. Click on it, then click **"Enable"**

### 1.3 Create Service Account

1. Go to **"APIs & Services"** → **"Credentials"**
2. Click **"Create Credentials"** → **"Service Account"**
3. Name: `drone-coordinator-service`
4. Click **"Create and Continue"**
5. Role: Select **"Editor"** (or "Google Sheets API → Sheets Editor")
6. Click **"Done"**

### 1.4 Generate Credentials JSON

1. Click on the service account you just created
2. Go to **"Keys"** tab
3. Click **"Add Key"** → **"Create new key"**
4. Choose **JSON**
5. Click **"Create"**
6. **Download the JSON file** (save as `credentials.json`)

---

## Step 2: Upload Your CSV Files to Google Sheets (5 minutes)

### 2.1 Create New Google Sheet

1. Go to [Google Sheets](https://sheets.google.com)
2. Click **"Blank"** to create new sheet
3. Name it: `Skylark Drone Operations`

### 2.2 Create Three Sheets

Create 3 tabs (sheets) within the document:
1. **pilot_roster**
2. **drone_fleet**
3. **missions**

### 2.3 Import CSV Data

**For pilot_roster sheet:**
1. Click on the `pilot_roster` tab
2. Go to File → Import → Upload
3. Select `pilot_roster.csv`
4. Import location: Replace current sheet
5. Click "Import data"

**Repeat for drone_fleet and missions sheets**

### 2.4 Get Your Spreadsheet ID

1. Look at the URL of your Google Sheet
2. URL format: `https://docs.google.com/spreadsheets/d/YOUR_SPREADSHEET_ID/edit`
3. Copy the **SPREADSHEET_ID** part
4. Save this for later!

### 2.5 Share Sheet with Service Account

1. In your Google Sheet, click **"Share"**
2. Paste the **service account email** from credentials.json (looks like: `drone-coordinator-service@project-name.iam.gserviceaccount.com`)
3. Give it **"Editor"** access
4. Click **"Share"**

---

## Step 3: Create Backend Server (15 minutes)

### 3.1 Create Project Structure

```bash
mkdir drone-coordinator-backend
cd drone-coordinator-backend
npm init -y
```

### 3.2 Install Dependencies

```bash
npm install express googleapis cors dotenv
npm install --save-dev nodemon
```

### 3.3 Create `.env` File

Create a file named `.env`:

```env
SPREADSHEET_ID=your_spreadsheet_id_here
PORT=3001
NODE_ENV=development
```

Replace `your_spreadsheet_id_here` with your actual spreadsheet ID from Step 2.4.

### 3.4 Add `credentials.json`

Copy the `credentials.json` file you downloaded in Step 1.4 into this folder.

**IMPORTANT:** Add to `.gitignore`:
```
credentials.json
.env
node_modules/
```

### 3.5 Create `server.js`

Create a file named `server.js`:

```javascript
const express = require('express');
const { google } = require('googleapis');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Google Sheets Setup
const auth = new google.auth.GoogleAuth({
  keyFile: 'credentials.json',
  scopes: ['https://www.googleapis.com/auth/spreadsheets'],
});

const sheets = google.sheets({ version: 'v4', auth });
const SPREADSHEET_ID = process.env.SPREADSHEET_ID;

// Helper function to convert sheet row to pilot object
function rowToPilot(row) {
  return {
    id: row[0],
    name: row[1],
    skills: row[2] ? row[2].split(', ') : [],
    certifications: row[3] ? row[3].split(', ') : [],
    location: row[4],
    status: row[5],
    currentAssignment: row[6] === '–' || row[6] === '' ? null : row[6],
    availableFrom: row[7]
  };
}

function rowToDrone(row) {
  return {
    id: row[0],
    model: row[1],
    capabilities: row[2] ? row[2].split(', ') : [],
    status: row[3],
    location: row[4],
    currentAssignment: row[5] === '–' || row[5] === '' ? null : row[5],
    maintenanceDue: row[6]
  };
}

function rowToMission(row) {
  return {
    id: row[0],
    client: row[1],
    location: row[2],
    requiredSkills: row[3] ? row[3].split(', ') : [],
    requiredCerts: row[4] ? row[4].split(', ') : [],
    startDate: row[5],
    endDate: row[6],
    priority: row[7],
    assignedPilot: row[8] === '–' || row[8] === '' ? null : row[8],
    assignedDrone: row[9] === '–' || row[9] === '' ? null : row[9]
  };
}

// ==================== API ENDPOINTS ====================

// GET: Read all pilots
app.get('/api/pilots', async (req, res) => {
  try {
    const result = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: 'pilot_roster!A2:H', // Skip header row
    });

    const rows = result.data.values || [];
    const pilots = rows.map(rowToPilot);

    res.json({ success: true, data: pilots });
  } catch (error) {
    console.error('Error reading pilots:', error);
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
    const drones = rows.map(rowToDrone);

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
      range: 'missions!A2:J', // Includes assignedPilot and assignedDrone
    });

    const rows = result.data.values || [];
    const missions = rows.map(rowToMission);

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

    // First, get all pilots to find the row number
    const result = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: 'pilot_roster!A2:A',
    });

    const rows = result.data.values || [];
    const rowIndex = rows.findIndex(row => row[0] === pilotId);

    if (rowIndex === -1) {
      return res.status(404).json({ success: false, error: 'Pilot not found' });
    }

    // Update status (column F = index 5, but row is 2-indexed because of header)
    const actualRow = rowIndex + 2;
    await sheets.spreadsheets.values.update({
      spreadsheetId: SPREADSHEET_ID,
      range: `pilot_roster!F${actualRow}`,
      valueInputOption: 'RAW',
      resource: {
        values: [[status]]
      }
    });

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
    
    // Update both assignment (column G) and status (column F)
    await sheets.spreadsheets.values.batchUpdate({
      spreadsheetId: SPREADSHEET_ID,
      resource: {
        valueInputOption: 'RAW',
        data: [
          {
            range: `pilot_roster!F${actualRow}`,
            values: [['Assigned']]
          },
          {
            range: `pilot_roster!G${actualRow}`,
            values: [[currentAssignment || '–']]
          }
        ]
      }
    });

    res.json({ 
      success: true, 
      message: `Pilot ${pilotId} assigned to ${currentAssignment}`,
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

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    success: true, 
    message: 'Drone Coordinator API is running',
    timestamp: new Date().toISOString()
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Drone Coordinator API running on http://localhost:${PORT}`);
  console.log(`📊 Spreadsheet ID: ${SPREADSHEET_ID}`);
  console.log(`✅ Ready to sync with Google Sheets!`);
});
```

### 3.6 Update `package.json`

Add these scripts to `package.json`:

```json
{
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  }
}
```

### 3.7 Test the Backend

```bash
npm run dev
```

You should see:
```
🚀 Drone Coordinator API running on http://localhost:3001
📊 Spreadsheet ID: your-id-here
✅ Ready to sync with Google Sheets!
```

**Test endpoints:**
```bash
# Test health check
curl http://localhost:3001/api/health

# Test reading pilots
curl http://localhost:3001/api/pilots

# Test updating pilot status
curl -X PUT http://localhost:3001/api/pilots/P001/status \
  -H "Content-Type: application/json" \
  -d '{"status":"On Leave"}'
```

---

## Step 4: Update Frontend to Use Backend (10 minutes)

### 4.1 Create Updated `index.html`

Replace the data initialization section in `index.html`:

```javascript
// OLD CODE (remove this):
const INITIAL_DATA = {
  pilots: [...],
  drones: [...],
  missions: [...]
};

// NEW CODE (add this):
const API_URL = 'http://localhost:3001/api';

// Fetch data from backend
async function loadDataFromSheets() {
  try {
    const [pilotsRes, dronesRes, missionsRes] = await Promise.all([
      fetch(`${API_URL}/pilots`),
      fetch(`${API_URL}/drones`),
      fetch(`${API_URL}/missions`)
    ]);

    const pilots = await pilotsRes.json();
    const drones = await dronesRes.json();
    const missions = await missionsRes.json();

    return {
      pilots: pilots.data || [],
      drones: drones.data || [],
      missions: missions.data || []
    };
  } catch (error) {
    console.error('Error loading data:', error);
    // Fallback to sample data if backend is unavailable
    return FALLBACK_DATA;
  }
}

const FALLBACK_DATA = {
  pilots: [
    { id: 'P001', name: 'Arjun', skills: ['Mapping', 'Survey'], certifications: ['DGCA', 'Night Ops'], location: 'Bangalore', status: 'Available', currentAssignment: null, availableFrom: '2026-02-05' },
    // ... rest of sample data
  ],
  drones: [...],
  missions: [...]
};
```

### 4.2 Update the Main Component

```javascript
function DroneCoordinatorApp() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  // ... other state

  // Load data on mount
  useEffect(() => {
    async function init() {
      setLoading(true);
      const initialData = await loadDataFromSheets();
      setData(initialData);
      setLoading(false);
    }
    init();
  }, []);

  // Function to sync updates to backend
  const syncToSheets = async (operation) => {
    try {
      switch (operation.type) {
        case 'update_pilot_status':
          await fetch(`${API_URL}/pilots/${operation.pilotId}/status`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: operation.status })
          });
          break;

        case 'assign_pilot':
          await fetch(`${API_URL}/pilots/${operation.pilotId}/assignment`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ currentAssignment: operation.missionId })
          });

          await fetch(`${API_URL}/missions/${operation.missionId}/assignment`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ assignedPilot: operation.pilotId })
          });
          break;
      }
    } catch (error) {
      console.error('Sync error:', error);
    }
  };

  // Update assignment logic to include sync
  const assignPilotToMission = async (pilotId, missionId) => {
    // ... validation logic ...

    // Update local state
    const mission = data.missions.find(m => m.id === missionId);
    const pilot = data.pilots.find(p => p.id === pilotId);
    
    if (mission && pilot) {
      mission.assignedPilot = pilotId;
      pilot.status = 'Assigned';
      pilot.currentAssignment = missionId;

      setData({...data}); // Trigger re-render

      // Sync to Google Sheets
      await syncToSheets({
        type: 'assign_pilot',
        pilotId,
        missionId
      });
    }
  };

  if (loading) {
    return <div>Loading data from Google Sheets...</div>;
  }

  // ... rest of component
}
```

---

## Step 5: Add Mission Assignment Columns to Google Sheet

Your `missions` sheet needs two extra columns:

1. Go to your Google Sheet → `missions` tab
2. Add these column headers to columns I and J:
   - Column I: `assigned_pilot`
   - Column J: `assigned_drone`
3. Fill with `–` for unassigned missions

---

## Step 6: Deploy Backend (Optional)

### Deploy to Render.com (Free)

1. Push your backend code to GitHub
2. Go to [render.com](https://render.com)
3. Click **"New +"** → **"Web Service"**
4. Connect your GitHub repository
5. Settings:
   - Name: `drone-coordinator-api`
   - Environment: `Node`
   - Build Command: `npm install`
   - Start Command: `npm start`
6. Add Environment Variables:
   - `SPREADSHEET_ID`: your spreadsheet ID
7. Upload `credentials.json` as a secret file
8. Click **"Create Web Service"**

### Deploy to Railway.app (Free)

```bash
npm install -g @railway/cli
railway login
railway init
railway up
railway variables set SPREADSHEET_ID=your-id-here
# Upload credentials.json via dashboard
```

### Update Frontend API URL

Once deployed, update `API_URL` in frontend:

```javascript
const API_URL = 'https://your-backend-url.com/api';
// e.g., 'https://drone-coordinator-api.onrender.com/api'
```

---

## Step 7: Test End-to-End

1. **Open the frontend** (index.html)
2. **Make an assignment:** `"Assign P001 to PRJ001"`
3. **Check Google Sheet:** You should see the update!
4. **Change status in Sheet:** Change P002 status to "On Leave"
5. **Refresh frontend:** You should see the new status!

---

## 🎉 Done!

You now have **full 2-way Google Sheets sync**!

### What You Built:
- ✅ Frontend reads from Google Sheets on load
- ✅ Backend syncs updates back to Sheets
- ✅ Real-time data persistence
- ✅ Secure authentication with service account

### Common Issues & Solutions:

**Issue:** "Permission denied" error
**Fix:** Make sure you shared the Sheet with the service account email

**Issue:** "Spreadsheet not found"
**Fix:** Double-check your SPREADSHEET_ID in .env

**Issue:** "CORS error"
**Fix:** Make sure `app.use(cors())` is in server.js

**Issue:** Data not updating in Sheet
**Fix:** Check that column ranges match your sheet structure

---

## 📚 Next Steps

Want to add more features?

1. **Add caching** (Redis) to reduce API calls
2. **Add WebSockets** for real-time updates
3. **Add authentication** for multiple users
4. **Add audit logging** to track changes
5. **Migrate to database** (PostgreSQL) for better performance

Need help? Check the complete code examples above!
