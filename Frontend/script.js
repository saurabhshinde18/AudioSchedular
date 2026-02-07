// Audio Scheduler App JavaScript

// Data storage
const appData = {
    devices: [],
    tracks: [],
    playlists: [],
    groups: [],
    schedule: {},
    isLoading: false,
    apiError: null
};

let currentDate = new Date();
let currentTab = 'upload';
let selectedUploadFiles = [];

// Initialize app
document.addEventListener('DOMContentLoaded', async () => {
    initializeTabs();
    initializeEventListeners();
    
    // Load data from API
    try {
        await loadAllData();
    } catch (error) {
        console.error('Error loading data:', error);
        showNotification('Error loading data from server', 'error');
    }
    
    updateLiveTime();
    setInterval(updateLiveTime, 1000);
});

// Load all data from API
async function loadAllData() {
    try {
        appData.isLoading = true;
        
        // Load devices
        try {
            appData.devices = await DevicesAPI.getAll();
            console.log('Loaded', appData.devices.length, 'devices');
        } catch (e) {
            console.warn('Could not load devices from API:', e);
            appData.devices = [];
        }
        
        // Load tracks
        try {
            appData.tracks = (await TracksAPI.getAll()).map(normalizeTrack);
            console.log('Loaded', appData.tracks.length, 'tracks');
        } catch (e) {
            console.warn('Could not load tracks from API:', e);
            appData.tracks = [];
        }
        
        // Load playlists (skip if table doesn't exist)
        try {
            appData.playlists = await PlaylistsAPI.getAll();
            // Populate tracks for each playlist
            appData.playlists.forEach(playlist => {
                const parsedOncePerX = parseInt(playlist.oncePerXValue, 10);
                if (Number.isFinite(parsedOncePerX)) {
                    playlist.oncePerXValue = parsedOncePerX;
                }
                const parsedMinute = parseInt(playlist.minuteOfHour, 10);
                if (Number.isFinite(parsedMinute)) {
                    playlist.minuteOfHour = parsedMinute;
                }
                if (playlist.trackIds && Array.isArray(playlist.trackIds)) {
                    playlist.tracks = appData.tracks.filter(t => playlist.trackIds.includes(t.id));
                } else {
                    playlist.tracks = [];
                }
            });
            console.log('Loaded', appData.playlists.length, 'playlists');
        } catch (e) {
            console.warn('Could not load playlists from API (table may not exist):', e);
            appData.playlists = [];
        }
        
        // Load groups (skip if table doesn't exist)
        try {
            appData.groups = await GroupsAPI.getAll();
            console.log('Loaded', appData.groups.length, 'groups');
        } catch (e) {
            console.warn('Could not load groups from API (table may not exist):', e);
            appData.groups = [];
        }
        
        // Render UI with loaded data
        renderDevices();
        renderTracks();
        renderPlaylists();
        renderGroups();
        renderSchedule();
        
        appData.isLoading = false;
        
        // Show success message if data loaded
        if (appData.devices.length > 0 || appData.tracks.length > 0 || appData.playlists.length > 0 || appData.groups.length > 0) {
            showNotification('Data loaded successfully!', 'success');
        }
    } catch (error) {
        console.error('Error loading data:', error);
        appData.isLoading = false;
        showNotification('Error loading data from server', 'error');
        // Don't re-throw; allow app to work with partial data
    }
}

// Tab functionality
function initializeTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    
    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabName = btn.getAttribute('data-tab');
            switchTab(tabName);
        });
    });
    
    // Set initial active tab
    switchTab('upload');
}

function switchTab(tabName) {
    // Hide all tabs
    const allTabs = document.querySelectorAll('.tab-content');
    allTabs.forEach(tab => tab.classList.add('hidden'));
    
    // Remove active state from all buttons
    const allButtons = document.querySelectorAll('.tab-btn');
    allButtons.forEach(btn => btn.classList.remove('active'));
    
    // Show selected tab
    const selectedTab = document.getElementById(tabName);
    if (selectedTab) {
        selectedTab.classList.remove('hidden');
    }
    
    // Add active state to clicked button
    const selectedButton = document.querySelector(`[data-tab="${tabName}"]`);
    if (selectedButton) {
        selectedButton.classList.add('active');
    }
    
    currentTab = tabName;
    if (currentTab === 'schedule') {
        renderSchedule();
    }
}

function refreshScheduleIfVisible() {
    if (currentTab === 'schedule') {
        renderSchedule();
    }
}

// Event listeners initialization
function initializeEventListeners() {
    // Upload tab
    document.getElementById('chooseFilesBtn').addEventListener('click', () => {
        document.getElementById('audioFiles').click();
    });
    
    document.getElementById('audioFiles').addEventListener('change', handleFileSelection);
    document.getElementById('uploadBtn').addEventListener('click', handleUpload);
    
    // Tracks tab
    document.getElementById('tracksList').addEventListener('click', (e) => {
        if (e.target.type === 'checkbox') {
            // Handle checkbox changes
            return;
        }
        if (e.target.type === 'date') {
            // Force open the native picker when supported (Chromium)
            if (typeof e.target.showPicker === 'function') {
                e.target.showPicker();
            }
        }
    });
    document.getElementById('tracksList').addEventListener('change', handleInlineTrackDateChange);

    // Track filter
    document.getElementById('trackTypeFilter').addEventListener('change', renderTracks);
    document.getElementById('selectAllTracksBtn')?.addEventListener('click', selectAllTracks);
    document.getElementById('unselectAllTracksBtn')?.addEventListener('click', unselectAllTracks);
    document.getElementById('deleteSelectedTracksBtn')?.addEventListener('click', deleteSelectedTracks);

    document.getElementById('playlistType')?.addEventListener('change', updateMinuteOfHourVisibility);
    
    // Playlists tab
    document.getElementById('createPlaylistBtn').addEventListener('click', openPlaylistModal);
    document.getElementById('savePlaylistBtn').addEventListener('click', savePlaylist);
    document.getElementById('cancelPlaylistBtn').addEventListener('click', closePlaylistModal);
    
    // Playlist modal - close on outside click
    document.getElementById('playlistModal').addEventListener('click', (e) => {
        if (e.target.id === 'playlistModal') {
            closePlaylistModal();
        }
    });
    
    // Add to Playlist modal - close on outside click
    document.getElementById('addToPlaylistModal').addEventListener('click', (e) => {
        if (e.target.id === 'addToPlaylistModal') {
            closeAddToPlaylistModal();
        }
    });
    
    // Devices tab
    document.getElementById('addDeviceBtn').addEventListener('click', openAddDeviceModal);
    document.getElementById('saveDeviceBtn').addEventListener('click', saveDevice);
    document.getElementById('closeDeviceModal').addEventListener('click', closeAddDeviceModal);
    document.getElementById('closeDeviceModalBtn').addEventListener('click', closeAddDeviceModal);
    
    document.getElementById('createGroupBtn').addEventListener('click', openCreateGroupModal);
    document.getElementById('saveGroupBtn').addEventListener('click', saveGroup);
    document.getElementById('closeGroupModal').addEventListener('click', closeCreateGroupModal);
    document.getElementById('closeGroupModalBtn').addEventListener('click', closeCreateGroupModal);
    
    // Edit track modal listeners
    document.getElementById('closeEditTrackModal').addEventListener('click', closeEditTrackModal);
    document.getElementById('closeEditTrackModalBtn').addEventListener('click', closeEditTrackModal);
    document.getElementById('saveEditTrackBtn').addEventListener('click', saveEditTrack);
    
    // Schedule tab
    document.getElementById('prevDay').addEventListener('click', previousDay);
    document.getElementById('nextDay').addEventListener('click', nextDay);
    document.getElementById('livePlayDot')?.addEventListener('click', playLiveScheduledTrack);
    document.getElementById('scheduleGroupSelect')?.addEventListener('change', renderSchedule);
}

function normalizeTrackType(rawType) {
    const type = String(rawType || '').trim().toLowerCase();
    if (type === 'song' || type === 'songs') return 'Songs';
    if (type === 'jingle' || type === 'jingles') return 'Jingles';
    if (type === 'announcement' || type === 'announcements') return 'Announcements';
    if (type === 'advertisement' || type === 'advertisements') return 'Advertisements';
    return rawType || '';
}

function normalizeTrack(track) {
    if (!track || typeof track !== 'object') return track;
    return {
        ...track,
        type: normalizeTrackType(track.type),
        filePath: track.filePath || track.FilePath || track.file_path || ''
    };
}


