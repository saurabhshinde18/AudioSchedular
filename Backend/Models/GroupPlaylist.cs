namespace AudioSchedulerAPI.Models
{
    public class GroupPlaylist
    {
        public int Id { get; set; }
        public int GroupId { get; set; }
        public int PlaylistId { get; set; }
        
        // Navigation properties
        public Group? Group { get; set; }
        public Playlist? Playlist { get; set; }
    }
}
