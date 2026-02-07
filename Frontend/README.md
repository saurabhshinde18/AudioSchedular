# Audio Scheduler Application

A modern, fully-functional Audio Scheduling application built with HTML, CSS, JavaScript, and Tailwind CSS.

## Features

### 📤 Upload Tab
- Upload audio tracks in multiple formats (MP3, WAV, OGG)
- Categorize tracks by type:
  - Songs
  - Jingles
  - Announcements
  - Advertisements

### 🎵 Tracks Tab
- View complete track library with details
- Filter by track type
- Manage tracks with select/unselect all options
- Add tracks to playlists
- Delete tracks
- See track duration, size, and date range

### 📋 Playlists Tab
- Create custom playlists
- Configure playlist settings:
  - Playlist name
  - Type (General, Morning, Afternoon, Evening)
  - Playback order (Sequential, Random, Repeat)
- Assign playlists to device groups
- Manage multiple playlists

### 🖥️ Devices Tab
- **Device Management**
  - Add new audio devices
  - View device details (Name, Unique ID/MAC Address)
  - Edit device information
  - Delete devices

- **Group Management**
  - Create device groups
  - Assign multiple devices to a group
  - Organize devices for scheduling

### 📅 Schedule Tab
- View real-time schedule status with live clock
- 24-hour hourly schedule grid
- Visual representation of scheduled content:
  - Number of songs
  - Number of advertisements
  - Number of jingles
- Navigate between days
- Currently playing track information

## Design Features

- **Modern UI**: Clean, professional design using Tailwind CSS
- **Responsive Layout**: Adapts to different screen sizes
- **Purple Theme**: Primary accent color for brand consistency
- **Smooth Animations**: Fade-in effects and transitions
- **Modal Dialogs**: Overlay modals for adding devices and groups
- **Interactive Elements**: Hover effects and visual feedback

## File Structure

```
Audio Schedular/
├── index.html      # Main HTML structure
├── styles.css      # Custom CSS styling
├── script.js       # JavaScript functionality
└── README.md       # Documentation
```

## How to Use

1. **Open the App**: Double-click `index.html` or open it in any modern web browser

2. **Upload Tracks**:
   - Click "Upload" tab
   - Select track type from dropdown
   - Click "Choose Audio Files" to select files
   - Click "Upload" to add them

3. **Manage Tracks**:
   - Click "Tracks" tab
   - Filter by type using the dropdown
   - Use checkboxes to select tracks
   - Use action buttons to manage

4. **Create Playlists**:
   - Click "Playlists" tab
   - Enter playlist name, type, and playback order
   - Click "Save" to create

5. **Manage Devices**:
   - Click "Devices" tab
   - Click "Add Device" to create new devices
   - Enter device name and unique ID
   - Click "Create Group" to organize devices

6. **View Schedule**:
   - Click "Schedule" tab
   - See live status with current time
   - Navigate between days using arrow buttons
   - View hourly content breakdown

## Technical Details

- **HTML5**: Semantic markup
- **CSS3**: Tailwind CSS utility-first framework + custom styles
- **JavaScript**: Vanilla JS (no dependencies)
- **Responsive**: Mobile-friendly design
- **Browser Support**: All modern browsers (Chrome, Firefox, Safari, Edge)

## Features Included

✅ Tab-based navigation
✅ Modal dialogs for adding items
✅ Real-time clock display
✅ Track upload with categorization
✅ Device management system
✅ Group management
✅ Playlist creation and management
✅ Visual schedule grid
✅ Responsive design
✅ Smooth animations and transitions

## Color Scheme

- **Primary**: Purple (#9333ea)
- **Secondary**: Blue (#3b82f6)
- **Danger**: Red (#ef4444)
- **Success**: Green (#22c55e)
- **Background**: Gray (#f3f4f6)
- **Text**: Gray (#1f2937)

## Notes

- All data is stored in the browser's memory (persists during session)
- To add localStorage persistence, modify the `appData` object in `script.js`
- The schedule is automatically generated based on the number of tracks
- Track details (size, dates) are automatically calculated

---

Developed with ❤️ using HTML, CSS, JavaScript, and Tailwind CSS
