// API Service for Audio Scheduler Frontend
// This file handles all API calls to the backend

const API_BASE_URL = 'http://localhost:5000/api';

// Devices API
const DevicesAPI = {
    async getAll() {
        try {
            const response = await fetch(`${API_BASE_URL}/devices`);
            if (!response.ok) throw new Error('Failed to fetch devices');
            return await response.json();
        } catch (error) {
            console.error('Error fetching devices:', error);
            throw error;
        }
    },

    async getById(id) {
        try {
            const response = await fetch(`${API_BASE_URL}/devices/${id}`);
            if (!response.ok) throw new Error('Failed to fetch device');
            return await response.json();
        } catch (error) {
            console.error('Error fetching device:', error);
            throw error;
        }
    },

    async create(deviceData) {
        try {
            const response = await fetch(`${API_BASE_URL}/devices`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name: deviceData.name,
                    uniqueId: deviceData.uniqueId
                })
            });
            if (!response.ok) throw new Error('Failed to create device');
            return await response.json();
        } catch (error) {
            console.error('Error creating device:', error);
            throw error;
        }
    },

    async update(id, deviceData) {
        try {
            const response = await fetch(`${API_BASE_URL}/devices/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name: deviceData.name,
                    uniqueId: deviceData.uniqueId
                })
            });
            if (!response.ok) throw new Error('Failed to update device');
            return response.ok;
        } catch (error) {
            console.error('Error updating device:', error);
            throw error;
        }
    },

    async delete(id) {
        try {
            const response = await fetch(`${API_BASE_URL}/devices/${id}`, {
                method: 'DELETE'
            });
            if (!response.ok) throw new Error('Failed to delete device');
            return response.ok;
        } catch (error) {
            console.error('Error deleting device:', error);
            throw error;
        }
    }
};

// Tracks API
const TracksAPI = {
    async getAll(type = null) {
        try {
            let url = `${API_BASE_URL}/tracks`;
            if (type) {
                url += `?type=${encodeURIComponent(type)}`;
            }
            const response = await fetch(url);
            if (!response.ok) throw new Error('Failed to fetch tracks');
            return await response.json();
        } catch (error) {
            console.error('Error fetching tracks:', error);
            throw error;
        }
    },

    async getById(id) {
        try {
            const response = await fetch(`${API_BASE_URL}/tracks/${id}`);
            if (!response.ok) throw new Error('Failed to fetch track');
            return await response.json();
        } catch (error) {
            console.error('Error fetching track:', error);
            throw error;
        }
    },

    async create(trackData) {
        try {
            const formData = new FormData();
            formData.append('name', trackData.name);
            formData.append('type', trackData.type);
            formData.append('sizeInBytes', trackData.sizeInBytes || 0);
            if (trackData.startDate) {
                formData.append('startDate', trackData.startDate);
            }
            if (trackData.endDate) {
                formData.append('endDate', trackData.endDate);
            }
            if (trackData.audioFile) {
                formData.append('audioFile', trackData.audioFile);
            }

            const response = await fetch(`${API_BASE_URL}/tracks`, {
                method: 'POST',
                body: formData
            });
            if (!response.ok) throw new Error('Failed to create track');
            return await response.json();
        } catch (error) {
            console.error('Error creating track:', error);
            throw error;
        }
    },

    async update(id, trackData) {
        try {
            const response = await fetch(`${API_BASE_URL}/tracks/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name: trackData.name,
                    type: trackData.type,
                    startDate: trackData.startDate,
                    endDate: trackData.endDate
                })
            });
            if (!response.ok) throw new Error('Failed to update track');
            return response.ok;
        } catch (error) {
            console.error('Error updating track:', error);
            throw error;
        }
    },

    async delete(id) {
        try {
            const response = await fetch(`${API_BASE_URL}/tracks/${id}`, {
                method: 'DELETE'
            });
            if (!response.ok) throw new Error('Failed to delete track');
            return response.ok;
        } catch (error) {
            console.error('Error deleting track:', error);
            throw error;
        }
    }
};

