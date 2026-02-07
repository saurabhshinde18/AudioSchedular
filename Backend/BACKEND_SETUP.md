# Audio Scheduler Backend Setup Guide

## Prerequisites

- **.NET 8.0 SDK** - Download from https://dotnet.microsoft.com/download
- **MySQL Server** - Download from https://www.mysql.com/downloads/
- **Visual Studio 2022** or **Visual Studio Code**

## Database Setup

### Option 1: Using MySQL Workbench or Command Line

1. Open MySQL Workbench or MySQL Command Line Client
2. Run the SQL script from `Migrations/InitialCreate.sql`:

```sql
-- Copy and paste the entire content of Migrations/InitialCreate.sql
```

Or via command line:
```bash
mysql -u root -p < Migrations/InitialCreate.sql
```

### Option 2: Automatic Migration (Recommended)

The application will automatically create the database and tables on first run if the `Program.cs` migration code is executed.

## Configuration

### Update Connection String

Edit `appsettings.json` and update the MySQL connection string if needed:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Database=AudioSchedulerDB;User=root;Password=root;"
  }
}
```

**Change the following as needed:**
- `Server`: MySQL server address (default: localhost)
- `Database`: Database name (default: AudioSchedulerDB)
- `User`: MySQL username (default: root)
- `Password`: MySQL password (default: root)

## Running the Application

### Using Visual Studio 2022

1. Open `AudioSchedulerAPI.csproj` in Visual Studio 2022
2. Restore NuGet packages: `dotnet restore`
3. Build the solution: `Ctrl+Shift+B`
4. Press `F5` or click "Run" to start the application
5. The API will run on `https://localhost:5001` and `http://localhost:5000`

### Using Command Line

```bash
# Navigate to the project directory
cd d:\Internship\AudioSchedulerAPI

# Restore packages
dotnet restore

# Build the project
dotnet build

# Run the application
dotnet run
```

The API will be available at:
- HTTP: `http://localhost:5000`
- HTTPS: `https://localhost:5001`

## Swagger API Documentation

Once the application is running, visit:
```
http://localhost:5000/swagger/index.html
```

This provides an interactive API documentation where you can test all endpoints.

## API Endpoints

### Devices
- `GET /api/devices` - Get all devices
- `GET /api/devices/{id}` - Get specific device
- `POST /api/devices` - Create device
- `PUT /api/devices/{id}` - Update device
- `DELETE /api/devices/{id}` - Delete device

### Tracks
- `GET /api/tracks` - Get all tracks
- `GET /api/tracks?type=Songs` - Get tracks by type
- `GET /api/tracks/{id}` - Get specific track
- `POST /api/tracks` - Upload track (multipart/form-data)
- `PUT /api/tracks/{id}` - Update track
- `DELETE /api/tracks/{id}` - Delete track

### Playlists
- `GET /api/playlists` - Get all playlists
- `GET /api/playlists/{id}` - Get specific playlist
- `POST /api/playlists` - Create playlist
- `PUT /api/playlists/{id}` - Update playlist
- `DELETE /api/playlists/{id}` - Delete playlist

### Groups
- `GET /api/groups` - Get all groups
- `GET /api/groups/{id}` - Get specific group
- `POST /api/groups` - Create group
- `PUT /api/groups/{id}` - Update group
- `DELETE /api/groups/{id}` - Delete group
- `POST /api/groups/{groupId}/playlists/{playlistId}` - Assign playlist to group
- `DELETE /api/groups/{groupId}/playlists/{playlistId}` - Remove playlist from group

## Frontend Integration

The frontend is already configured to connect to the API. Update the API URL in `api-service.js` if needed:

```javascript
const API_BASE_URL = 'http://localhost:5000/api';
```

## Project Structure

```
AudioSchedulerAPI/
├── Models/                 # Data models
│   ├── Device.cs
│   ├── Track.cs
│   ├── Playlist.cs
│   ├── Group.cs
│   ├── PlaylistTrack.cs
│   ├── GroupDevice.cs
│   └── GroupPlaylist.cs
├── DTOs/                  # Data Transfer Objects
│   ├── DeviceDto.cs
│   ├── TrackDto.cs
│   ├── PlaylistDto.cs
│   └── GroupDto.cs
├── Controllers/            # API Controllers
│   ├── DevicesController.cs
│   ├── TracksController.cs
│   ├── PlaylistsController.cs
│   └── GroupsController.cs
├── Data/
│   └── AudioSchedulerDbContext.cs  # Entity Framework DbContext
├── Migrations/
│   └── InitialCreate.sql   # Database creation script
├── Program.cs              # Application entry point
├── appsettings.json        # Configuration
└── AudioSchedulerAPI.csproj # Project file
```

## Database Schema

### Tables
- **Devices**: Stores audio device information
- **Tracks**: Stores audio track metadata
- **Playlists**: Stores playlist information
- **Groups**: Stores device groups
- **PlaylistTracks**: Junction table (Playlists ↔ Tracks)
- **GroupDevices**: Junction table (Groups ↔ Devices)
- **GroupPlaylists**: Junction table (Groups ↔ Playlists)

## Common Issues

### Connection String Error
**Error**: "Unable to connect to MySQL server"
**Solution**: 
- Ensure MySQL is running
- Check username and password in `appsettings.json`
- Verify database name is correct

### Port Already in Use
**Error**: "Address already in use"
**Solution**:
- Change the port in `launchSettings.json`
- Or kill the process using the port

### CORS Errors
**Error**: "CORS policy: No 'Access-Control-Allow-Origin' header"
**Solution**:
- The backend is already configured with CORS enabled
- If needed, update the allowed origins in `Program.cs`

## Environment Variables (Optional)

You can also use environment variables for sensitive data:

```bash
set ConnectionStrings:DefaultConnection=Server=localhost;Database=AudioSchedulerDB;User=root;Password=root;
```

## Deployment

For production deployment:

1. Update `appsettings.json` with production database credentials
2. Set environment to Production: `ASPNETCORE_ENVIRONMENT=Production`
3. Publish the application: `dotnet publish -c Release`
4. Host on IIS, Azure, or other hosting service

## Support

For issues or questions:
1. Check the Swagger documentation
2. Review the console output for error messages
3. Check the MySQL error logs
4. Ensure all prerequisites are installed correctly

---

Happy scheduling! 🎵
