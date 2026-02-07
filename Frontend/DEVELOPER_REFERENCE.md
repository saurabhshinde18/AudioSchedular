# 🎵 Audio Scheduler - Developer Quick Reference

## 🚀 Start Here (60 Seconds)

```bash
# Terminal 1: Backend
cd d:\Internship\AudioSchedulerAPI
dotnet run
# Opens on http://localhost:5000

# Terminal 2: Open Frontend
# Open browser: file:///d:\Internship\Audio%20Schedular\index.html
```

Done! The app is ready to use.

---

## 🔗 Important Links

| Link | Purpose |
|------|---------|
| `http://localhost:5000/swagger` | Interactive API docs |
| `http://localhost:5000/api/devices` | Get all devices (test) |
| `file:///d:\Internship\Audio%20Schedular\index.html` | Frontend app |

---

## 📂 File Locations

### Must-Know Files

**Frontend**
- `d:\Internship\Audio Schedular\index.html` - Main file
- `d:\Internship\Audio Schedular\script.js` - Logic (uses API)
- `d:\Internship\Audio Schedular\api-service.js` - API calls

**Backend**
- `d:\Internship\AudioSchedulerAPI\Program.cs` - Entry point
- `d:\Internship\AudioSchedulerAPI\appsettings.json` - DB config
- `d:\Internship\AudioSchedulerAPI\Controllers/` - API endpoints

**Database**
- `d:\Internship\AudioSchedulerAPI\Migrations\InitialCreate.sql` - Schema

---

## 🔧 Common Tasks

### Add a New API Endpoint

1. **Create a method in Controller** (e.g., DevicesController.cs)
   ```csharp
   [HttpPost("custom")]
   public async Task<IActionResult> CustomMethod(CustomDto dto)
   {
       // Your logic here
       return Ok(result);
   }
   ```

2. **Rebuild backend**
   ```bash
   dotnet build
   dotnet run
   ```

3. **Call from frontend** (api-service.js)
   ```javascript
   async customMethod() {
       const response = await fetch(`${API_BASE_URL}/devices/custom`, {
           method: 'POST',
           headers: {'Content-Type': 'application/json'},
           body: JSON.stringify(data)
       });
       return await response.json();
   }
   ```

### Add Database Column

1. **Create migration** (in Package Manager Console)
   ```powershell
   Add-Migration AddColumnName
   Update-Database
   ```

2. **Or manually update** `AudioSchedulerDbContext.cs`

3. **Create corresponding DTO**

4. **Update Controller**

### Debug API Issues

```bash
# Check backend console output
# Look for: "info:", "warn:", "error:"

# Test endpoint directly
curl http://localhost:5000/api/devices

# Check database
mysql -u root -p
USE AudioSchedulerDB;
SELECT * FROM Devices;
```

---

## 📝 Code Examples

### Get All Devices (JavaScript)
```javascript
const devices = await DevicesAPI.getAll();
console.log(devices);
```

### Create Device (JavaScript)
```javascript
const device = await DevicesAPI.create({
    name: "Speaker Room 1",
    uniqueId: "MAC123"
});
```

### Update Device (C#)
```csharp
[HttpPut("{id}")]
public async Task<IActionResult> UpdateDevice(int id, UpdateDeviceDto dto)
{
    var device = await _context.Devices.FindAsync(id);
    if (device == null) return NotFound();
    
    device.Name = dto.Name;
    device.UniqueId = dto.UniqueId;
    
    _context.Update(device);
    await _context.SaveChangesAsync();
    return NoContent();
}
```

---

## 🗄️ Database Quick Reference

### Connect to Database
```bash
mysql -u root -p
USE AudioSchedulerDB;
```

### View Tables
```sql
SHOW TABLES;
DESCRIBE Devices;
```

### View Data
```sql
SELECT * FROM Devices;
SELECT * FROM Tracks WHERE Type = 'Songs';
SELECT * FROM Playlists;
```

### Delete All Data (Development Only!)
```sql
DELETE FROM PlaylistTracks;
DELETE FROM Tracks;
DELETE FROM Playlists;
DELETE FROM GroupPlaylists;
DELETE FROM GroupDevices;
DELETE FROM Groups;
DELETE FROM Devices;
```

### Recreate Database
```bash
mysql -u root -p < d:\Internship\AudioSchedulerAPI\Migrations\InitialCreate.sql
```

---

## 🐛 Debugging Tips

### Backend Debugging

**Enable Detailed Logging**
```csharp
// In Program.cs
builder.Services.AddLogging(options =>
{
    options.AddConsole();
    options.SetMinimumLevel(LogLevel.Debug);
});
```

**Check Request/Response**
```
1. Open Swagger: http://localhost:5000/swagger
2. Try endpoint
3. See request and response details
```

### Frontend Debugging

**Browser Console (F12)**
```javascript
// Check errors
console.error('Error message');

// Log data
console.log(device);

// Test API
fetch('http://localhost:5000/api/devices')
    .then(r => r.json())
    .then(d => console.log(d))
```

### Database Debugging

```sql
-- Check if table exists
SHOW TABLES;

-- See table structure
DESCRIBE Devices;

-- Count records
SELECT COUNT(*) FROM Devices;

-- See all data
SELECT * FROM Devices;
```

---

## 🔐 Security Notes

