namespace AudioSchedulerAPI.Models
{
    public class Playlist
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Type { get; set; } = "General"; // General, Morning, Afternoon, Evening
        public string PlaybackOrder { get; set; } = "Sequential"; // Sequential, Random, Repeat
        public int? OncePerXValue { get; set; } // For once_per_x playlists (e.g., play ad after X songs)
        public int? MinuteOfHour { get; set; } // For once_per_hour playlists
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        
        // Foreign keys
        public ICollection<PlaylistTrack> PlaylistTracks { get; set; } = new List<PlaylistTrack>();
        public ICollection<GroupPlaylist> GroupPlaylists { get; set; } = new List<GroupPlaylist>();
    }
}
