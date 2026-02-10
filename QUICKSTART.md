# ⚡ QUICK START GUIDE

Get up and running in **2-30 minutes** depending on your choice.

---

## 🎯 Choose Your Path

### Path 1: Demo Mode (2 Minutes) ⭐ FASTEST
**No setup, no backend, just works!**

Perfect for:
- Quick demos
- Testing AI features
- Showcasing to stakeholders

### Path 2: Full System (30 Minutes)
**Complete Google Sheets integration**

Perfect for:
- Production use
- Real data persistence
- Team collaboration

---

## Path 1: Demo Mode (2 Minutes)

### Step 1: Open Frontend (30 seconds)

```bash
# Option A: Just double-click
Open: frontend/index.html in your browser

# Option B: Serve locally
cd frontend
npx serve .
# Open: http://localhost:3000
```

### Step 2: Start Using! (90 seconds)

Try these commands:

```
"Show available pilots"
"Assign P001 to PRJ001"
"Show urgent missions"
"Check for conflicts"
```

**✅ Done! You're using the AI coordinator.**

### What Works:
- ✅ All AI features
- ✅ Pilot queries
- ✅ Assignments
- ✅ Conflict detection
- ✅ Smart recommendations

### What Doesn't:
- ❌ Data doesn't persist (refresh = reset)
- ❌ No Google Sheets sync
- ❌ Can't share across devices

---

## Path 2: Full System (30 Minutes)

### Prerequisites (Check First)

```bash
# Check Node.js (need 16+)
node --version

# Check npm
npm --version

# If missing, install from: https://nodejs.org
```

### Step 1: Google Cloud Setup (10 minutes)

#### 1.1 Create Project

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Click "New Project"
3. Name: `drone-coordinator`
4. Click "Create"

#### 1.2 Enable Sheets API

1. In your project, go to: **APIs & Services** → **Library**
2. Search: "Google Sheets API"
3. Click it, then click "Enable"

#### 1.3 Create Service Account

1. Go to: **APIs & Services** → **Credentials**
2. Click: **Create Credentials** → **Service Account**
3. Name: `drone-coordinator-service`
4. Click: **Create and Continue**
5. Role: Select **Editor**
6. Click: **Done**

#### 1.4 Download Credentials