### Current Configuration
- ✅ CORS enabled (all origins)
- ⚠️ No authentication
- ⚠️ No input validation (basic)
- ⚠️ No rate limiting

### For Production Add
- [ ] JWT authentication
- [ ] Role-based authorization
- [ ] Input validation
- [ ] Rate limiting
- [ ] HTTPS only
- [ ] SQL injection protection (use parameterized queries)
- [ ] XSS protection
- [ ] CSRF tokens

---

## 📊 Performance Tips

### Frontend
- Lazy load images
- Minimize API calls
- Debounce search
- Cache API responses

### Backend
- Add database indexes (already done)
- Implement pagination
- Use async/await
- Cache responses

### Database
- Use indexes ✓
- Normalize data ✓
- Clean up old data
- Archive historical data

---

## 🚨 Error Codes

| Code | Meaning |
|------|---------|
| 200 | ✅ Success |
| 201 | ✅ Created |
| 204 | ✅ No Content |
| 400 | ❌ Bad Request |
| 401 | ❌ Unauthorized |
| 403 | ❌ Forbidden |
| 404 | ❌ Not Found |
| 500 | ❌ Server Error |

---

## 🔄 Workflow

### Development Cycle
1. **Make changes** (frontend OR backend)
2. **Rebuild** (if backend): `dotnet build`
3. **Refresh** (if frontend): Ctrl+R or Cmd+R
4. **Test** in browser
5. **Check console** for errors
6. **Repeat**

### Adding a Feature
1. **Backend**: Create model, DTO, controller
2. **Database**: Update schema if needed
3. **Frontend**: Create UI, add API call
4. **Test**: Try feature end-to-end
5. **Debug**: Fix any issues

---

## 📚 File Reference

### Controllers (API Endpoints)
- `DevicesController.cs` - Device management
- `TracksController.cs` - Track uploads
- `PlaylistsController.cs` - Playlist management
- `GroupsController.cs` - Group management

### Models (Database Objects)
- `Device.cs` - Device data
- `Track.cs` - Track data
- `Playlist.cs` - Playlist data
- `Group.cs` - Group data
- `PlaylistTrack.cs` - Playlist-Track relationship
- `GroupDevice.cs` - Group-Device relationship
- `GroupPlaylist.cs` - Group-Playlist relationship

### DTOs (Data Transfer)
- `DeviceDto.cs` - Device transfer object
- `TrackDto.cs` - Track transfer object
- `PlaylistDto.cs` - Playlist transfer object
- `GroupDto.cs` - Group transfer object

---

## ✅ Before Deploying

- [ ] Test all CRUD operations
- [ ] Check error handling
- [ ] Validate inputs
- [ ] Check database backups
- [ ] Update connection string
- [ ] Enable HTTPS
- [ ] Remove debug code
- [ ] Update API documentation
- [ ] Test on production database
- [ ] Have rollback plan

---

## 🎯 Common Modifications

### Change Database Host
Edit `appsettings.json`:
```json
"DefaultConnection": "Server=YOUR_SERVER;Database=AudioSchedulerDB;..."
```

### Change API Port
Edit `launchSettings.json`:
```json
"applicationUrl": "http://localhost:5002"
```
Update `api-service.js`:
```javascript
const API_BASE_URL = 'http://localhost:5002/api';
```

### Add New Track Type
1. Update UI dropdown in `index.html`
2. No backend changes needed (type is a string)

### Change UI Theme
Edit `styles.css` or `index.html` Tailwind colors

---

## 🚀 Quick Deploy

### Backend (Windows IIS)
1. `dotnet publish -c Release`
2. Copy output to IIS folder
3. Create IIS app pool
4. Set connection string
5. Test endpoints

### Frontend (Any Web Server)
1. Copy `Audio Schedular` folder
2. Upload to web server
3. Update `API_BASE_URL` in `api-service.js`
4. Test in browser

---

## 📞 Quick Troubleshoot

| Issue | Check |
|-------|-------|
| Backend won't start | MySQL running? |
| No data showing | Browser console errors? |
| 404 error | Endpoint URL correct? |
| Database error | Connection string correct? |
| CORS error | Backend running? |
| Page blank | File permissions? |

---

## 🎯 Key Concepts

- **REST**: GET, POST, PUT, DELETE operations
- **CRUD**: Create, Read, Update, Delete
- **DTO**: Data Transfer Object for API
- **ORM**: Entity Framework Core
- **async/await**: Non-blocking operations
- **CORS**: Cross-origin resource sharing
- **HTTP Status Codes**: 200, 201, 400, 404, 500

---

## 📈 Performance Baseline

- **API Response Time**: < 100ms
- **Page Load Time**: < 2 seconds
- **Database Query**: < 50ms
- **File Upload**: Depends on size

---

## 💡 Pro Tips

1. **Use Swagger for testing**: http://localhost:5000/swagger
2. **Check browser DevTools**: F12 > Console & Network tabs
3. **Use database client**: MySQL Workbench for complex queries
4. **Keep terminals open**: One for backend, one for build logs
5. **Use VS Code**: Better than Notepad for development
6. **Read error messages**: They usually tell you the issue
7. **Test endpoints directly**: Use curl or Postman
8. **Keep docs updated**: Help your future self

---

**Happy Coding! 🚀**

Last updated: February 4, 2026
