-- Database creation script for Audio Scheduler

CREATE DATABASE IF NOT EXISTS AudioSchedulerDB;
USE AudioSchedulerDB;

-- Devices Table
CREATE TABLE Devices (
    Id INT AUTO_INCREMENT PRIMARY KEY,
    Name VARCHAR(255) NOT NULL,
    UniqueId VARCHAR(255) NOT NULL UNIQUE,
    Type VARCHAR(100) DEFAULT 'Unknown',
    IsOnline TINYINT(1) NOT NULL DEFAULT 0,
    CreatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tracks Table
CREATE TABLE Tracks (
    Id INT AUTO_INCREMENT PRIMARY KEY,
    Name VARCHAR(255) NOT NULL,
    Type VARCHAR(100) NOT NULL,
    Size BIGINT NOT NULL,
    DurationSeconds INT NOT NULL DEFAULT 0,
    StartDate DATETIME NULL,
    EndDate DATETIME NULL,
    FilePath VARCHAR(500),
    CreatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Playlists Table
CREATE TABLE Playlists (
    Id INT AUTO_INCREMENT PRIMARY KEY,
    Name VARCHAR(255) NOT NULL,
    Type VARCHAR(100) DEFAULT 'General',
    PlaybackOrder VARCHAR(50) DEFAULT 'Sequential',
    OncePerXValue INT NULL,
    MinuteOfHour INT NULL,
    CreatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Groups Table
CREATE TABLE Groups (
    Id INT AUTO_INCREMENT PRIMARY KEY,
    Name VARCHAR(255) NOT NULL,
    CreatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- PlaylistTracks Junction Table
CREATE TABLE PlaylistTracks (
    Id INT AUTO_INCREMENT PRIMARY KEY,
    PlaylistId INT NOT NULL,
    TrackId INT NOT NULL,
    DisplayOrder INT NOT NULL,
    FOREIGN KEY (PlaylistId) REFERENCES Playlists(Id) ON DELETE CASCADE,
    FOREIGN KEY (TrackId) REFERENCES Tracks(Id) ON DELETE CASCADE,
    UNIQUE KEY unique_playlist_track (PlaylistId, TrackId)
);

-- GroupDevices Junction Table
CREATE TABLE GroupDevices (
    Id INT AUTO_INCREMENT PRIMARY KEY,
    GroupId INT NOT NULL,
    DeviceId INT NOT NULL,
    FOREIGN KEY (GroupId) REFERENCES Groups(Id) ON DELETE CASCADE,
    FOREIGN KEY (DeviceId) REFERENCES Devices(Id) ON DELETE CASCADE,
    UNIQUE KEY unique_group_device (GroupId, DeviceId)
);

-- GroupPlaylists Junction Table
CREATE TABLE GroupPlaylists (
    Id INT AUTO_INCREMENT PRIMARY KEY,
    GroupId INT NOT NULL,
    PlaylistId INT NOT NULL,
    FOREIGN KEY (GroupId) REFERENCES Groups(Id) ON DELETE CASCADE,
    FOREIGN KEY (PlaylistId) REFERENCES Playlists(Id) ON DELETE CASCADE,
    UNIQUE KEY unique_group_playlist (GroupId, PlaylistId)
);

-- Create indexes for better query performance
CREATE INDEX idx_devices_name ON Devices(Name);
CREATE INDEX idx_tracks_type ON Tracks(Type);
CREATE INDEX idx_tracks_dates ON Tracks(StartDate, EndDate);
CREATE INDEX idx_playlists_name ON Playlists(Name);
CREATE INDEX idx_groups_name ON Groups(Name);
CREATE INDEX idx_playlisttracks_playlistid ON PlaylistTracks(PlaylistId);
CREATE INDEX idx_playlisttracks_trackid ON PlaylistTracks(TrackId);
CREATE INDEX idx_groupdevices_groupid ON GroupDevices(GroupId);
CREATE INDEX idx_groupdevices_deviceid ON GroupDevices(DeviceId);
CREATE INDEX idx_groupplaylists_groupid ON GroupPlaylists(GroupId);
CREATE INDEX idx_groupplaylists_playlistid ON GroupPlaylists(PlaylistId);
