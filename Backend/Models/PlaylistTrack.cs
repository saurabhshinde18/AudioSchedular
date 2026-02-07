namespace AudioSchedulerAPI.Models
{
    public class PlaylistTrack
    {
        public int Id { get; set; }
        public int PlaylistId { get; set; }
        public int TrackId { get; set; }
        public int DisplayOrder { get; set; }
        
        // Navigation properties
        public Playlist? Playlist { get; set; }
        public Track? Track { get; set; }
    }
}
