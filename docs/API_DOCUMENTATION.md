# API Documentation

Complete reference for the Drone Operations Coordinator Backend API.

## Base URL

```
Development: http://localhost:3001/api
Production: https://your-backend-url.com/api
```

---

## Authentication

Currently using **Google Service Account** authentication for Google Sheets API.

No user authentication required for API endpoints (add in production if needed).

---

## Endpoints

### Health Check

**GET** `/health`

Check if API server is running.

**Response:**
```json
{
  "success": true,
  "message": "Drone Coordinator API is running",
  "timestamp": "2026-02-10T12:00:00.000Z",
  "spreadsheetId": "your_spreadsheet_id"
}
```

---

### Get All Data

**GET** `/all`

Fetch all pilots, drones, and missions in one request (optimized).

**Response:**
```json
{
  "success": true,
  "data": {
    "pilots": [...],
    "drones": [...],
    "missions": [...]
  }
}
```

---

### Pilots

#### Get All Pilots

**GET** `/pilots`

Fetch all pilots from Google Sheets.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "P001",
      "name": "Arjun",
      "skills": ["Mapping", "Survey"],
      "certifications": ["DGCA", "Night Ops"],
      "location": "Bangalore",
      "status": "Available",
      "currentAssignment": null,
      "availableFrom": "2026-02-05"
    }
  ]
}
```

#### Get Single Pilot

**GET** `/pilots/:pilotId`

Fetch specific pilot by ID.

**Parameters:**
- `pilotId` (path) - Pilot ID (e.g., "P001")

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "P001",
    "name": "Arjun",
    "skills": ["Mapping", "Survey"],
    "certifications": ["DGCA", "Night Ops"],
    "location": "Bangalore",
    "status": "Available",
    "currentAssignment": null,
    "availableFrom": "2026-02-05"
  }
}
```

#### Update Pilot Status

**PUT** `/pilots/:pilotId/status`

Update a pilot's status.

**Parameters:**
- `pilotId` (path) - Pilot ID
- `status` (body) - New status: "Available", "Assigned", "On Leave"

**Request Body:**
```json
{
  "status": "On Leave"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Pilot P001 status updated to On Leave",
  "data": {
    "pilotId": "P001",
    "status": "On Leave"
  }
}
```

**Syncs to Google Sheets:** Column F (status)

#### Update Pilot Assignment

**PUT** `/pilots/:pilotId/assignment`

Assign pilot to a mission.

**Parameters:**
- `pilotId` (path) - Pilot ID
- `currentAssignment` (body) - Mission ID or null

**Request Body:**
```json
{
  "currentAssignment": "PRJ001"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Pilot P001 assignment updated",
  "data": {
    "pilotId": "P001",
    "currentAssignment": "PRJ001"
  }
}
```

**Syncs to Google Sheets:**
- Column F (status) → "Assigned"
- Column G (current_assignment) → "PRJ001"

---

### Drones

#### Get All Drones

**GET** `/drones`

Fetch all drones from Google Sheets.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "D001",
      "model": "DJI M300",
      "capabilities": ["LiDAR", "RGB"],
      "status": "Available",
      "location": "Bangalore",
      "currentAssignment": null,
      "maintenanceDue": "2026-03-01"
    }
  ]
}
```

#### Update Drone Status

**PUT** `/drones/:droneId/status`

Update a drone's status.

**Parameters:**
- `droneId` (path) - Drone ID
- `status` (body) - New status: "Available", "Maintenance", "Deployed"

**Request Body:**
```json
{
  "status": "Maintenance"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Drone D001 status updated to Maintenance",
  "data": {
    "droneId": "D001",
    "status": "Maintenance"
  }
}
```

**Syncs to Google Sheets:** Column D (status)

---

### Missions

#### Get All Missions

**GET** `/missions`

Fetch all missions from Google Sheets.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "PRJ001",
      "client": "Client A",
      "location": "Bangalore",
      "requiredSkills": ["Mapping"],
      "requiredCerts": ["DGCA"],
      "startDate": "2026-02-06",
      "endDate": "2026-02-08",
      "priority": "High",
      "assignedPilot": null,
      "assignedDrone": null
    }
  ]
}
```

#### Update Mission Assignment

**PUT** `/missions/:missionId/assignment`

Assign pilot and/or drone to a mission.

**Parameters:**
- `missionId` (path) - Mission ID
- `assignedPilot` (body, optional) - Pilot ID or null
- `assignedDrone` (body, optional) - Drone ID or null

**Request Body:**
```json
{
  "assignedPilot": "P001",
  "assignedDrone": "D001"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Mission PRJ001 updated",
  "data": {
    "missionId": "PRJ001",
    "assignedPilot": "P001",
    "assignedDrone": "D001"
  }
}
```

**Syncs to Google Sheets:**
- Column I (assigned_pilot)
- Column J (assigned_drone)

---

## Error Responses

All errors follow this format:

```json
{
  "success": false,
  "error": "Error message here"
}
```

### Common Error Codes

| Status Code | Meaning |
|-------------|---------|
| 400 | Bad Request - Missing required fields |
| 404 | Not Found - Pilot/Drone/Mission doesn't exist |
| 500 | Internal Server Error - Backend or Google Sheets issue |

### Example Errors

**404 Not Found:**
```json
{
  "success": false,
  "error": "Pilot not found"
}
```

