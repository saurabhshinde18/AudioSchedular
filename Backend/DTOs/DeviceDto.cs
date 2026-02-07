namespace AudioSchedulerAPI.DTOs
{
    public class DeviceDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string UniqueId { get; set; } = string.Empty;
        public string Type { get; set; } = "Unknown";
        public bool IsOnline { get; set; }
    }

    public class CreateDeviceDto
    {
        public string Name { get; set; } = string.Empty;
        public string UniqueId { get; set; } = string.Empty;
    }

    public class UpdateDeviceDto
    {
        public string Name { get; set; } = string.Empty;
        public string UniqueId { get; set; } = string.Empty;
        public bool? IsOnline { get; set; }
    }
}