// Upload functionality
function handleFileSelection(e) {
    selectedUploadFiles = Array.from(e.target.files);
    const filesList = document.getElementById('filesList');
    filesList.innerHTML = '';
    
    selectedUploadFiles.forEach((file, index) => {
        const fileItem = document.createElement('div');
        fileItem.className = 'text-sm text-gray-600 p-2 bg-gray-100 rounded flex justify-between items-center';
        fileItem.innerHTML = `
            <span>${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)</span>
            <button type="button" class="text-red-500 hover:text-red-700" data-remove-index="${index}">Remove</button>
        `;
        filesList.appendChild(fileItem);
    });

    filesList.querySelectorAll('[data-remove-index]').forEach(button => {
        button.addEventListener('click', (event) => {
            const removeIndex = Number(event.currentTarget.getAttribute('data-remove-index'));
            if (Number.isNaN(removeIndex)) return;
            selectedUploadFiles.splice(removeIndex, 1);
            renderSelectedUploadFiles();
        });
    });
}

function renderSelectedUploadFiles() {
    const filesList = document.getElementById('filesList');
    filesList.innerHTML = '';

    selectedUploadFiles.forEach((file, index) => {
        const fileItem = document.createElement('div');
        fileItem.className = 'text-sm text-gray-600 p-2 bg-gray-100 rounded flex justify-between items-center';
        fileItem.innerHTML = `
            <span>${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)</span>
            <button type="button" class="text-red-500 hover:text-red-700" data-remove-index="${index}">Remove</button>
        `;
        filesList.appendChild(fileItem);
    });

    filesList.querySelectorAll('[data-remove-index]').forEach(button => {
        button.addEventListener('click', (event) => {
            const removeIndex = Number(event.currentTarget.getAttribute('data-remove-index'));
            if (Number.isNaN(removeIndex)) return;
            selectedUploadFiles.splice(removeIndex, 1);
            renderSelectedUploadFiles();
        });
    });

    if (selectedUploadFiles.length === 0) {
        document.getElementById('audioFiles').value = '';
    }
}

function handleUpload() {
    const files = selectedUploadFiles.length > 0
        ? selectedUploadFiles
        : Array.from(document.getElementById('audioFiles').files);
    const trackType = document.getElementById('trackType').value;
    
    if (!files || files.length === 0) {
        showNotification('Please select audio files', 'error');
        return;
    }

    let uploadedCount = 0;
    
    Array.from(files).forEach(file => {
        const trackData = {
            name: file.name.replace(/\.[^/.]+$/, ''),
            type: normalizeTrackType(trackType),
            sizeInBytes: file.size,
            startDate: '',
            endDate: '',
            audioFile: file
        };

        TracksAPI.create(trackData)
            .then(track => {
                const localAudioUrl = URL.createObjectURL(file);
                appData.tracks.push({
                    ...normalizeTrack(track),
                    localAudioUrl
                });
                uploadedCount++;
                
                if (uploadedCount === files.length) {
                    renderTracks();
                    document.getElementById('audioFiles').value = '';
                    document.getElementById('filesList').innerHTML = '';
                    selectedUploadFiles = [];
                    refreshScheduleIfVisible();
                    showNotification(`${uploadedCount} track(s) uploaded successfully!`, 'success');
                }
            })
            .catch(error => {
                console.error('Error uploading track:', error);
            });
    });
}

// Render tracks
function formatDateForInput(value) {
    if (!value) return '';
    if (value instanceof Date) {
        return value.toISOString().split('T')[0];
    }
    if (typeof value === 'string') {
        return value.split('T')[0];
    }
    return '';
}

