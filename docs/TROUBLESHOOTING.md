# Troubleshooting Guide

Common issues and solutions for the Drone Operations Coordinator.

---

## Frontend Issues

### ❌ Blank Page / Nothing Loads

**Symptoms:**
- Browser shows blank white page
- No error messages visible

**Solutions:**

1. **Check browser console:**
   ```
   Right-click → Inspect → Console tab
   Look for red error messages
   ```

2. **Common fixes:**
   - Refresh page (Ctrl/Cmd + R)
   - Clear cache (Ctrl/Cmd + Shift + R)
   - Try incognito mode
   - Try different browser

3. **Verify file integrity:**
   ```bash
   # Make sure file isn't corrupted
   head -n 1 frontend/index.html
   # Should show: <!DOCTYPE html>
   ```

### ❌ "Backend not responding" Message

**Symptoms:**
- Red "Offline Mode" badge
- Can't sync to Google Sheets

**Solutions:**

1. **Check if backend is running:**
   ```bash
   curl http://localhost:3001/api/health
   # Should return JSON with success: true
   ```

2. **If backend not running:**
   ```bash
   cd backend
   npm run dev
   # Check for errors in terminal
   ```

3. **Check API URL:**
   - Open `frontend/index-integrated.html`
   - Find line with `const API_URL`
   - Verify it matches your backend URL

4. **Check CORS:**
   ```bash
   # Look for CORS errors in browser console
   # If present, add FRONTEND_URL to backend .env
   ```

### ❌ Chat Not Scrolling

**Symptoms:**
- New messages don't scroll into view
- Can't see latest responses

**Solutions:**
- Refresh page
- Click in message area
- Scroll manually
- Clear browser cache

### ❌ Assignments Not Working

**Symptoms:**
- "Assignment successful" but nothing changes
- Conflicts not detected

**Solutions:**

1. **Check query format:**
   ```
   ✅ Correct: "Assign P001 to PRJ001"
   ❌ Wrong: "Assign pilot 1 to project 1"
   ```

2. **Verify IDs exist:**
   - First run: "Show pilot status"
   - Note actual IDs (P001, P002, etc.)
   - Use exact IDs in assignment

---

## Backend Issues

### ❌ "Cannot find module 'express'"

**Symptoms:**
```
Error: Cannot find module 'express'
```

**Solutions:**
```bash
cd backend
npm install
# This installs all dependencies
```

### ❌ "SPREADSHEET_ID not set"

**Symptoms:**
```
❌ ERROR: SPREADSHEET_ID not set in environment variables
```

**Solutions:**

1. **Create .env file:**
   ```bash
   cd backend
   cp .env.example .env
   ```

2. **Add your Spreadsheet ID:**
   ```env
   SPREADSHEET_ID=your_actual_spreadsheet_id_here
   ```

3. **Get Spreadsheet ID from URL:**
   ```
   URL: https://docs.google.com/spreadsheets/d/1ABC123XYZ/edit
   ID:  1ABC123XYZ
   ```

### ❌ "Permission denied" from Google Sheets

**Symptoms:**
```
Error: The caller does not have permission
```

**Solutions:**

1. **Check service account email:**
   ```bash
   # Find in credentials.json
   cat backend/credentials.json | grep client_email
   ```

2. **Share Google Sheet:**
   - Open your Google Sheet
   - Click "Share" button
   - Paste service account email
   - Give "Editor" access
   - Click "Share"

3. **Verify credentials file:**
   ```bash
   # Make sure file exists
   ls -la backend/credentials.json
   
   # Check it's valid JSON
   cat backend/credentials.json | python -m json.tool
   ```

### ❌ "Spreadsheet not found"

**Symptoms:**
```
Error: Spreadsheet not found
```

**Solutions:**

1. **Verify Spreadsheet ID:**
   - Check .env file
   - Compare with Sheet URL
   - No spaces, exact match

2. **Check Sheet is accessible:**
   - Open Sheet URL in browser
   - Make sure you can view it
   - Check it's shared with service account

