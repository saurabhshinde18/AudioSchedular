namespace AudioSchedulerAPI.DTOs
{
    public class GroupDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public List<int> DeviceIds { get; set; } = new();
        public List<int> PlaylistIds { get; set; } = new();
    }

    public class CreateGroupDto
    {
        public string Name { get; set; } = string.Empty;
        public List<int>? DeviceIds { get; set; } = new();
    }

    public class UpdateGroupDto
    {
        public string Name { get; set; } = string.Empty;
        public List<int>? DeviceIds { get; set; } = new();
    }
}
