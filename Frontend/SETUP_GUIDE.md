# 🎵 Audio Scheduler - Complete Setup Instructions

## 📋 Table of Contents
1. [System Requirements](#system-requirements)
2. [Installation Steps](#installation-steps)
3. [Verification](#verification)
4. [Usage Guide](#usage-guide)
5. [Troubleshooting](#troubleshooting)

---

## 🖥️ System Requirements

### Required Software
- **Operating System**: Windows 7 or later (or macOS/Linux with .NET support)
- **.NET 8.0 SDK** - [Download](https://dotnet.microsoft.com/download)
- **MySQL Server 8.0+** - [Download](https://www.mysql.com/downloads/)
- **Web Browser**: Chrome, Firefox, Safari, or Edge (modern version)

### Optional Tools
- Visual Studio 2022 Community Edition - [Download](https://visualstudio.microsoft.com/)
- VS Code - [Download](https://code.visualstudio.com/)
- MySQL Workbench - [Download](https://www.mysql.com/products/workbench/)
- Postman - [Download](https://www.postman.com/downloads/)

---

## ⚙️ Installation Steps

### Step 1: Install .NET 8.0 SDK

1. Visit https://dotnet.microsoft.com/download
2. Download .NET 8.0 SDK for your OS
3. Run the installer
4. Follow the installation wizard
5. Verify installation:
   ```bash
   dotnet --version
   # Should show: 8.x.x
   ```

### Step 2: Install MySQL Server

1. Visit https://www.mysql.com/downloads/
2. Download MySQL Server Community Edition
3. Run the installer
4. Follow the setup wizard:
   - Choose "Server only" or "Developer Default"
   - Configure MySQL Server:
     - Port: 3306 (default)
     - Windows Service Name: MySQL80
     - Root password: Set to `root` (or your preferred password)
   - Start MySQL Service
5. Verify installation:
   ```bash
   mysql --version
   # Should show: mysql Ver X.X.X...
   ```

### Step 3: Create the Database

Open Command Prompt and run:

```bash
# Navigate to the SQL script location
cd d:\Internship\AudioSchedulerAPI\Migrations

# Execute the database creation script
mysql -u root -p < InitialCreate.sql

# When prompted, enter your MySQL root password
# If you set password to 'root', just type: root
# Then press Enter
```

**Alternative using MySQL Workbench:**

1. Open MySQL Workbench
2. Click File → Open SQL Script
3. Select: `d:\Internship\AudioSchedulerAPI\Migrations\InitialCreate.sql`
4. Click Open
5. Press Ctrl+Enter (or click Execute)
6. Wait for completion

### Step 4: Configure Database Connection (if needed)

If you used a different MySQL password, edit:
`d:\Internship\AudioSchedulerAPI\appsettings.json`

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=AudioSchedulerDB;User=root;Password=YOUR_PASSWORD_HERE;"
  }
}
```

### Step 5: Run the Backend

Open a new Command Prompt window:

```bash
# Navigate to backend directory
cd d:\Internship\AudioSchedulerAPI

# Restore NuGet packages (first time only)
dotnet restore

# Build the project
dotnet build

# Run the application
dotnet run
```

**Expected output:**
```
Building...
[...build output...]
info: Microsoft.Hosting.Lifetime[14]
      Now listening on: http://localhost:5000
      Now listening on: https://localhost:5001
[...]
```

✅ **Keep this window open** - Backend must stay running

### Step 6: Open the Frontend

**Option A: Direct File Open (Easiest)**
```
1. Open File Explorer
2. Navigate to: d:\Internship\Audio Schedular\
3. Double-click: index.html
4. Browser opens automatically
```

**Option B: Browser URL**
```
1. Open your browser
2. In address bar, type: file:///d:\Internship\Audio%20Schedular\index.html
3. Press Enter
```

**Option C: Using Live Server in VS Code (Recommended)**
```
1. Open d:\Internship\Audio Schedular\ in VS Code
2. Install "Live Server" extension
3. Right-click index.html
4. Select "Open with Live Server"
5. Browser opens at http://localhost:5500
```

---

## ✅ Verification

### Backend Verification

1. **Check Backend Running**
   - Terminal should show: "Now listening on: http://localhost:5000"
   - No errors in the output

2. **Check API Documentation**
   - Open: http://localhost:5000/swagger
   - Should see Swagger UI with API endpoints listed

3. **Test API Endpoint**
   - Visit: http://localhost:5000/api/devices
   - Should return: `[]` (empty array) or list of devices

### Database Verification

```bash
# Open new Command Prompt
mysql -u root -p

# In MySQL prompt:
USE AudioSchedulerDB;
SHOW TABLES;
# Should display 7 tables:
# - Devices
# - Tracks
# - Playlists
# - Groups
# - PlaylistTracks
# - GroupDevices
# - GroupPlaylists
```

### Frontend Verification

1. **Open index.html in browser**
2. **Check Browser Console (F12)**
   - Should see no red errors
   - Should see "Connected to API" or similar message

3. **Test a Feature**
   - Click "Devices" tab
   - Click "Add Device"
   - Fill in details:
     - Device Name: Test Device
     - Unique ID: TEST123
   - Click "Save Device"
   - Check if no errors appear

---

## 🚀 Usage Guide

### Adding a Device

1. Open the app in browser
2. Click **Devices** tab
3. Click **Add Device** button
4. Fill in:
   - Device Name: e.g., "Main Speaker"
   - Unique ID: e.g., "MAC:00:11:22:33:44:55"
5. Click **Save Device**
6. ✅ Device appears in list

### Uploading Tracks

1. Click **Upload** tab
2. Select **Track Type**: Songs, Jingles, Announcements, or Advertisements
3. Click **Choose Audio Files**
4. Select MP3, WAV, or OGG files
5. Click **Upload**
6. ✅ Tracks appear in **Tracks** tab

### Creating a Playlist

1. Click **Playlists** tab
2. In the form on the left:
   - Enter **Playlist Name**: e.g., "Morning Show"
   - Select **Playlist Type**: General, Morning, Afternoon, Evening
   - Select **Playback Order**: Sequential, Random, Repeat
3. Click **Save**
4. ✅ Playlist appears on the right

### Creating a Group

1. Click **Devices** tab
2. Scroll down to **Group Management**
3. Click **Create Group**
4. Enter **Group Name**: e.g., "Store Speakers"
5. Check devices to add to group
6. Click **Create Group**
7. ✅ Group appears in list

### Viewing Schedule

1. Click **Schedule** tab
2. See 24-hour schedule grid
3. Use arrow buttons to navigate days
4. Red dot shows currently playing item
5. Hover over time slots for details

---

## 🐛 Troubleshooting

### Backend Won't Start

**Error**: "Connection refused" or similar

**Solution**:
```bash
# 1. Check if MySQL is running
# Windows:
# - Press Windows key
# - Type "Services"
# - Open Services
# - Look for "MySQL80" 
# - Right-click > Start

# 2. Check connection string in appsettings.json
# 3. Verify MySQL password is correct
# 4. Try running:
netstat -ano | findstr :3306
# Should show MySQL listening

# 5. Check MySQL is accepting connections:
mysql -u root -p
# If this connects, MySQL is working
```

### Database Error: "Unknown Database"

**Solution**:
```bash
# Run the SQL script again:
cd d:\Internship\AudioSchedulerAPI\Migrations
mysql -u root -p < InitialCreate.sql
# Or use MySQL Workbench (see Step 3)
```

### Port 5000 Already in Use

**Error**: "Address already in use"

**Solution**:
```bash
# Option 1: Kill process on port 5000
netstat -ano | findstr :5000
# Note the PID number
taskkill /PID <PID> /F

# Option 2: Change port in launchSettings.json
# Edit: d:\Internship\AudioSchedulerAPI\Properties\launchSettings.json
# Change "5000" to "5001" in applicationUrl
# Then update api-service.js too
```

### Frontend Shows Blank Page

**Error**: Page loads but no content visible

**Solution**:
1. Press F12 to open DevTools
2. Check Console tab for errors
3. Check Network tab to see if files loaded
4. Clear browser cache: Ctrl+Shift+Delete
5. Close and reopen browser
6. Try accessing: file:///d:\Internship\Audio%20Schedular\index.html

### Network Errors in Console

**Error**: "Failed to fetch" or "CORS error"

**Solution**:
1. Verify backend is running:
   - Terminal should show: "Now listening on: http://localhost:5000"
2. Visit: http://localhost:5000/api/devices
   - Should work in browser
3. Check api-service.js has correct URL:
   ```javascript
   const API_BASE_URL = 'http://localhost:5000/api';
   ```
4. If using different port, update URL

### Data Not Saving

**Error**: Add item but it doesn't appear

**Solution**:
1. Open DevTools (F12)
2. Go to Network tab
3. Try adding item
4. Check API request status
5. Should see 201 (Created) or 200 (OK)
6. If 404 or 500, backend has error
7. Check backend console for error message

### MySQL Root Password Issue

**Error**: "Access denied for user 'root'@'localhost'"

**Solution**:
```bash
# If you forgot password:
# 1. Open MySQL Command Line as Administrator
# 2. Connect without password:
mysql -u root

# 3. Update password:
ALTER USER 'root'@'localhost' IDENTIFIED BY 'root';
FLUSH PRIVILEGES;
EXIT;

# 4. Update appsettings.json
```

---

## 📞 Getting Help

### Check These Resources

1. **Swagger UI** (API Documentation)
   - URL: http://localhost:5000/swagger
   - Try API endpoints directly here

2. **Browser Console** (F12)
   - Check for JavaScript errors
   - Check network requests

3. **Backend Console**
   - Look for error messages
   - Check database connection logs

4. **Documentation Files**
   - `d:\Internship\QUICK_START.md` - 5-minute setup
   - `d:\Internship\INTEGRATION_GUIDE.md` - Detailed integration
   - `d:\Internship\Audio Schedular\DATABASE_SETUP.md` - Database help
   - `d:\Internship\AudioSchedulerAPI\BACKEND_SETUP.md` - Backend help

---

## 🎉 Success!

If you can:
- ✅ Access http://localhost:5000/swagger
- ✅ See the app in browser without errors
- ✅ Add a device and see it in the list
- ✅ Upload a track successfully

**Congratulations! Your Audio Scheduler is fully functional!** 🎵

---

## 📝 Quick Reference

### Important URLs
- Frontend: `file:///d:\Internship\Audio%20Schedular\index.html`
- Backend: `http://localhost:5000`
- API Docs: `http://localhost:5000/swagger`
- API Base: `http://localhost:5000/api`

### Important Commands
```bash
# Start backend
cd d:\Internship\AudioSchedulerAPI && dotnet run

# Create database
mysql -u root -p < d:\Internship\AudioSchedulerAPI\Migrations\InitialCreate.sql

# Check MySQL status
mysql -u root -p

# List API endpoints
# Visit: http://localhost:5000/swagger
```

### File Locations
- Frontend: `d:\Internship\Audio Schedular\`
- Backend: `d:\Internship\AudioSchedulerAPI\`
- Database Script: `d:\Internship\AudioSchedulerAPI\Migrations\InitialCreate.sql`

---

**Happy Scheduling! 🎵🚀**