### ❌ Port Already in Use

**Symptoms:**
```
Error: listen EADDRINUSE: address already in use :::3001
```

**Solutions:**

**Option 1: Kill existing process**
```bash
# Find process using port 3001
lsof -i :3001

# Kill it (replace PID with actual number)
kill -9 PID
```

**Option 2: Use different port**
```bash
# In backend/.env
PORT=3002

# Then update frontend API_URL to match
```

### ❌ npm run dev Not Working

**Symptoms:**
```
'nodemon' is not recognized as an internal or external command
```

**Solutions:**
```bash
# Install dependencies
npm install

# Or run without nodemon
node server.js
```

---

## Google Sheets Issues

### ❌ Data Not Syncing to Sheet

**Symptoms:**
- Assignment successful in app
- Google Sheet not updating

**Solutions:**

1. **Check backend logs:**
   ```bash
   # Look for "✅ Updated pilot..." messages
   # If missing, sync failed
   ```

2. **Verify column mapping:**
   ```
   pilot_roster sheet:
   A=pilot_id, B=name, C=skills, D=certifications,
   E=location, F=status, G=current_assignment, H=available_from
   ```

3. **Check for protected ranges:**
   - Sheet → Data → Protected sheets and ranges
   - Make sure service account has edit access

4. **Test manually:**
   ```bash
   curl -X PUT http://localhost:3001/api/pilots/P001/status \
     -H "Content-Type: application/json" \
     -d '{"status":"On Leave"}'
   
   # Check Sheet immediately after
   ```

### ❌ Missing Columns in missions Sheet

**Symptoms:**
```
Error: Cannot read property '8' of undefined
```

**Solutions:**

1. **Add missing columns:**
   - Open missions sheet
   - Add column I: `assigned_pilot`
   - Add column J: `assigned_drone`

2. **Fill with defaults:**
   - Put `–` in empty cells
   - Or leave blank

### ❌ Data Format Errors

**Symptoms:**
- Skills showing as single string
- Wrong data types

**Solutions:**

**Skills/Certifications format:**
```
✅ Correct: "Mapping, Survey"
❌ Wrong: "Mapping; Survey"
❌ Wrong: "Mapping|Survey"
```

**Date format:**
```
✅ Correct: "2026-02-10"
✅ Correct: "02/10/2026"
❌ Wrong: "Feb 10"
```

---

## Deployment Issues

### ❌ Vercel Deployment Fails

**Symptoms:**
```
Error: Build failed
```

**Solutions:**

**For frontend:**
- No build needed! Just upload index.html
- Use `vercel --prod` to skip build

**For backend:**
```bash
# Add vercel.json
{
  "version": 2,
  "builds": [{ "src": "server.js", "use": "@vercel/node" }],
  "routes": [{ "src": "/(.*)", "dest": "server.js" }]
}
```

### ❌ Render Deployment - 503 Error

**Symptoms:**
- Deployment succeeds
- Service shows 503 error

**Solutions:**

1. **Check build logs:**
   - Look for npm install errors
   - Verify Node version (16+)

2. **Check environment variables:**
   - SPREADSHEET_ID must be set
   - Upload credentials.json as secret

3. **Check start command:**
   ```
   Should be: npm start
   Not: npm run dev
   ```

### ❌ CORS Errors in Production

**Symptoms:**
```
Access to fetch at 'https://backend...' from origin 'https://frontend...'
has been blocked by CORS policy
```

**Solutions:**

```bash
# In backend .env
FRONTEND_URL=https://your-frontend-domain.com

# Backend will automatically configure CORS
```

---

## Performance Issues

### ❌ Slow Response Times

**Symptoms:**
- Queries take >3 seconds
- UI feels laggy

**Solutions:**

1. **Use /api/all endpoint:**
   ```javascript
   // Instead of 3 requests:
   await fetch('/api/pilots');
   await fetch('/api/drones');
   await fetch('/api/missions');
   
   // Use 1 request:
   await fetch('/api/all');
   ```

