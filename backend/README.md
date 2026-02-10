# Drone Coordinator Backend API

Backend server for the Drone Operations Coordinator with Google Sheets integration.

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ installed
- Google Sheets with your drone data
- Google Cloud credentials (see setup guide)

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Set up environment variables
cp .env.example .env
# Edit .env and add your SPREADSHEET_ID

# 3. Add credentials.json
# Download from Google Cloud Console and place in this folder

# 4. Test connection
npm test

# 5. Start server
npm run dev
```

## 📋 Setup Guide

### Step 1: Google Cloud Setup

1. **Create Project**: [Google Cloud Console](https://console.cloud.google.com)
2. **Enable API**: Enable "Google Sheets API"
3. **Create Service Account**: 
   - Go to APIs & Services → Credentials
   - Create Credentials → Service Account
   - Download JSON key as `credentials.json`

### Step 2: Prepare Google Sheet

1. **Create Google Sheet** with 3 tabs:
   - `pilot_roster`
   - `drone_fleet`
   - `missions`

2. **Import CSV data** to each tab

3. **Add columns to missions sheet**:
   - Column I: `assigned_pilot`
   - Column J: `assigned_drone`

4. **Share sheet** with service account email
   - Email is in credentials.json: `client_email` field
   - Give "Editor" access

5. **Get Spreadsheet ID**:
   - From URL: `https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit`
   - Copy the ID and add to `.env`

### Step 3: Environment Setup

Create `.env` file:

```env
SPREADSHEET_ID=your_spreadsheet_id_here
PORT=3001
NODE_ENV=development
```

### Step 4: Test & Run

```bash
# Test connection
npm test

# Start development server
npm run dev

# Start production server
npm start
```

## 📡 API Endpoints

### Health Check
```bash
GET /api/health
```

### Get All Data
```bash
GET /api/all
# Returns: { pilots: [], drones: [], missions: [] }
```

### Pilots
```bash
GET  /api/pilots              # Get all pilots
GET  /api/pilots/:id          # Get single pilot
PUT  /api/pilots/:id/status   # Update pilot status
PUT  /api/pilots/:id/assignment # Update pilot assignment
```

### Drones
```bash
GET  /api/drones              # Get all drones
PUT  /api/drones/:id/status   # Update drone status
```

### Missions
```bash
GET  /api/missions            # Get all missions
PUT  /api/missions/:id/assignment # Update mission assignment
```

## 🧪 Testing

### Test Connection
```bash
npm test
```

### Test Endpoints
```bash
# Health check
curl http://localhost:3001/api/health

# Get pilots
curl http://localhost:3001/api/pilots

# Update pilot status
curl -X PUT http://localhost:3001/api/pilots/P001/status \
  -H "Content-Type: application/json" \
  -d '{"status":"On Leave"}'

# Assign pilot to mission
curl -X PUT http://localhost:3001/api/pilots/P001/assignment \
  -H "Content-Type: application/json" \
  -d '{"currentAssignment":"PRJ001"}'
```

## 🚢 Deployment

### Deploy to Render

1. Push code to GitHub
2. Go to [render.com](https://render.com)
3. New → Web Service
4. Connect repository
5. Settings:
   - Build: `npm install`
   - Start: `npm start`
6. Add environment variable: `SPREADSHEET_ID`
7. Upload `credentials.json` as secret file

### Deploy to Railway

```bash
npm install -g @railway/cli
railway login
railway init
railway up

# Add environment variables in dashboard
# Upload credentials.json in dashboard
```

### Deploy to Heroku

```bash
heroku create drone-coordinator-api
heroku config:set SPREADSHEET_ID=your_id_here

# Upload credentials.json
# (Use Heroku CLI or dashboard to add as config var)

git push heroku main
```

## 🔒 Security

### Environment Variables
- Never commit `.env` or `credentials.json`
- Use environment variables for all secrets
- Rotate service account keys regularly

### CORS
- In production, set `FRONTEND_URL` in .env
- Backend will only allow requests from that domain

### Rate Limiting (TODO)
Consider adding rate limiting for production:
```bash
npm install express-rate-limit
```

## 📁 Project Structure

```
backend/
├── server.js           # Main API server
├── test-connection.js  # Connection test script
├── package.json        # Dependencies
├── .env.example        # Environment template
├── .gitignore         # Git ignore rules
├── credentials.json   # Google credentials (DO NOT COMMIT!)
└── README.md          # This file
```

## 🐛 Troubleshooting

### Error: "Spreadsheet not found"
- Check SPREADSHEET_ID in .env
- Make sure it matches your Google Sheet URL

### Error: "Permission denied"
- Share the Sheet with service account email
- Email is in credentials.json: `client_email`
- Give "Editor" access

### Error: "Cannot find module 'googleapis'"
- Run: `npm install`

### Error: "CORS error" from frontend
- Add `FRONTEND_URL` to .env
- Or use `cors()` without origin in development

## 📚 API Response Format

### Success Response
```json
{
  "success": true,
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "error": "Error message"
}
```

## 🔄 Development Workflow

1. **Make changes** to server.js
2. **Server auto-restarts** (using nodemon)
3. **Test endpoint** with curl or Postman
4. **Check Google Sheet** for updates
5. **Commit changes** (never commit credentials!)

## 📞 Support

For issues:
1. Check troubleshooting section
2. Run `npm test` to verify connection
3. Check server logs for errors
4. Verify Google Sheet structure matches expected format

---

**Built for Skylark Drones Assignment**
