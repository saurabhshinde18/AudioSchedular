namespace AudioSchedulerAPI.Models
{
    public class Group
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        
        // Foreign keys
        public ICollection<GroupDevice> GroupDevices { get; set; } = new List<GroupDevice>();
        public ICollection<GroupPlaylist> GroupPlaylists { get; set; } = new List<GroupPlaylist>();
    }
}
