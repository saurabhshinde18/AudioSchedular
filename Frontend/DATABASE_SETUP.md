# Audio Scheduler Complete Setup & Integration Documentation

## 📦 Project Structure

```
d:\Internship\
├── Audio Schedular/              (FRONTEND)
│   ├── index.html                Main HTML file
│   ├── styles.css                Custom styles
│   ├── script.js                 Main JavaScript logic
│   ├── api-service.js            ← Backend API integration
│   └── README.md                 Frontend docs
│
├── AudioSchedulerAPI/            (BACKEND)
│   ├── Models/                   Data models
│   │   ├── Device.cs
│   │   ├── Track.cs
│   │   ├── Playlist.cs
│   │   ├── Group.cs
│   │   ├── PlaylistTrack.cs
│   │   ├── GroupDevice.cs
│   │   └── GroupPlaylist.cs
│   ├── DTOs/                     Data Transfer Objects
│   │   ├── DeviceDto.cs
│   │   ├── TrackDto.cs
│   │   ├── PlaylistDto.cs
│   │   └── GroupDto.cs
│   ├── Controllers/              API Endpoints
│   │   ├── DevicesController.cs
│   │   ├── TracksController.cs
│   │   ├── PlaylistsController.cs
│   │   └── GroupsController.cs
│   ├── Data/
│   │   └── AudioSchedulerDbContext.cs
│   ├── Migrations/
│   │   └── InitialCreate.sql     Database creation script
│   ├── Properties/
│   │   └── launchSettings.json
│   ├── Program.cs                Entry point
│   ├── appsettings.json          Configuration
│   ├── AudioSchedulerAPI.csproj  Project file
│   ├── BACKEND_SETUP.md          Backend documentation
│   └── .gitignore
│
├── INTEGRATION_GUIDE.md           Complete integration guide
├── QUICK_START.md                 5-minute setup guide
└── DATABASE_SETUP.md             This file
```

## 🎯 Complete Setup Checklist

### ✅ Prerequisites Installation

- [ ] .NET 8.0 SDK installed
  - Download: https://dotnet.microsoft.com/download
  - Verify: `dotnet --version` (should show 8.x.x)

- [ ] MySQL Server installed
  - Download: https://www.mysql.com/downloads/
  - Default: localhost:3306
  - Default user: root

- [ ] Visual Studio Code or Visual Studio 2022 (optional, for development)

### ✅ Backend Setup

#### Step 1: Create Database

**Method A: Using MySQL Command Line**
```bash
# Open Command Prompt

# Ensure MySQL is running
# Then execute:
mysql -u root -p < d:\Internship\AudioSchedulerAPI\Migrations\InitialCreate.sql

# When prompted, enter your MySQL password (default: root)
```

**Method B: Using MySQL Workbench**
```
1. Open MySQL Workbench
2. Click File > Open SQL Script
3. Navigate to: d:\Internship\AudioSchedulerAPI\Migrations\InitialCreate.sql
4. Click Open
5. Press Ctrl+Enter to execute all queries
6. Wait for completion message
```

**Method C: Direct MySQL Connection**
```bash
# Connect to MySQL
mysql -u root -p

# In MySQL prompt, paste the SQL from Migrations/InitialCreate.sql
# Or use:
mysql -u root -p < script-path
```

#### Step 2: Configure Database Connection

Edit: `d:\Internship\AudioSchedulerAPI\appsettings.json`

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=AudioSchedulerDB;User=root;Password=root;"
  }
}
```

**Change these values if needed:**
- `Server`: MySQL server address (default: localhost)
- `Database`: Database name (default: AudioSchedulerDB)
- `User`: MySQL username (default: root)
- `Password`: MySQL password (default: root)

#### Step 3: Run Backend

```bash
# Open Command Prompt
cd d:\Internship\AudioSchedulerAPI

# Restore NuGet packages (first time only)
dotnet restore

# Build the project
dotnet build

# Run the application
dotnet run

# Expected output:
# Application started at http://localhost:5000
# Press Ctrl+C to quit
```

**Keep this terminal open!** Backend will run on:
- HTTP: `http://localhost:5000`
- HTTPS: `https://localhost:5001`