**400 Bad Request:**
```json
{
  "success": false,
  "error": "Status is required"
}
```

**500 Internal Error:**
```json
{
  "success": false,
  "error": "Failed to update Google Sheets"
}
```

---

## Data Models

### Pilot Object
```typescript
{
  id: string;              // e.g., "P001"
  name: string;            // e.g., "Arjun"
  skills: string[];        // e.g., ["Mapping", "Survey"]
  certifications: string[];// e.g., ["DGCA", "Night Ops"]
  location: string;        // e.g., "Bangalore"
  status: string;          // "Available" | "Assigned" | "On Leave"
  currentAssignment: string | null;  // e.g., "PRJ001" or null
  availableFrom: string;   // e.g., "2026-02-05"
}
```

### Drone Object
```typescript
{
  id: string;              // e.g., "D001"
  model: string;           // e.g., "DJI M300"
  capabilities: string[];  // e.g., ["LiDAR", "RGB"]
  status: string;          // "Available" | "Maintenance" | "Deployed"
  location: string;        // e.g., "Bangalore"
  currentAssignment: string | null;
  maintenanceDue: string;  // e.g., "2026-03-01"
}
```

### Mission Object
```typescript
{
  id: string;              // e.g., "PRJ001"
  client: string;          // e.g., "Client A"
  location: string;        // e.g., "Bangalore"
  requiredSkills: string[];// e.g., ["Mapping"]
  requiredCerts: string[]; // e.g., ["DGCA"]
  startDate: string;       // e.g., "2026-02-06"
  endDate: string;         // e.g., "2026-02-08"
  priority: string;        // "Standard" | "High" | "Urgent"
  assignedPilot: string | null;
  assignedDrone: string | null;
}
```

---

## Rate Limits

Currently no rate limiting implemented.

**Recommended for production:**
- 100 requests per 15 minutes per IP
- Implement using `express-rate-limit` package

---

## CORS

### Development
- Allows all origins (`*`)

### Production
Set `FRONTEND_URL` in environment variables:
```env
FRONTEND_URL=https://your-frontend-domain.com
```

Backend will only accept requests from this domain.

---

## Example Usage

### JavaScript (Fetch API)

```javascript
// Get all pilots
const pilots = await fetch('http://localhost:3001/api/pilots')
  .then(res => res.json());

// Update pilot status
await fetch('http://localhost:3001/api/pilots/P001/status', {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ status: 'On Leave' })
});

// Assign pilot to mission
await fetch('http://localhost:3001/api/pilots/P001/assignment', {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ currentAssignment: 'PRJ001' })
});
```

### cURL

```bash
# Health check
curl http://localhost:3001/api/health

# Get pilots
curl http://localhost:3001/api/pilots

# Update pilot status
curl -X PUT http://localhost:3001/api/pilots/P001/status \
  -H "Content-Type: application/json" \
  -d '{"status":"On Leave"}'

# Assign pilot
curl -X PUT http://localhost:3001/api/pilots/P001/assignment \
  -H "Content-Type: application/json" \
  -d '{"currentAssignment":"PRJ001"}'

# Update mission
curl -X PUT http://localhost:3001/api/missions/PRJ001/assignment \
  -H "Content-Type: application/json" \
  -d '{"assignedPilot":"P001","assignedDrone":"D001"}'
```

### Python

```python
import requests

# Get all data
response = requests.get('http://localhost:3001/api/all')
data = response.json()

# Update pilot status
requests.put(
    'http://localhost:3001/api/pilots/P001/status',
    json={'status': 'On Leave'}
)
```

---

## Testing

Use the included test script:

```bash
cd backend
npm test
```

Or test manually:

```bash
# 1. Start server
npm run dev

# 2. Test endpoints
curl http://localhost:3001/api/health
curl http://localhost:3001/api/pilots

# 3. Make a change
curl -X PUT http://localhost:3001/api/pilots/P001/status \
  -H "Content-Type: application/json" \
  -d '{"status":"On Leave"}'

# 4. Check Google Sheet to verify sync!
```

---

## Webhooks (Future Enhancement)

Not currently implemented, but could add:

```javascript
// POST /webhooks/sheet-update
// Triggered when Google Sheet changes manually
// Updates frontend in real-time via WebSocket
```

---

## Performance

### Response Times (typical)
- Health check: < 50ms
- GET requests: 100-300ms (depends on Google Sheets)
- PUT requests: 500-1500ms (writing to Sheets)

### Optimization Tips
1. Use `/api/all` to fetch everything at once
2. Cache results on frontend
3. Batch updates when possible
4. Use WebSockets for real-time updates (future)

---

## Security Recommendations

For production deployment:

1. **Add Authentication**
   ```javascript
   const jwt = require('jsonwebtoken');
   // Implement JWT middleware
   ```

2. **Add Rate Limiting**
   ```javascript
   const rateLimit = require('express-rate-limit');
   ```

3. **Validate Input**
   ```javascript
   const { body, validationResult } = require('express-validator');
   ```

4. **Use HTTPS Only**
   - Configure reverse proxy (Nginx)
   - Force SSL redirect

5. **Set Security Headers**
   ```javascript
   const helmet = require('helmet');
   app.use(helmet());
   ```

---

**API Version:** 1.0  
**Last Updated:** February 10, 2026