function formatBytes(bytes) {
    if (!bytes && bytes !== 0) return '';
    const units = ['B', 'KB', 'MB', 'GB'];
    let size = bytes;
    let unitIndex = 0;
    while (size >= 1024 && unitIndex < units.length - 1) {
        size /= 1024;
        unitIndex += 1;
    }
    return `${size.toFixed(unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
}

function renderTracks() {
    const tracksList = document.getElementById('tracksList');
    tracksList.innerHTML = '';

    // Get filter value
    const filterValue = document.getElementById('trackTypeFilter').value;

    // Filter tracks based on selected type
    const filteredTracks = filterValue === 'All Types'
        ? appData.tracks
        : appData.tracks.filter(track => track.type === filterValue);

    filteredTracks.forEach(track => {
        const trackItem = document.createElement('div');
        trackItem.className = 'track-item';

        const sizeLabel = track.size || (track.sizeInBytes ? formatBytes(track.sizeInBytes) : '');
        const filename = track.filename || track.fileName || track.originalName || track.name;
        const startDateValue = formatDateForInput(track.startDate);
        const endDateValue = formatDateForInput(track.endDate);
        const isUnlimited = Boolean(track.unlimited);
        const hasStart = Boolean(startDateValue);
        const hasEnd = Boolean(endDateValue);
        const isScheduled = (hasStart && hasEnd) || isUnlimited;
        const statusText = isScheduled ? (isUnlimited ? 'Scheduled (Unlimited)' : 'Scheduled') : 'Select dates to schedule';

        trackItem.innerHTML = `
            <input type="checkbox" id="track-${track.id}">
            <div class="track-main">
                <div class="track-title">${track.name}</div>
                <div class="track-meta">Type: <span class="track-meta-strong">${track.type}</span></div>
                <div class="track-meta">${filename}${sizeLabel ? ` (${sizeLabel})` : ''}</div>
            </div>
            <div class="track-dates">
                <div class="track-date">
                    <label>Start Date</label>
                    <input type="date" value="${startDateValue}" data-track-id="${track.id}" data-field="startDate">
                </div>
                <div class="track-date">
                    <label>End Date</label>
                    <input type="date" value="${endDateValue}" data-track-id="${track.id}" data-field="endDate" ${isUnlimited ? 'disabled' : ''}>
                    <label class="track-end-toggle">
                        <input type="checkbox" data-track-id="${track.id}" data-field="endDateUnlimited" ${isUnlimited ? 'checked' : ''}>
                    </label>
                </div>
            </div>
            <div class="track-status ${isScheduled ? 'scheduled' : 'unscheduled'}">${statusText}</div>
            <div class="track-actions">
                <button class="p-2 text-blue-500 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition" title="Edit" onclick="editTrack(${track.id})">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-7.5-1.5L18 2.5M11 7l6 6"></path></svg>
                </button>
                <button class="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition" title="Delete" onclick="deleteTrack(${track.id})">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                </button>
            </div>
        `;
        tracksList.appendChild(trackItem);
    });
}

function handleInlineTrackDateChange(e) {
    const target = e.target;
    if (target && target.type === 'checkbox' && target.dataset.field === 'endDateUnlimited') {
        const trackId = parseInt(target.dataset.trackId, 10);
        const track = appData.tracks.find(t => t.id === trackId);
        if (!track) return;

        const endInput = target.closest('.track-date')?.querySelector('input[type="date"]');
        const unlimited = target.checked;
        track.unlimited = unlimited;
        if (endInput) {
            endInput.disabled = unlimited;
            if (unlimited) {
                endInput.value = '';
            }
        }

        track.endDate = unlimited ? '' : (endInput?.value || '');
        updateTrackStatusInline(target.closest('.track-item'), track);
        if (unlimited) return;
    }
    if (!target || target.type !== 'date') return;

    const trackId = parseInt(target.dataset.trackId, 10);
    const field = target.dataset.field;
    if (!trackId || !field) return;

    const track = appData.tracks.find(t => t.id === trackId);
    if (!track) return;

    const newValue = target.value;
    track[field] = newValue;
    if (field === 'startDate') {
        const endInput = target.closest('.track-item')?.querySelector('input[data-field="endDate"]');
        if (endInput && !endInput.value) {
            track.endDate = '';
        }
    }

    if (field === 'startDate' && !track.unlimited) {
        const endInput = target.closest('.track-item')?.querySelector('input[data-field="endDate"]');
        const endValue = endInput?.value || '';
        if (!endValue) {
            // Allow start date selection without forcing end date immediately
            updateTrackStatusInline(target.closest('.track-item'), track);
        }
    }

    updateTrackStatusInline(target.closest('.track-item'), track);

    const startValue = formatDateForInput(track.startDate);
    const endValue = formatDateForInput(track.endDate);
    if (!startValue || (!endValue && !track.unlimited)) return;

    TracksAPI.update(trackId, {
        name: track.name,
        type: track.type,
        startDate: new Date(startValue),
        endDate: track.unlimited ? new Date(startValue) : new Date(endValue)
    })
    .then(() => {
        renderTracks();
        refreshScheduleIfVisible();
        showNotification('Track dates updated successfully!', 'success');
    })
    .catch(error => {
        console.error('Error updating track dates:', error);
        showNotification('Error updating track dates', 'error');
    });
}

function updateTrackStatusInline(trackItem, track) {
    if (!trackItem || !track) return;
    const startValue = formatDateForInput(track.startDate);
    const endValue = formatDateForInput(track.endDate);
    const isUnlimited = Boolean(track.unlimited);
    const hasStart = Boolean(startValue);
    const hasEnd = Boolean(endValue);
    const isScheduled = (hasStart && hasEnd) || isUnlimited;
    const statusEl = trackItem.querySelector('.track-status');
    if (statusEl) {
        statusEl.textContent = isScheduled ? (isUnlimited ? 'Scheduled (Unlimited)' : 'Scheduled') : 'Select dates to schedule';
        statusEl.classList.toggle('scheduled', isScheduled);
        statusEl.classList.toggle('unscheduled', !isScheduled);
    }
}

function selectAllTracks() {
    document.querySelectorAll('#tracksList input[type="checkbox"]').forEach(cb => {
        cb.checked = true;
    });
}

function unselectAllTracks() {
    document.querySelectorAll('#tracksList input[type="checkbox"]').forEach(cb => {
        cb.checked = false;
    });
}

function deleteSelectedTracks() {
    const selectedIds = Array.from(document.querySelectorAll('#tracksList input[type="checkbox"]:checked'))
        .map(cb => parseInt(cb.id.replace('track-', ''), 10))
        .filter(id => Number.isFinite(id));

    if (selectedIds.length === 0) {
        showNotification('Please select at least one track to delete', 'warning');
        return;
    }

    if (!confirm(`Delete ${selectedIds.length} selected track(s)?`)) {
        return;
    }

    Promise.all(selectedIds.map(id => TracksAPI.delete(id)))
        .then(() => {
            appData.tracks = appData.tracks.filter(t => !selectedIds.includes(t.id));
            renderTracks();
            refreshScheduleIfVisible();
            showNotification('Selected tracks deleted successfully!', 'success');
        })
        .catch(error => {
            console.error('Error deleting tracks:', error);
            showNotification('Error deleting selected tracks', 'error');
        });
}

// Playlist functionality
function savePlaylist() {
    const name = document.getElementById('playlistName').value;
    const type = document.getElementById('playlistType').value;
    const order = document.getElementById('playbackOrder').value;
    
    if (!name) {
        showNotification('Please enter a playlist name', 'error');
        return;
    }
    
    PlaylistsAPI.create({
        name: name,
        type: type,
        playbackOrder: order,
        trackIds: []
    }).then(playlist => {
        appData.playlists.push(playlist);
        
        document.getElementById('playlistName').value = '';
        document.getElementById('playlistType').value = 'general';
        document.getElementById('playbackOrder').value = 'sequential';
        
        renderPlaylists();
        showNotification('Playlist created successfully!', 'success');
    }).catch(error => {
        console.error('Error creating playlist:', error);
        showNotification('Error creating playlist', 'error');
    });
}


function renderPlaylists() {
    const playlistsList = document.getElementById('playlistsList');
    playlistsList.innerHTML = '';
    
    if (appData.playlists.length === 0) {
        playlistsList.innerHTML = '<p class="text-gray-500">No playlists created yet.</p>';
        return;
    }
    
    appData.playlists.forEach(playlist => {
        const tracks = playlist.tracks || [];
        const totalTracks = tracks.length;
        const playlistType = playlist.type || 'general';
        const order = playlist.playbackOrder || 'sequential';
        const assignedGroups = (playlist.groupIds || [])
            .map(id => appData.groups.find(g => g.id === id)?.name)
            .filter(Boolean);
        
        const item = document.createElement('div');
        item.className = 'playlist-card';
        item.innerHTML = `
            <div class="playlist-header">
                <div>
                    <div class="playlist-title">${playlist.name}</div>
                    <div class="playlist-meta">
                        <span>${playlist.description || ''}</span>
                        <span>${playlistType} | ${order}</span>
                        <span>${totalTracks} ${totalTracks === 1 ? 'track' : 'tracks'}</span>
                    </div>
                    <div class="playlist-assigned">
                        Assigned to:
                        <span class="playlist-badges">
                            ${assignedGroups.length > 0
                                ? assignedGroups.map(name => `<span class="playlist-badge">${name}</span>`).join('')
                                : '<span class="playlist-badge">No groups</span>'}
                        </span>
                    </div>
                </div>
                <div class="playlist-actions">
                    <button class="edit-btn" title="Edit" onclick="editPlaylist(${playlist.id})">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                    </button>
                    <button class="delete-btn" title="Delete" onclick="deletePlaylist(${playlist.id})">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                    </button>
                </div>
            </div>
            <div class="playlist-track-list">
                ${tracks.length > 0 ? tracks.map((track, index) => `
                    <div class="playlist-track-item">
                        ${index + 1}. ${track.name || track.filename || 'Unknown Track'}
                    </div>
                `).join('') : '<p class="text-sm text-gray-500">No tracks added yet</p>'}
            </div>
        `;
        playlistsList.appendChild(item);
    });
}

// Playlist management functions
let currentEditingPlaylistId = null;

function openPlaylistModal() {
    currentEditingPlaylistId = null;
    document.getElementById('playlistModalTitle').textContent = 'Create New Playlist';
    document.getElementById('playlistName').value = '';
    document.getElementById('playlistDescription').value = '';
    document.getElementById('playlistType').value = 'general';
    document.getElementById('playbackOrder').value = 'sequential';
    document.getElementById('playlistMinuteOfHour').value = '0';
    document.getElementById('playlistOncePerXValue').value = '1';
    updateMinuteOfHourVisibility();
    renderPlaylistGroupsList([]);
    document.getElementById('playlistModal').classList.remove('hidden');
}

function closePlaylistModal() {
    document.getElementById('playlistModal').classList.add('hidden');
    currentEditingPlaylistId = null;
}

function editPlaylist(playlistId) {
    const playlist = appData.playlists.find(p => p.id === playlistId);
    if (!playlist) return;
    
    currentEditingPlaylistId = playlistId;
    document.getElementById('playlistModalTitle').textContent = 'Edit Playlist';
    document.getElementById('playlistName').value = playlist.name;
    document.getElementById('playlistDescription').value = playlist.description || '';
    document.getElementById('playlistType').value = playlist.type;
    document.getElementById('playbackOrder').value = playlist.playbackOrder;
    document.getElementById('playlistMinuteOfHour').value = playlist.minuteOfHour ?? 0;
    document.getElementById('playlistOncePerXValue').value = playlist.oncePerXValue ?? 1;
    updateMinuteOfHourVisibility();
    const assignedGroups = appData.groups
        .filter(g => (g.playlistIds || []).includes(playlistId))
        .map(g => g.id);
    renderPlaylistGroupsList(assignedGroups);
    document.getElementById('playlistModal').classList.remove('hidden');
}

function deletePlaylist(playlistId) {
    if (!confirm('Are you sure you want to delete this playlist?')) {
        return;
    }
    
    PlaylistsAPI.delete(playlistId).then(() => {
        appData.playlists = appData.playlists.filter(p => p.id !== playlistId);
        renderPlaylists();
        refreshScheduleIfVisible();
        showNotification('Playlist deleted successfully!', 'success');
    }).catch(error => {
        console.error('Error deleting playlist:', error);
        showNotification('Error deleting playlist', 'error');
    });
}

function savePlaylist() {
    const name = document.getElementById('playlistName').value.trim();
    const description = document.getElementById('playlistDescription').value.trim();
    const type = document.getElementById('playlistType').value;
    const playbackOrder = document.getElementById('playbackOrder').value;
    const minuteOfHour = parseInt(document.getElementById('playlistMinuteOfHour').value, 10);
    const oncePerXValue = parseInt(document.getElementById('playlistOncePerXValue').value, 10);
    const groupIds = Array.from(document.querySelectorAll('#playlistGroupsList input[type="checkbox"]:checked'))
        .map(cb => parseInt(cb.value, 10));
    
    if (!name) {
        showNotification('Please enter a playlist name', 'error');
        return;
    }
    
    const existingPlaylist = currentEditingPlaylistId
        ? appData.playlists.find(p => p.id === currentEditingPlaylistId)
        : null;

    const playlistData = {
        name,
        description,
        type,
        playbackOrder,
        minuteOfHour: Number.isFinite(minuteOfHour) ? Math.max(0, Math.min(59, minuteOfHour)) : 0,
        oncePerXValue: Number.isFinite(oncePerXValue) ? Math.max(1, oncePerXValue) : 1,
        groupIds,
        trackIds: existingPlaylist?.trackIds ? [...existingPlaylist.trackIds] : []
    };
    
    if (currentEditingPlaylistId) {
        // Update existing playlist
        PlaylistsAPI.update(currentEditingPlaylistId, playlistData).then(() => {
            const playlist = appData.playlists.find(p => p.id === currentEditingPlaylistId);
            if (playlist) {
                Object.assign(playlist, playlistData);
            }
            return syncPlaylistGroupAssignments(currentEditingPlaylistId, groupIds);
        }).then(() => {
            renderPlaylists();
            closePlaylistModal();
            refreshScheduleIfVisible();
            showNotification('Playlist updated successfully!', 'success');
        }).catch(error => {
            console.error('Error updating playlist:', error);
            showNotification('Error updating playlist', 'error');
        });
    } else {
        // Create new playlist
        PlaylistsAPI.create(playlistData).then(newPlaylist => {
            appData.playlists.push(newPlaylist);
            return syncPlaylistGroupAssignments(newPlaylist.id, groupIds);
        }).then(() => {
            renderPlaylists();
            closePlaylistModal();
            refreshScheduleIfVisible();
            showNotification('Playlist created successfully!', 'success');
        }).catch(error => {
            console.error('Error creating playlist:', error);
            showNotification('Error creating playlist', 'error');
        });
    }
}

async function syncPlaylistGroupAssignments(playlistId, selectedGroupIds) {
    const currentGroupIds = appData.groups
        .filter(g => (g.playlistIds || []).includes(playlistId))
        .map(g => g.id);

    const toAdd = selectedGroupIds.filter(id => !currentGroupIds.includes(id));
    const toRemove = currentGroupIds.filter(id => !selectedGroupIds.includes(id));

    await Promise.all([
        ...toAdd.map(id => GroupsAPI.assignPlaylist(id, playlistId)),
        ...toRemove.map(id => GroupsAPI.removePlaylist(id, playlistId))
    ]);

    appData.groups.forEach(group => {
        const list = new Set(group.playlistIds || []);
        if (toAdd.includes(group.id)) list.add(playlistId);
        if (toRemove.includes(group.id)) list.delete(playlistId);
        group.playlistIds = Array.from(list);
    });
}

function updateMinuteOfHourVisibility() {
    const type = document.getElementById('playlistType')?.value;
    const field = document.getElementById('playlistMinuteField');
    const perXField = document.getElementById('playlistOncePerXField');
    if (!field) return;
    const shouldShow = type === 'once_per_hour';
    field.style.display = shouldShow ? '' : 'none';
    if (perXField) {
        perXField.style.display = type === 'once_per_x' ? '' : 'none';
    }
}

function renderPlaylistGroupsList(selectedIds = []) {
    const list = document.getElementById('playlistGroupsList');
    if (!list) return;

    list.innerHTML = '';
    if (!appData.groups || appData.groups.length === 0) {
        list.innerHTML = '<p class="text-xs text-gray-500 p-3">No groups available. Create a group first.</p>';
        return;
    }

    appData.groups.forEach(group => {
        const item = document.createElement('label');
        item.className = 'playlist-group-item';
        const isChecked = selectedIds.includes(group.id);
        item.innerHTML = `
            <input type="checkbox" value="${group.id}" ${isChecked ? 'checked' : ''}>
            <span>${group.name}</span>
        `;
        list.appendChild(item);
    });
}

// Add to Playlist functions
function openAddToPlaylistModal() {
    // Get selected tracks from checkboxes
    const selectedTracks = Array.from(document.querySelectorAll('#tracksList input[type="checkbox"]:checked'))
        .map(cb => parseInt(cb.id.replace('track-', ''), 10))
        .filter(id => Number.isFinite(id));
    
    if (selectedTracks.length === 0) {
        showNotification('Please select at least one track', 'error');
        return;
    }
    
    // Store selected track IDs
    currentSelectedTracks = selectedTracks;
    
    // Populate playlist dropdown
    const dropdown = document.getElementById('playlistSelectDropdown');
    dropdown.innerHTML = '<option value="">-- Choose a playlist --</option>';
    
    appData.playlists.forEach(playlist => {
        const option = document.createElement('option');
        option.value = playlist.id;
        option.textContent = playlist.name;
        dropdown.appendChild(option);
    });
    
    // Show modal
    document.getElementById('addToPlaylistModal').classList.remove('hidden');
}

function closeAddToPlaylistModal() {
    document.getElementById('addToPlaylistModal').classList.add('hidden');
    document.getElementById('playlistSelectDropdown').value = '';
    currentSelectedTracks = [];
}

function saveTrackToPlaylist() {
    const playlistId = document.getElementById('playlistSelectDropdown').value;
    
    if (!playlistId) {
        showNotification('Please select a playlist', 'error');
        return;
    }
    
    if (!currentSelectedTracks || currentSelectedTracks.length === 0) {
        showNotification('No tracks selected', 'error');
        return;
    }
    
    // Find the playlist
    const playlist = appData.playlists.find(p => p.id == playlistId);
    if (!playlist) {
        showNotification('Playlist not found', 'error');
        return;
    }
    
    // Add tracks to playlist
    const updatedTrackIds = [...new Set([...(playlist.trackIds || []), ...currentSelectedTracks])];
    
    PlaylistsAPI.update(playlistId, {
        name: playlist.name,
        type: playlist.type,
        playbackOrder: playlist.playbackOrder,
        description: playlist.description,
        minuteOfHour: playlist.minuteOfHour,
        oncePerXValue: playlist.oncePerXValue,
        trackIds: updatedTrackIds
    }).then(() => {
        // Update trackIds
        playlist.trackIds = updatedTrackIds;
        
        // Update the tracks array with actual track data
        const selectedTrackObjects = appData.tracks.filter(t => updatedTrackIds.includes(t.id));
        playlist.tracks = selectedTrackObjects;
        
        renderTracks(); // Clear checkboxes
        renderPlaylists(); // Refresh playlists display
        refreshScheduleIfVisible();
        closeAddToPlaylistModal();
        showNotification('Tracks added to playlist!', 'success');
    }).catch(error => {
        console.error('Error adding tracks to playlist:', error);
        showNotification('Error adding tracks to playlist', 'error');
    });
}

let currentSelectedTracks = [];
let currentEditingDeviceId = null;
let currentEditingGroupId = null;

// Device management
function openAddDeviceModal() {
    const title = document.getElementById('deviceModalTitle');
    const saveBtn = document.getElementById('saveDeviceBtn');
    if (title) title.textContent = 'Add New Device';
    if (saveBtn) saveBtn.textContent = 'Save Device';
    currentEditingDeviceId = null;
    document.getElementById('addDeviceModal').classList.remove('hidden');
}

function closeAddDeviceModal() {
    document.getElementById('addDeviceModal').classList.add('hidden');
    document.getElementById('deviceName').value = '';
    document.getElementById('deviceId').value = '';
    currentEditingDeviceId = null;
}

function saveDevice() {
    const name = document.getElementById('deviceName').value;
    const id = document.getElementById('deviceId').value;
    
    if (!name || !id) {
        showNotification('Please fill in all fields', 'error');
        return;
    }

    if (currentEditingDeviceId) {
        DevicesAPI.update(currentEditingDeviceId, { name, uniqueId: id })
            .then(() => {
                const index = appData.devices.findIndex(d => d.id === currentEditingDeviceId);
                if (index >= 0) {
                    appData.devices[index] = {
                        ...appData.devices[index],
                        name,
                        uniqueId: id
                    };
                }
                renderDevices();
                renderGroupDevicesList();
                closeAddDeviceModal();
                showNotification('Device updated successfully!', 'success');
            })
            .catch(error => {
                console.error('Error updating device:', error);
                showNotification('Error updating device', 'error');
            });
        return;
    }

    DevicesAPI.create({ name, uniqueId: id })
        .then(device => {
            appData.devices.push(device);
            renderDevices();
            renderGroupDevicesList();
            closeAddDeviceModal();
            showNotification('Device added successfully!', 'success');
        })
        .catch(error => {
            console.error('Error saving device:', error);
            showNotification('Error adding device', 'error');
        });
}

function renderDevices() {
    const devicesList = document.getElementById('devicesList');
    devicesList.innerHTML = '';
    
    if (appData.devices.length === 0) {
        devicesList.innerHTML = '<p class="text-gray-500">No devices added yet.</p>';
        return;
    }
    
    appData.devices.forEach(device => {
        const deviceCard = document.createElement('div');
        deviceCard.className = 'device-card';
        deviceCard.innerHTML = `
            <div class="device-info">
                <h3>
                    <span class="device-status ${device.isOnline ? 'online' : 'offline'}"></span>
                    ${device.name}
                </h3>
                <p>${device.type || 'Unknown'}</p>
                <p class="text-sm">${device.uniqueId}</p>
            </div>
            <div class="device-actions">
                <button class="edit-btn" title="Edit" onclick="editDevice(${device.id})">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-7.5-1.5L18 2.5M11 7l6 6"></path></svg>
                </button>
                <button class="delete-btn" title="Delete" onclick="deleteDevice(${device.id})">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                </button>
            </div>
        `;
        devicesList.appendChild(deviceCard);
    });
}

function deleteDevice(deviceId) {
    if (confirm('Are you sure you want to delete this device?')) {
        DevicesAPI.delete(deviceId)
            .then(() => {
                appData.devices = appData.devices.filter(d => d.id !== deviceId);
                renderDevices();
                showNotification('Device deleted successfully!', 'success');
            })
            .catch(error => {
                console.error('Error deleting device:', error);
                showNotification('Error deleting device', 'error');
            });
    }
}

// Group management
function openCreateGroupModal() {
    const title = document.getElementById('groupModalTitle');
    const saveBtn = document.getElementById('saveGroupBtn');
    if (title) title.textContent = 'Create New Group';
    if (saveBtn) saveBtn.textContent = 'Create Group';
    currentEditingGroupId = null;
    document.getElementById('createGroupModal').classList.remove('hidden');
    renderGroupDevicesList([]);
}

function closeCreateGroupModal() {
    document.getElementById('createGroupModal').classList.add('hidden');
    document.getElementById('groupName').value = '';
    currentEditingGroupId = null;
}

function renderGroupDevicesList(selectedIds = []) {
    const list = document.getElementById('groupDevicesList');
    list.innerHTML = '';

    const assignedElsewhere = new Set();
    appData.groups.forEach(group => {
        if (currentEditingGroupId && group.id === currentEditingGroupId) return;
        (group.deviceIds || []).forEach(id => assignedElsewhere.add(id));
    });

    appData.devices.forEach(device => {
        const label = document.createElement('label');
        label.className = 'flex items-center gap-2 p-2 hover:bg-gray-100 rounded cursor-pointer';
        const isChecked = selectedIds.includes(device.id);
        const isDisabled = assignedElsewhere.has(device.id);
        label.innerHTML = `
            <input type="checkbox" class="device-checkbox" value="${device.id}" ${isChecked ? 'checked' : ''} ${isDisabled ? 'disabled' : ''}>
            <span>${device.name} (${device.uniqueId})${isDisabled ? ' - assigned' : ''}</span>
        `;
        list.appendChild(label);
    });
}

function saveGroup() {
    const name = document.getElementById('groupName').value;
    const checkboxes = document.querySelectorAll('.device-checkbox:checked');
    
    if (!name) {
        showNotification('Please enter a group name', 'error');
        return;
    }
    
    if (checkboxes.length === 0) {
        showNotification('Please select at least one device', 'error');
        return;
    }
    
    const deviceIds = Array.from(checkboxes).map(cb => parseInt(cb.value));

    if (currentEditingGroupId) {
        GroupsAPI.update(currentEditingGroupId, { name, deviceIds })
            .then(() => {
                const index = appData.groups.findIndex(g => g.id === currentEditingGroupId);
                if (index >= 0) {
                    appData.groups[index] = { ...appData.groups[index], name, deviceIds };
                }
                renderGroups();
                refreshScheduleIfVisible();
                closeCreateGroupModal();
                showNotification('Group updated successfully!', 'success');
            })
            .catch(error => {
                console.error('Error updating group:', error);
                showNotification('Error updating group', 'error');
            });
        return;
    }

    GroupsAPI.create({ name, deviceIds })
        .then(group => {
            appData.groups.push(group);
            renderGroups();
            refreshScheduleIfVisible();
            closeCreateGroupModal();
            showNotification('Group created successfully!', 'success');
        })
        .catch(error => {
            console.error('Error creating group:', error);
            showNotification('Error creating group', 'error');
        });
}

function renderGroups() {
    const container = document.getElementById('groupsListContainer');
    container.innerHTML = '';
    
    if (appData.groups.length === 0) {
        container.innerHTML = '<p class="text-gray-500">No groups created yet.</p>';
        renderScheduleGroupSelect();
        return;
    }
    
    appData.groups.forEach(group => {
        const groupCard = document.createElement('div');
        groupCard.className = 'group-card';
        const deviceNames = (group.deviceIds || []).map(id => {
            const device = appData.devices.find(d => d.id === id);
            return device ? device.name : `Device ${id}`;
        }).join(', ') || 'No devices';
        
        groupCard.innerHTML = `
            <div class="flex justify-between items-start gap-3">
                <div>
                    <h4>${group.name}</h4>
                    <p>Devices: ${deviceNames}</p>
                </div>
                <div class="device-actions">
                    <button class="edit-btn" title="Edit" onclick="editGroup(${group.id})">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-7.5-1.5L18 2.5M11 7l6 6"></path></svg>
                    </button>
                    <button class="delete-btn" title="Delete" onclick="deleteGroup(${group.id})">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                    </button>
                </div>
            </div>
        `;
        container.appendChild(groupCard);
    });

    renderScheduleGroupSelect();
}

function editGroup(groupId) {
    const group = appData.groups.find(g => g.id === groupId);
    if (!group) {
        showNotification('Group not found', 'error');
        return;
    }

    currentEditingGroupId = groupId;
    const title = document.getElementById('groupModalTitle');
    const saveBtn = document.getElementById('saveGroupBtn');
    if (title) title.textContent = 'Edit Group';
    if (saveBtn) saveBtn.textContent = 'Update Group';

    document.getElementById('groupName').value = group.name || '';
    renderGroupDevicesList(group.deviceIds || []);
    document.getElementById('createGroupModal').classList.remove('hidden');
}

function deleteGroup(groupId) {
    if (!confirm('Are you sure you want to delete this group?')) return;
    GroupsAPI.delete(groupId)
        .then(() => {
            appData.groups = appData.groups.filter(g => g.id !== groupId);
            renderGroups();
            refreshScheduleIfVisible();
            showNotification('Group deleted successfully!', 'success');
        })
        .catch(error => {
            console.error('Error deleting group:', error);
            showNotification('Error deleting group', 'error');
        });
}

// Schedule functionality
function renderSchedule() {
    const scheduleGrid = document.getElementById('scheduleGrid');
    scheduleGrid.innerHTML = '';

    const monthStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const monthEnd = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
    const firstDayOfWeek = monthStart.getDay();
    const totalDays = monthEnd.getDate();

    const rangeLabel = monthStart.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    document.getElementById('scheduleDate').textContent = rangeLabel;

    const timelineTitle = document.getElementById('timelineTitle');
    if (timelineTitle) {
        const selectedLabel = currentDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
        timelineTitle.textContent = `Selected Day: ${selectedLabel}`;
    }

    const groupId = getSelectedScheduleGroupId();
    const groupTracks = getTracksForGroup(groupId);

    const totalCells = Math.ceil((firstDayOfWeek + totalDays) / 7) * 7;
    for (let cellIndex = 0; cellIndex < totalCells; cellIndex++) {
        const dayNumber = cellIndex - firstDayOfWeek + 1;
        if (dayNumber < 1 || dayNumber > totalDays) {
            const emptyCell = document.createElement('div');
            emptyCell.className = 'schedule-cell empty';
            scheduleGrid.appendChild(emptyCell);
            continue;
        }

        const dayDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), dayNumber);
        const scheduledTracksForDay = getTracksScheduledForDate(dayDate, groupTracks);
        const scheduledCounts = getTrackTypeCounts(scheduledTracksForDay);

        const cell = document.createElement('div');
        cell.className = 'schedule-cell';
        if (dayDate.toDateString() === currentDate.toDateString()) {
            cell.classList.add('is-selected');
        }
        cell.setAttribute('data-date', dayDate.toISOString());
        cell.innerHTML = `
            <div class="schedule-day">
                <span>${dayDate.getDate()}</span>
                <small>${dayDate.toLocaleDateString('en-US', { weekday: 'short' })}</small>
            </div>
            <span class="schedule-pill songs">${scheduledCounts.songs} songs</span>
            <span class="schedule-pill ads">${scheduledCounts.advertisements} advertisements</span>
            <span class="schedule-pill jingles">${scheduledCounts.jingles} jingles</span>
        `;
        scheduleGrid.appendChild(cell);
    }

    scheduleGrid.querySelectorAll('.schedule-cell').forEach(cell => {
        cell.addEventListener('click', () => {
            const dateValue = cell.getAttribute('data-date');
            if (!dateValue) return;
            const nextDate = new Date(dateValue);
            if (Number.isNaN(nextDate.getTime())) return;
            currentDate = nextDate;
            renderSchedule();
        });
    });

    const scheduledTracks = getTracksScheduledForDate(currentDate, groupTracks);
    const timelineEntries = generateDayTimeline(currentDate, groupId);
    renderScheduleLists(scheduledTracks, timelineEntries);
    updateLiveTrackStatus();
}

function editDevice(deviceId) {
    const device = appData.devices.find(d => d.id === deviceId);
    if (!device) {
        showNotification('Device not found', 'error');
        return;
    }

    currentEditingDeviceId = deviceId;
    const title = document.getElementById('deviceModalTitle');
    const saveBtn = document.getElementById('saveDeviceBtn');
    if (title) title.textContent = 'Edit Device';
    if (saveBtn) saveBtn.textContent = 'Update Device';

    document.getElementById('deviceName').value = device.name || '';
    document.getElementById('deviceId').value = device.uniqueId || '';
    document.getElementById('addDeviceModal').classList.remove('hidden');
}

function getTracksScheduledForDate(date, tracks = appData.tracks) {
    if (!date) return [];
    const target = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    return tracks.filter(track => {
        if (track.unlimited) return true;
        const startValue = formatDateForInput(track.startDate);
        const endValue = formatDateForInput(track.endDate);
        if (!startValue || !endValue) return false;
        const start = new Date(startValue);
        const end = new Date(endValue);
        if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return false;
        const startDay = new Date(start.getFullYear(), start.getMonth(), start.getDate());
        const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate());
        return target >= startDay && target <= endDay;
    });
}

function getSelectedScheduleGroupId() {
    const select = document.getElementById('scheduleGroupSelect');
    if (!select || !select.value) return null;
    const id = parseInt(select.value, 10);
    return Number.isFinite(id) ? id : null;
}

function getTracksForGroup(groupId) {
    if (!groupId) return appData.tracks;
    const group = appData.groups.find(g => g.id === groupId);
    if (!group || !group.playlistIds || group.playlistIds.length === 0) return [];
    const trackIds = new Set();
    group.playlistIds.forEach(pid => {
        const playlist = appData.playlists.find(p => p.id === pid);
        (playlist?.trackIds || []).forEach(tid => trackIds.add(tid));
    });
    return appData.tracks.filter(t => trackIds.has(t.id));
}

function getTrackTypeCounts(tracks) {
    const counts = { songs: 0, jingles: 0, announcements: 0, advertisements: 0 };
    tracks.forEach(track => {
        const type = String(track.type || '').toLowerCase();
        if (type === 'songs' || type === 'song') counts.songs += 1;
        else if (type === 'jingles' || type === 'jingle') counts.jingles += 1;
        else if (type === 'announcements' || type === 'announcement') counts.announcements += 1;
        else if (type === 'advertisements' || type === 'advertisement') counts.advertisements += 1;
    });
    return counts;
}

function renderScheduleGroupSelect() {
    const select = document.getElementById('scheduleGroupSelect');
    if (!select) return;
    const previous = select.value;
    select.innerHTML = '';

    if (!appData.groups || appData.groups.length === 0) {
        const option = document.createElement('option');
        option.value = '';
        option.textContent = 'No groups';
        select.appendChild(option);
        return;
    }

    appData.groups.forEach(group => {
        const option = document.createElement('option');
        option.value = group.id;
        option.textContent = group.name;
        select.appendChild(option);
    });

    if (previous && Array.from(select.options).some(o => o.value === previous)) {
        select.value = previous;
    } else if (select.options.length > 0) {
        select.selectedIndex = 0;
    }
}

function renderScheduleLists(scheduledTracks, timelineEntries = []) {
    const scheduledList = document.getElementById('scheduledTracksList');
    const scheduledCount = document.getElementById('scheduledTracksCount');
    const timelineList = document.getElementById('timelineTracksList');
    const timelineCount = document.getElementById('timelineTracksCount');
    const songsList = document.getElementById('allSongsList');
    const songsCount = document.getElementById('allSongsCount');

    if (scheduledList) scheduledList.innerHTML = '';
    timelineList.innerHTML = '';
    if (songsList) songsList.innerHTML = '';

    if (scheduledCount) scheduledCount.textContent = `${scheduledTracks.length} tracks`;
    timelineCount.textContent = `${scheduledTracks.length} items`;

    if (scheduledTracks.length === 0) {
        if (scheduledList) {
            scheduledList.innerHTML = '<p class="schedule-empty">No tracks scheduled for this date.</p>';
        }
        timelineList.innerHTML = '<p class="schedule-empty">No timeline items for this date.</p>';
    } else {
        const timelineItems = timelineEntries.length > 0
            ? timelineEntries
            : buildTimelineItems(scheduledTracks);
        timelineItems.forEach(entry => {
            const row = document.createElement('div');
            row.className = 'schedule-timeline-item';
            if (entry.id) {
                row.setAttribute('data-track-id', entry.id);
            }
            row.innerHTML = `
                <div class="schedule-timeline-time">${entry.time}</div>
                <div class="schedule-timeline-info">
                    <div class="schedule-track-name">${entry.name}</div>
                    <div class="schedule-track-meta">
                        <span class="schedule-track-type">${entry.type}</span>
                    </div>
                </div>
                <div class="schedule-timeline-right">
                    <div class="schedule-timeline-duration">${formatDuration(entry.durationSeconds)}</div>
                    <div class="schedule-timeline-playlist">${formatPlaylistType(entry.playlistType)}</div>
                </div>
            `;
            timelineList.appendChild(row);
        });
    }

    if (songsCount) songsCount.textContent = `${appData.tracks.length} tracks`;

    const bindScheduleClick = (container) => {
        if (!container) return;
        if (container.dataset.playBound === '1') return;
        container.dataset.playBound = '1';
        container.addEventListener('click', (event) => {
            const item = event.target.closest('[data-track-id]');
            if (!item) return;
            const trackId = Number(item.getAttribute('data-track-id'));
            if (!Number.isFinite(trackId)) return;
            const track = appData.tracks.find(t => t.id === trackId);
            if (track) {
                playTrack(track);
            }
        });
    };

    bindScheduleClick(scheduledList);
    bindScheduleClick(timelineList);
}

function buildTimelineItems(tracks) {
    // No explicit playback times in data; distribute across the day in order.
    const startMinutes = 0;
    const step = tracks.length > 0 ? Math.max(5, Math.floor(1440 / tracks.length)) : 60;
    return tracks.map((track, index) => {
        const minutes = (startMinutes + index * step) % 1440;
        const hours = String(Math.floor(minutes / 60)).padStart(2, '0');
        const mins = String(minutes % 60).padStart(2, '0');
        return {
            id: track.id,
            time: `${hours}:${mins}`,
            name: track.name,
            type: track.type,
            durationSeconds: getTrackDurationSeconds(track),
            playlistType: track.playlistType || ''
        };
    });
}

function getTrackDurationSeconds(track) {
    if (track && Number.isFinite(track.durationSeconds) && track.durationSeconds > 0) {
        return track.durationSeconds;
    }
    const type = String(track?.type || '').toLowerCase();
    if (type === 'advertisements' || type === 'advertisement') return 30;
    if (type === 'jingles' || type === 'jingle') return 15;
    if (type === 'announcements' || type === 'announcement') return 20;
    return 180;
}

function formatDuration(totalSeconds) {
    const seconds = Number.isFinite(totalSeconds) ? Math.max(0, Math.floor(totalSeconds)) : 0;
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remaining = seconds % 60;
    if (hours > 0) {
        return `${String(hours)}:${String(minutes).padStart(2, '0')}:${String(remaining).padStart(2, '0')}`;
    }
    return `${String(minutes)}:${String(remaining).padStart(2, '0')}`;
}

function formatPlaylistType(rawType) {
    const normalized = normalizePlaylistType(rawType);
    if (normalized === 'once_per_hour') return 'Once per Hour';
    if (normalized === 'once_per_x') return 'Once per X';
    return normalized ? normalized.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : 'General';
}

function isSongTrack(track) {
    const type = String(track?.type || '').toLowerCase();
    return type === 'songs' || type === 'song';
}

function normalizePlaylistType(rawType) {
    const value = String(rawType || '').toLowerCase().replace(/\s+/g, '_');
    if (value.includes('once') && value.includes('hour')) return 'once_per_hour';
    if (value.includes('once') && value.includes('x')) return 'once_per_x';
    return value || 'general';
}

function getOncePerXValue(playlist) {
    const candidates = [
        playlist?.oncePerXValue,
        playlist?.oncePerX,
        playlist?.once_per_x_value,
        playlist?.onceperxvalue
    ];
    for (const value of candidates) {
        if (Number.isFinite(value)) return value;
        const parsed = parseInt(value, 10);
        if (Number.isFinite(parsed)) return parsed;
    }
    return 1;
}

function createPlaylistIterator(playlist) {
    const tracks = Array.isArray(playlist.tracks) ? playlist.tracks : [];
    const order = String(playlist.playbackOrder || 'sequential').toLowerCase();
    let index = 0;
    let pool = tracks.slice();
    const shuffle = (list) => list
        .map(item => ({ item, sort: Math.random() }))
        .sort((a, b) => a.sort - b.sort)
        .map(({ item }) => item);

    return {
        next() {
            if (tracks.length === 0) return null;
            if (order === 'random') {
                if (pool.length === 0) pool = shuffle(tracks);
                return pool.shift();
            }
            if (order === 'repeat') {
                return tracks[0];
            }
            const track = tracks[index % tracks.length];
            index += 1;
            return track;
        }
    };
}

function filterTracksForDate(tracks, date) {
    if (!tracks || tracks.length === 0) return [];
    const target = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    return tracks.filter(track => {
        const startValue = track.startDate ? new Date(track.startDate) : null;
        const endValue = track.endDate ? new Date(track.endDate) : null;
        if (startValue && Number.isNaN(startValue.getTime())) return false;
        if (endValue && Number.isNaN(endValue.getTime())) return false;
        if (!startValue && !endValue) return true;
        if (startValue && !endValue) return target >= new Date(startValue.getFullYear(), startValue.getMonth(), startValue.getDate());
        if (!startValue && endValue) return target <= new Date(endValue.getFullYear(), endValue.getMonth(), endValue.getDate());
        const startDay = new Date(startValue.getFullYear(), startValue.getMonth(), startValue.getDate());
        const endDay = new Date(endValue.getFullYear(), endValue.getMonth(), endValue.getDate());
        return target >= startDay && target <= endDay;
    });
}

function filterScheduledTracksForDate(tracks, date) {
    if (!tracks || tracks.length === 0) return [];
    const target = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    return tracks.filter(track => {
        if (track?.unlimited) return true;
        const startValue = track.startDate ? new Date(track.startDate) : null;
        const endValue = track.endDate ? new Date(track.endDate) : null;
        if (!startValue && !endValue) return true;
        if (startValue && !endValue) return target >= new Date(startValue.getFullYear(), startValue.getMonth(), startValue.getDate());
        if (!startValue && endValue) return target <= new Date(endValue.getFullYear(), endValue.getMonth(), endValue.getDate());
        if (Number.isNaN(startValue.getTime()) || Number.isNaN(endValue.getTime())) return false;
        const startDay = new Date(startValue.getFullYear(), startValue.getMonth(), startValue.getDate());
        const endDay = new Date(endValue.getFullYear(), endValue.getMonth(), endValue.getDate());
        return target >= startDay && target <= endDay;
    });
}

function collectGroupPlaylists(groupId, date) {
    const playlists = [];
    if (!groupId) {
        appData.playlists.forEach(p => playlists.push(p));
    } else {
        const group = appData.groups.find(g => g.id === groupId);
        (group?.playlistIds || []).forEach(pid => {
            const playlist = appData.playlists.find(p => p.id === pid);
            if (playlist) playlists.push(playlist);
        });
    }

    return playlists.map(pl => {
        const tracks = filterScheduledTracksForDate((pl.tracks || []), date);
        return { ...pl, tracks };
    });
}

function generateDayTimeline(date, groupId) {
    const playlists = collectGroupPlaylists(groupId, date);
    const generalPlaylists = playlists.filter(p => normalizePlaylistType(p.type) === 'general');
    const perHourPlaylists = playlists.filter(p => normalizePlaylistType(p.type) === 'once_per_hour');
    const perXPlaylists = playlists.filter(p => normalizePlaylistType(p.type) === 'once_per_x');

    const generalIterators = generalPlaylists.map(p => ({ playlist: p, iterator: createPlaylistIterator(p) }));
    const perHourIterators = perHourPlaylists.map(p => ({ playlist: p, iterator: createPlaylistIterator(p) }));
    const perXIterators = perXPlaylists.map(p => ({ playlist: p, iterator: createPlaylistIterator(p), counter: 0 }));

    let generalIndex = 0;
    const entries = [];

    const nextGeneral = () => {
        if (generalIterators.length === 0) return null;
        let attempts = 0;
        while (attempts < generalIterators.length) {
            const item = generalIterators[generalIndex % generalIterators.length];
            generalIndex += 1;
            attempts += 1;
            const track = item.iterator.next();
            if (track) return { track, playlist: item.playlist };
        }
        return null;
    };

    const maybeInsertPerX = (timeSec) => {
        const pending = [];
        perXIterators.forEach(item => {
            const threshold = Math.max(1, getOncePerXValue(item.playlist));
            if (item.counter >= threshold) {
                const track = item.iterator.next();
                if (track) pending.push({ track, playlist: item.playlist, timeSec });
                item.counter = 0;
            }
        });
        return pending;
    };

    for (let hour = 0; hour < 24; hour++) {
        const hourStart = hour * 3600;
        const hourEnd = hourStart + 3600;
        let cursor = hourStart;

        const hourInserts = [];
        perHourIterators.forEach(item => {
            const parsedMinute = parseInt(item.playlist.minuteOfHour, 10);
            const interval = Number.isFinite(parsedMinute)
                ? Math.max(1, Math.min(59, parsedMinute))
                : 60;
            const startMinute = interval >= 60 ? 0 : interval;
            for (let minute = startMinute; minute < 60; minute += interval) {
                const target = hourStart + minute * 60;
                const track = item.iterator.next();
                if (track) hourInserts.push({ track, playlist: item.playlist, target });
            }
        });
        hourInserts.sort((a, b) => a.target - b.target);

        let insertIndex = 0;

        while (cursor < hourEnd) {
            const nextItem = nextGeneral();
            if (!nextItem) {
                while (insertIndex < hourInserts.length) {
                    const insert = hourInserts[insertIndex];
                    const insertDuration = getTrackDurationSeconds(insert.track);
                    const actualTime = cursor < insert.target ? insert.target : cursor;
                    cursor = actualTime;
                    entries.push({
                        id: insert.track.id,
                        time: `${String(Math.floor(actualTime / 3600)).padStart(2, '0')}:${String(Math.floor((actualTime % 3600) / 60)).padStart(2, '0')}`,
                        name: insert.track.name || 'Track',
                        type: insert.track.type || 'Track',
                        durationSeconds: insertDuration,
                        playlistType: insert.playlist?.type || ''
                    });
                    cursor += insertDuration;
                    insertIndex += 1;
                }
                break;
            }
            const track = nextItem.track;

            const duration = getTrackDurationSeconds(track);
            entries.push({
                id: track.id,
                time: `${String(Math.floor(cursor / 3600)).padStart(2, '0')}:${String(Math.floor((cursor % 3600) / 60)).padStart(2, '0')}`,
                name: track.name || 'Track',
                type: track.type || 'Track',
                durationSeconds: duration,
                playlistType: nextItem.playlist?.type || ''
            });
            if (isSongTrack(track)) {
                perXIterators.forEach(item => { item.counter += 1; });
            }
            cursor += duration;

            const perXEntries = maybeInsertPerX(cursor);
            perXEntries.forEach(entry => {
                const perXDuration = Math.max(1, getTrackDurationSeconds(entry.track));
                entries.push({
                    id: entry.track.id,
                    time: `${String(Math.floor(cursor / 3600)).padStart(2, '0')}:${String(Math.floor((cursor % 3600) / 60)).padStart(2, '0')}`,
                    name: entry.track.name || 'Track',
                    type: entry.track.type || 'Track',
                    durationSeconds: perXDuration,
                    playlistType: entry.playlist?.type || ''
                });
                cursor += perXDuration;
            });

            while (insertIndex < hourInserts.length && cursor >= hourInserts[insertIndex].target) {
                const insert = hourInserts[insertIndex];
                const insertDuration = getTrackDurationSeconds(insert.track);
                // If a song is playing, insert after it finishes; otherwise align to target minute.
                const actualTime = cursor < insert.target ? insert.target : cursor;
                cursor = actualTime;
                entries.push({
                    id: insert.track.id,
                    time: `${String(Math.floor(actualTime / 3600)).padStart(2, '0')}:${String(Math.floor((actualTime % 3600) / 60)).padStart(2, '0')}`,
                    name: insert.track.name || 'Track',
                    type: insert.track.type || 'Track',
                    durationSeconds: insertDuration,
                    playlistType: insert.playlist?.type || ''
                });
                cursor += insertDuration;
                insertIndex += 1;
            }
        }
    }

    return entries.slice(0, 5000);
}

function previousDay() {
    currentDate.setMonth(currentDate.getMonth() - 1);
    renderSchedule();
}

function nextDay() {
    currentDate.setMonth(currentDate.getMonth() + 1);
    renderSchedule();
}

function updateLiveTime() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    document.getElementById('liveTime').textContent = `${hours}:${minutes}:${seconds}`;
    updateLiveTrackStatus();
}

function parseTimeToSeconds(timeStr) {
    if (!timeStr) return 0;
    const parts = String(timeStr).split(':').map(p => parseInt(p, 10));
    if (parts.some(n => Number.isNaN(n))) return 0;
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    if (parts.length === 2) return parts[0] * 3600 + parts[1] * 60;
    return 0;
}

function getCurrentTimelineEntry(timelineEntries, nowDate = new Date()) {
    if (!timelineEntries || timelineEntries.length === 0) return null;
    const nowSeconds = nowDate.getHours() * 3600 + nowDate.getMinutes() * 60 + nowDate.getSeconds();
    const entries = timelineEntries
        .map(entry => ({
            ...entry,
            timeSec: Number.isFinite(entry.timeSec) ? entry.timeSec : parseTimeToSeconds(entry.time)
        }))
        .sort((a, b) => a.timeSec - b.timeSec);

    let current = null;
    for (const entry of entries) {
        if (entry.timeSec <= nowSeconds) {
            current = entry;
        } else {
            break;
        }
    }
    return current || entries[0];
}

function updateLiveTrackStatus() {
    const titleEl = document.getElementById('liveTrackTitle');
    const sourceEl = document.getElementById('liveTrackSource');
    if (!titleEl || !sourceEl) return;

    const groupId = getSelectedScheduleGroupId();
    const timelineEntries = generateDayTimeline(new Date(), groupId);
    if (timelineEntries.length === 0) {
        titleEl.textContent = 'Nothing is currently scheduled to play.';
        sourceEl.textContent = '';
        return;
    }

    const currentEntry = getCurrentTimelineEntry(timelineEntries);
    titleEl.textContent = currentEntry?.name || 'Scheduled Track';
    sourceEl.textContent = `From: ${currentEntry?.type || 'Track Library'}`;
}

let liveAudio = null;

function getMediaBaseUrl() {
    return API_BASE_URL.replace(/\/api\/?$/, '');
}

async function playLiveScheduledTrack() {
    const groupId = getSelectedScheduleGroupId();
    const timelineEntries = generateDayTimeline(new Date(), groupId);
    if (timelineEntries.length === 0) {
        showNotification('No track scheduled for today', 'warning');
        return;
    }

    const currentEntry = getCurrentTimelineEntry(timelineEntries);
    if (!currentEntry) {
        showNotification('No track scheduled for this time', 'warning');
        return;
    }
    const track = appData.tracks.find(t => t.id === currentEntry.id) || currentEntry;
    await playTrack(track);
}

async function playTrack(track) {
    const filePathRaw = await resolveTrackFilePath(track);
    if (!filePathRaw) {
        showNotification('No audio file path available. If this track was uploaded earlier, refresh after backend restart.', 'error');
        return;
    }

    const normalizedPath = filePathRaw.replace(/\\/g, '/');
    const audioUrl = normalizedPath.startsWith('blob:')
        ? normalizedPath
        : `${getMediaBaseUrl()}/${normalizedPath.replace(/^\/+/, '')}`;

    if (!liveAudio) {
        liveAudio = new Audio();
    }
    liveAudio.src = audioUrl;
    liveAudio.play()
        .then(() => {
            showNotification(`Playing: ${track.name}`, 'success');
        })
        .catch(error => {
            console.error('Error playing audio:', error);
            showNotification('Unable to play audio (check backend server)', 'error');
        });
}

async function resolveTrackFilePath(track) {
    const directPath = track.filePath || track.FilePath || track.file_path || '';
    if (directPath) return directPath;
    if (track.localAudioUrl) return track.localAudioUrl;

    if (!track.id) return '';
    try {
        const fresh = await TracksAPI.getById(track.id);
        const filePath = fresh.filePath || fresh.FilePath || fresh.file_path || '';
        if (filePath) {
            const index = appData.tracks.findIndex(t => t.id === track.id);
            if (index >= 0) {
                appData.tracks[index] = { ...appData.tracks[index], filePath };
            }
        }
        return filePath || buildStreamUrl(track.id);
    } catch (error) {
        console.error('Error fetching track file path:', error);
        return buildStreamUrl(track.id);
    }
}

function buildStreamUrl(trackId) {
    if (!trackId) return '';
    return `${API_BASE_URL}/tracks/${trackId}/stream`;
}

// Modal closing on outside click
document.getElementById('addDeviceModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'addDeviceModal') {
        closeAddDeviceModal();
    }
});

document.getElementById('editTrackModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'editTrackModal') {
        closeEditTrackModal();
    }
});

document.getElementById('createGroupModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'createGroupModal') {
        closeCreateGroupModal();
    }
});

// Initial render
renderPlaylists();
renderGroups();

// Notification helper function
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Auto-remove after 3 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 3000);
}

// Track delete function
function deleteTrack(trackId) {
    if (confirm('Are you sure you want to delete this track?')) {
        TracksAPI.delete(trackId)
            .then(() => {
                appData.tracks = appData.tracks.filter(t => t.id !== trackId);
                renderTracks();
                refreshScheduleIfVisible();
                showNotification('Track deleted successfully!', 'success');
            })
            .catch(error => {
                console.error('Error deleting track:', error);
                showNotification('Error deleting track', 'error');
            });
    }
}

// Track edit variables
let currentEditingTrackId = null;

// Track edit function
function editTrack(trackId) {
    const track = appData.tracks.find(t => t.id === trackId);
    if (!track) {
        showNotification('Track not found', 'error');
        return;
    }
    
    currentEditingTrackId = trackId;
    
    // Parse dates - handle both Date objects and string formats
    let startDate = track.startDate;
    let endDate = track.endDate;
    
    if (startDate instanceof Date) {
        startDate = startDate.toISOString().split('T')[0];
    } else if (typeof startDate === 'string') {
        startDate = startDate.split('T')[0];
    }
    
    if (endDate instanceof Date) {
        endDate = endDate.toISOString().split('T')[0];
    } else if (typeof endDate === 'string') {
        endDate = endDate.split('T')[0];
    }
    
    document.getElementById('editTrackName').value = track.name;
    document.getElementById('editTrackType').value = track.type;
    document.getElementById('editTrackStartDate').value = startDate;
    document.getElementById('editTrackEndDate').value = endDate;
    
    document.getElementById('editTrackModal').classList.remove('hidden');
}

function openEditTrackModal() {
    document.getElementById('editTrackModal').classList.remove('hidden');
}

function closeEditTrackModal() {
    document.getElementById('editTrackModal').classList.add('hidden');
    currentEditingTrackId = null;
}

function saveEditTrack() {
    if (!currentEditingTrackId) {
        showNotification('No track selected for editing', 'error');
        return;
    }
    
    const name = document.getElementById('editTrackName').value.trim();
    const type = document.getElementById('editTrackType').value;
    const startDate = document.getElementById('editTrackStartDate').value;
    const endDate = document.getElementById('editTrackEndDate').value;
    
    if (!name || !startDate || !endDate) {
        showNotification('Please fill in all fields', 'error');
        return;
    }
    
    TracksAPI.update(currentEditingTrackId, {
        name: name,
        type: type,
        startDate: new Date(startDate),
        endDate: new Date(endDate)
    })
    .then(() => {
        const trackIndex = appData.tracks.findIndex(t => t.id === currentEditingTrackId);
        if (trackIndex >= 0) {
            appData.tracks[trackIndex] = {
                ...appData.tracks[trackIndex],
                name: name,
                type: type,
                startDate: startDate,
                endDate: endDate
            };
        }
        renderTracks();
        refreshScheduleIfVisible();
        closeEditTrackModal();
        showNotification('Track updated successfully!', 'success');
    })
    .catch(error => {
        console.error('Error updating track:', error);
        showNotification('Error updating track', 'error');
    });
}