2. **Check network:**
   ```bash
   # Test latency
   curl -w "@-" -o /dev/null -s http://localhost:3001/api/health <<EOF
   time_total: %{time_total}
   EOF
   ```

3. **Check Google Sheets:**
   - Large sheets (>1000 rows) are slower
   - Consider pagination

### ❌ Memory Leaks

**Symptoms:**
- Browser tab uses excessive RAM
- Page gets slower over time

**Solutions:**
- Refresh page periodically
- Close unused tabs
- Update to latest browser version

---

## Data Issues

### ❌ Pilot IDs Don't Match

**Symptoms:**
- "Pilot not found" errors
- Assignment fails

**Solutions:**

1. **Check ID format:**
   ```
   ✅ Correct: P001, P002, P003
   ❌ Wrong: pilot1, p001, P01
   ```

2. **Verify in Sheet:**
   - Open Google Sheet
   - Check column A (pilot_id)
   - IDs must be exact match

### ❌ Conflicts Not Detected

**Symptoms:**
- Double-bookings allowed
- Skill mismatches not caught

**Solutions:**

1. **Check date formats:**
   ```
   ✅ Correct: 2026-02-10
   ❌ Wrong: Feb 10
   ```

2. **Check skill names:**
   ```
   ✅ Correct: "Mapping, Survey"
   ❌ Wrong: "mapping, survey" (case matters!)
   ```

3. **Refresh data:**
   - Frontend may have stale data
   - Refresh page to reload from Sheets

---

## Testing Issues

### ❌ npm test Fails

**Symptoms:**
```
Error: Cannot find module 'dotenv'
```

**Solutions:**
```bash
cd backend
npm install
npm test
```

### ❌ Connection Test Fails

**Symptoms:**
```
❌ Connection failed: permission denied
```

**Solutions:**

1. **Follow checklist:**
   - [ ] credentials.json exists
   - [ ] .env has SPREADSHEET_ID
   - [ ] Sheet shared with service account
   - [ ] npm install completed

2. **Run verbose test:**
   ```bash
   node backend/test-connection.js
   # Read error messages carefully
   ```

---

## Quick Diagnostic Commands

```bash
# 1. Check backend health
curl http://localhost:3001/api/health

# 2. Check if backend running
lsof -i :3001

# 3. Check environment
cat backend/.env

# 4. Check credentials
ls -la backend/credentials.json

# 5. Test Google Sheets connection
cd backend && npm test

# 6. Check logs
# Look at terminal where npm run dev is running
```

---

## Still Having Issues?

### Debugging Checklist

- [ ] Node.js 16+ installed (`node --version`)
- [ ] npm installed (`npm --version`)
- [ ] Backend dependencies installed (`npm install` in backend/)
- [ ] .env file exists with SPREADSHEET_ID
- [ ] credentials.json exists in backend/
- [ ] Google Sheet shared with service account
- [ ] Columns I & J added to missions sheet
- [ ] Backend running (`npm run dev`)
- [ ] No CORS errors in browser console
- [ ] Correct API_URL in frontend

### Get Help

1. **Check backend logs** - Terminal where server is running
2. **Check browser console** - F12 → Console tab
3. **Read error messages** - They usually tell you what's wrong!
4. **Try in incognito** - Rules out cache issues
5. **Restart everything** - Backend, browser, computer

### Reset Everything

If all else fails:

```bash
# 1. Stop backend (Ctrl+C)

# 2. Clean install
cd backend
rm -rf node_modules package-lock.json
npm install

# 3. Verify setup
npm test

# 4. Restart
npm run dev

# 5. Hard refresh frontend
# Ctrl+Shift+R (Windows/Linux)
# Cmd+Shift+R (Mac)
```

---

**Most issues are solved by:**
1. Reading error messages carefully
2. Checking the console (backend terminal + browser)
3. Verifying all setup steps were completed
4. Refreshing/restarting

**When in doubt, check the setup guides:**
- `docs/GOOGLE_SHEETS_SETUP.md`
- `backend/README.md`
- `frontend/README.md`
