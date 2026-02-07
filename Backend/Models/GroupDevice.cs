namespace AudioSchedulerAPI.Models
{
    public class GroupDevice
    {
        public int Id { get; set; }
        public int GroupId { get; set; }
        public int DeviceId { get; set; }
        
        // Navigation properties
        public Group? Group { get; set; }
        public Device? Device { get; set; }
    }
}
