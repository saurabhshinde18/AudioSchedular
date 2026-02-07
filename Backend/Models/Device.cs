namespace AudioSchedulerAPI.Models
{
    public class Device
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string UniqueId { get; set; } = string.Empty;
        public string Type { get; set; } = "Unknown";
        public bool IsOnline { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        
        // Foreign key
        public ICollection<GroupDevice> GroupDevices { get; set; } = new List<GroupDevice>();
    }
}