### ✅ Frontend Setup

#### Step 1: Verify API Configuration

Check: `d:\Internship\Audio Schedular\api-service.js`

Should have:
```javascript
const API_BASE_URL = 'http://localhost:5000/api';
```

#### Step 2: Open in Browser

**Option A: Direct File Open**
```
1. Open: d:\Internship\Audio Schedular\index.html
2. Double-click the file
3. It will open in your default browser
```

**Option B: Browser Address Bar**
```
1. Open your browser
2. Press Ctrl+L to focus address bar
3. Type: file:///d:\Internship\Audio%20Schedular\index.html
4. Press Enter
```

**Option C: Live Server (Recommended)**
```
1. Install Live Server extension in VS Code
2. Right-click index.html
3. Click "Open with Live Server"
4. Browser opens automatically at http://localhost:5500
```

### ✅ Verify Integration

#### Test Backend API

1. Keep backend running
2. Visit Swagger UI: `http://localhost:5000/swagger/index.html`
3. You should see all API endpoints listed

#### Test Frontend Connection

1. Open frontend in browser
2. Open DevTools (F12)
3. Go to Console tab
4. You should see no errors
5. Go to Devices tab
6. Click Add Device
7. Try to add a device - should work without errors

## 🗄️ Database Details

### Tables Created

**Devices**
- Stores audio device information
- Fields: Id, Name, UniqueId, Type, CreatedAt

**Tracks**
- Stores audio track metadata
- Fields: Id, Name, Type, Size, StartDate, EndDate, FilePath, CreatedAt

**Playlists**
- Stores playlist configurations
- Fields: Id, Name, Type, PlaybackOrder, CreatedAt

**Groups**
- Stores device groups
- Fields: Id, Name, CreatedAt

**PlaylistTracks** (Junction)
- Many-to-Many relationship between Playlists and Tracks
- Fields: Id, PlaylistId, TrackId, DisplayOrder

**GroupDevices** (Junction)
- Many-to-Many relationship between Groups and Devices
- Fields: Id, GroupId, DeviceId

**GroupPlaylists** (Junction)
- Many-to-Many relationship between Groups and Playlists
- Fields: Id, GroupId, PlaylistId

### View Database

```bash
# Connect to MySQL
mysql -u root -p

# Use the database
USE AudioSchedulerDB;

# View all tables
SHOW TABLES;

# View table structure
DESCRIBE Devices;
DESCRIBE Tracks;
DESCRIBE Playlists;
DESCRIBE Groups;

# View data
SELECT * FROM Devices;
SELECT * FROM Tracks;
SELECT * FROM Playlists;
SELECT * FROM Groups;
```

## 🔌 API Endpoints Reference

### Base URL
```
http://localhost:5000/api
```

### Complete Endpoint List

**DEVICES**
- `GET /devices` - Get all devices
- `GET /devices/{id}` - Get specific device
- `POST /devices` - Create device
- `PUT /devices/{id}` - Update device
- `DELETE /devices/{id}` - Delete device

**TRACKS**
- `GET /tracks` - Get all tracks
- `GET /tracks?type=Songs` - Get tracks by type
- `GET /tracks/{id}` - Get specific track
- `POST /tracks` - Upload track (multipart)
- `PUT /tracks/{id}` - Update track
- `DELETE /tracks/{id}` - Delete track

**PLAYLISTS**
- `GET /playlists` - Get all playlists
- `GET /playlists/{id}` - Get specific playlist
- `POST /playlists` - Create playlist
- `PUT /playlists/{id}` - Update playlist
- `DELETE /playlists/{id}` - Delete playlist

**GROUPS**
- `GET /groups` - Get all groups
- `GET /groups/{id}` - Get specific group
- `POST /groups` - Create group
- `PUT /groups/{id}` - Update group
- `DELETE /groups/{id}` - Delete group
- `POST /groups/{groupId}/playlists/{playlistId}` - Assign playlist
- `DELETE /groups/{groupId}/playlists/{playlistId}` - Remove playlist