1. Click on the service account you just created
2. Go to: **Keys** tab
3. Click: **Add Key** → **Create new key**
4. Choose: **JSON**
5. Click: **Create**
6. **Save the downloaded file!** (you'll need it)

✅ **Google Cloud Setup Complete!**

---

### Step 2: Prepare Google Sheets (5 minutes)

#### 2.1 Create New Sheet

1. Go to [Google Sheets](https://sheets.google.com)
2. Click "Blank" to create new
3. Name it: `Skylark Drone Operations`

#### 2.2 Create 3 Tabs

Create these tabs (bottom left):
1. `pilot_roster`
2. `drone_fleet`
3. `missions`

#### 2.3 Import Data

**For pilot_roster tab:**
1. Open the `pilot_roster` tab
2. Go to: File → Import → Upload
3. Select: `data/pilot_roster.csv`
4. Import location: "Replace current sheet"
5. Click "Import data"

**Repeat for:**
- `drone_fleet` tab ← `data/drone_fleet.csv`
- `missions` tab ← `data/missions.csv`

#### 2.4 Add Assignment Columns

In the **missions** tab:
1. Click column **I** header
2. Type header: `assigned_pilot`
3. Click column **J** header
4. Type header: `assigned_drone`
5. Fill empty cells with: `–`

#### 2.5 Get Spreadsheet ID

1. Look at your browser URL:
   ```
   https://docs.google.com/spreadsheets/d/YOUR_ID_HERE/edit
   ```
2. Copy the ID part (between /d/ and /edit)
3. **Save this ID!** You'll need it next.

#### 2.6 Share with Service Account

1. Click the "Share" button (top right)
2. Open the credentials JSON file you downloaded
3. Find the `client_email` field (looks like: `xyz@project.iam.gserviceaccount.com`)
4. Copy that email
5. Paste it in the Share dialog
6. Give "Editor" access
7. Click "Share"

✅ **Google Sheets Ready!**

---

### Step 3: Backend Setup (5 minutes)

#### 3.1 Install Dependencies

```bash
cd backend
npm install
```

#### 3.2 Configure Environment

```bash
# Copy template
cp .env.example .env

# Edit .env file
nano .env  # or use any text editor
```

Add your Spreadsheet ID:
```env
SPREADSHEET_ID=paste_your_id_here
PORT=3001
```

#### 3.3 Add Credentials

```bash
# Copy your downloaded credentials file to backend folder
cp ~/Downloads/your-credentials-file.json backend/credentials.json
```

#### 3.4 Test Connection

```bash
npm test
```

**Expected output:**
```
✅ Successfully connected to Google Sheets!
Found 2 rows
```

If you see errors, check:
- Spreadsheet ID is correct in .env
- credentials.json is in backend folder
- Sheet is shared with service account

✅ **Backend Configured!**

---

### Step 4: Start Everything (2 minutes)

#### 4.1 Start Backend

```bash
cd backend
npm run dev
```

**Expected output:**
```
🚀 Drone Coordinator API running on http://localhost:3001
✅ Ready to sync with Google Sheets!
```

Keep this terminal open!

#### 4.2 Open Frontend (New Terminal)

```bash
# Open the integrated version
open frontend/index-integrated.html

# Or serve it
cd frontend
npx serve .
open http://localhost:3000/index-integrated.html
```

✅ **System Running!**

---

### Step 5: Test It! (3 minutes)

#### In the Frontend:

1. **Check sync status:**
   - Look for green "✓ Google Sheets Connected" badge

2. **Make an assignment:**
   ```
   Type: "Assign P001 to PRJ001"
   Press Enter
   ```

3. **Check Google Sheet:**
   - Open your Google Sheet
   - Go to `pilot_roster` tab
   - Find row for P001
   - Status should be "Assigned"
   - Assignment should be "PRJ001"

4. **Try more commands:**
   ```
   "Show urgent missions"
   "Check for conflicts"
   "Available pilots for Mapping"
   ```

✅ **Everything Works!**

---

## 🎉 You're Done!

### What You Have Now:

✅ **AI Coordinator** - Natural language queries  
✅ **Live Dashboard** - Real-time stats  
✅ **Google Sheets Sync** - All data persists  
✅ **Conflict Detection** - Automatic validation  
✅ **Smart Matching** - Pilot recommendations  

### What's Next?

1. **Try all features** - See docs/README.md for commands
2. **Add real data** - Replace sample data in Google Sheets
3. **Deploy it** - See docs/DEPLOYMENT.md
4. **Customize** - Modify frontend colors/branding

---

## 🐛 Something Not Working?

### Quick Fixes:

**Backend won't start:**
```bash
cd backend
npm install
npm test
```

**Frontend shows offline:**
- Check backend is running (green checkmark in terminal)
- Verify API_URL in frontend/index-integrated.html
- Check browser console for errors (F12)

**Data not syncing:**
- Check Google Sheet is shared with service account
- Verify SPREADSHEET_ID in backend/.env
- Check backend terminal for errors

**Complete troubleshooting:** docs/TROUBLESHOOTING.md

---

## 📚 Helpful Commands

```bash
# Backend
cd backend
npm test           # Test connection
npm run dev        # Start server (development)
npm start          # Start server (production)

# Frontend
cd frontend
npx serve .        # Serve locally
open index.html    # Direct open

# Both
npm run install:all    # Install all dependencies
```

---

## 🎯 Success Checklist

After setup, verify:

- [ ] Frontend loads in browser
- [ ] Green "Connected" badge visible
- [ ] Can query "Show available pilots"
- [ ] Can make assignment
- [ ] Assignment appears in Google Sheet
- [ ] Backend terminal shows "✅ Updated pilot..."

**All checked? Perfect! You're ready to use the system.**

---

## 📞 Need Help?

1. **Troubleshooting guide:** docs/TROUBLESHOOTING.md
2. **API documentation:** docs/API_DOCUMENTATION.md
3. **Google Sheets setup:** docs/GOOGLE_SHEETS_SETUP.md
4. **Backend README:** backend/README.md
5. **Frontend README:** frontend/README.md

---

## ⏱️ Time Summary

| Task | Time |
|------|------|
| **Demo Mode** | 2 min |
| Google Cloud Setup | 10 min |
| Google Sheets Prep | 5 min |
| Backend Setup | 5 min |
| Start & Test | 5 min |
| **Full Setup Total** | 25-30 min |

---

**🚀 Fastest route? Open `frontend/index.html` right now!**

**🎯 Want full power? Follow the 30-minute setup above.**

**💡 Questions? Check the docs folder for detailed guides.**