// Playlists API
const PlaylistsAPI = {
    async getAll() {
        try {
            const response = await fetch(`${API_BASE_URL}/playlists`);
            if (!response.ok) throw new Error('Failed to fetch playlists');
            return await response.json();
        } catch (error) {
            console.error('Error fetching playlists:', error);
            throw error;
        }
    },

    async getById(id) {
        try {
            const response = await fetch(`${API_BASE_URL}/playlists/${id}`);
            if (!response.ok) throw new Error('Failed to fetch playlist');
            return await response.json();
        } catch (error) {
            console.error('Error fetching playlist:', error);
            throw error;
        }
    },

    async create(playlistData) {
        try {
            const response = await fetch(`${API_BASE_URL}/playlists`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name: playlistData.name,
                    type: playlistData.type,
                    playbackOrder: playlistData.playbackOrder,
                    oncePerXValue: playlistData.oncePerXValue,
                    minuteOfHour: playlistData.minuteOfHour,
                    trackIds: playlistData.trackIds || []
                })
            });
            if (!response.ok) throw new Error('Failed to create playlist');
            return await response.json();
        } catch (error) {
            console.error('Error creating playlist:', error);
            throw error;
        }
    },

    async update(id, playlistData) {
        try {
            const response = await fetch(`${API_BASE_URL}/playlists/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name: playlistData.name,
                    type: playlistData.type,
                    playbackOrder: playlistData.playbackOrder,
                    oncePerXValue: playlistData.oncePerXValue,
                    minuteOfHour: playlistData.minuteOfHour,
                    trackIds: playlistData.trackIds || []
                })
            });
            if (!response.ok) throw new Error('Failed to update playlist');
            return response.ok;
        } catch (error) {
            console.error('Error updating playlist:', error);
            throw error;
        }
    },

    async delete(id) {
        try {
            const response = await fetch(`${API_BASE_URL}/playlists/${id}`, {
                method: 'DELETE'
            });
            if (!response.ok) throw new Error('Failed to delete playlist');
            return response.ok;
        } catch (error) {
            console.error('Error deleting playlist:', error);
            throw error;
        }
    }
};

// Groups API
const GroupsAPI = {
    async getAll() {
        try {
            const response = await fetch(`${API_BASE_URL}/groups`);
            if (!response.ok) throw new Error('Failed to fetch groups');
            return await response.json();
        } catch (error) {
            console.error('Error fetching groups:', error);
            throw error;
        }
    },

    async getById(id) {
        try {
            const response = await fetch(`${API_BASE_URL}/groups/${id}`);
            if (!response.ok) throw new Error('Failed to fetch group');
            return await response.json();
        } catch (error) {
            console.error('Error fetching group:', error);
            throw error;
        }
    },

    async create(groupData) {
        try {
            const response = await fetch(`${API_BASE_URL}/groups`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name: groupData.name,
                    deviceIds: groupData.deviceIds || []
                })
            });
            if (!response.ok) throw new Error('Failed to create group');
            return await response.json();
        } catch (error) {
            console.error('Error creating group:', error);
            throw error;
        }
    },

    async update(id, groupData) {
        try {
            const response = await fetch(`${API_BASE_URL}/groups/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name: groupData.name,
                    deviceIds: groupData.deviceIds || []
                })
            });
            if (!response.ok) throw new Error('Failed to update group');
            return response.ok;
        } catch (error) {
            console.error('Error updating group:', error);
            throw error;
        }
    },

    async delete(id) {
        try {
            const response = await fetch(`${API_BASE_URL}/groups/${id}`, {
                method: 'DELETE'
            });
            if (!response.ok) throw new Error('Failed to delete group');
            return response.ok;
        } catch (error) {
            console.error('Error deleting group:', error);
            throw error;
        }
    },

    async assignPlaylist(groupId, playlistId) {
        try {
            const response = await fetch(`${API_BASE_URL}/groups/${groupId}/playlists/${playlistId}`, {
                method: 'POST'
            });
            if (!response.ok) throw new Error('Failed to assign playlist');
            return response.ok;
        } catch (error) {
            console.error('Error assigning playlist:', error);
            throw error;
        }
    },

    async removePlaylist(groupId, playlistId) {
        try {
            const response = await fetch(`${API_BASE_URL}/groups/${groupId}/playlists/${playlistId}`, {
                method: 'DELETE'
            });
            if (!response.ok) throw new Error('Failed to remove playlist');
            return response.ok;
        } catch (error) {
            console.error('Error removing playlist:', error);
            throw error;
        }
    }
};