## 🧪 Testing the Integration

### Manual Testing with Curl

```bash
# Get all devices
curl http://localhost:5000/api/devices

# Create a device
curl -X POST http://localhost:5000/api/devices ^
  -H "Content-Type: application/json" ^
  -d "{\"name\":\"Room1\",\"uniqueId\":\"MAC123\"}"

# Get all tracks
curl http://localhost:5000/api/tracks

# Get all playlists
curl http://localhost:5000/api/playlists

# Get all groups
curl http://localhost:5000/api/groups
```

### Using Postman

1. Download Postman: https://www.postman.com/downloads/
2. Create new request
3. Set method: GET
4. URL: http://localhost:5000/api/devices
5. Send
6. Should get empty array or list of devices

### Using Browser Developer Tools

```javascript
// In browser console (F12 > Console tab)

// Get all devices
fetch('http://localhost:5000/api/devices')
  .then(r => r.json())
  .then(d => console.log(d))

// Create a device
fetch('http://localhost:5000/api/devices', {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({name: 'Room 1', uniqueId: 'MAC123'})
})
.then(r => r.json())
.then(d => console.log(d))
```

## 🐛 Common Issues & Solutions

### Issue: "Connection Refused" or "Cannot Reach Server"
**Cause**: Backend not running
**Solution**:
1. Open Command Prompt
2. `cd d:\Internship\AudioSchedulerAPI`
3. `dotnet run`
4. Wait for "Application started" message

### Issue: "Access Denied" for MySQL
**Cause**: Wrong username/password
**Solution**:
1. Edit `appsettings.json`
2. Check MySQL username and password
3. Default is `root` / `root`

### Issue: "Database doesn't exist"
**Cause**: SQL script not executed
**Solution**:
1. Run: `mysql -u root -p < Migrations/InitialCreate.sql`
2. Or use MySQL Workbench to execute the script

### Issue: Port 5000 already in use
**Cause**: Another application using port
**Solution**:
```bash
# Kill process on Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Or change port in launchSettings.json
# Change "5000" to "5001" in applicationUrl
```

### Issue: CORS error in browser
**Cause**: CORS not configured correctly
**Solution**:
1. Check `Program.cs` has CORS enabled
2. Should include `app.UseCors("AllowAll");`
3. Should be called before `app.MapControllers()`

### Issue: Data not persisting
**Cause**: Changes not saved to database
**Solution**:
1. Check API response (200 status)
2. Verify database queries in backend
3. Check MySQL is running
4. Try refreshing browser

## ✨ Features Implemented

### Frontend
- ✅ Tab-based navigation
- ✅ Device Management (CRUD)
- ✅ Track Upload & Management
- ✅ Playlist Creation
- ✅ Group Management
- ✅ Visual Schedule
- ✅ Real-time Clock
- ✅ Responsive Design

### Backend
- ✅ RESTful API
- ✅ CRUD Operations
- ✅ Database Integration
- ✅ File Upload Support
- ✅ Error Handling
- ✅ CORS Support
- ✅ Swagger Documentation
- ✅ Entity Framework ORM

## 📈 Next Steps

1. ✅ **Setup Complete** - Both frontend and backend running
2. ✅ **Database Created** - All tables initialized
3. ✅ **API Integrated** - Frontend connected to backend
4. **Optional**: Add authentication
5. **Optional**: Add JWT tokens
6. **Optional**: Deploy to production
7. **Optional**: Add scheduling jobs
8. **Optional**: Add WebSockets for real-time updates

## 📞 Support Resources

- **Swagger Docs**: `http://localhost:5000/swagger`
- **Frontend Guide**: `Audio Schedular/README.md`
- **Backend Guide**: `AudioSchedulerAPI/BACKEND_SETUP.md`
- **Quick Start**: `QUICK_START.md`
- **Integration**: `INTEGRATION_GUIDE.md`

---

**🎉 Congratulations! Your Audio Scheduler is ready to use!**

Start the backend, open the frontend, and begin scheduling your audio! 🎵
