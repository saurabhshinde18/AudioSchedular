namespace AudioSchedulerAPI.DTOs
{
    public class PlaylistDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Type { get; set; } = "General";
        public string PlaybackOrder { get; set; } = "Sequential";
        public int? OncePerXValue { get; set; }
        public int? MinuteOfHour { get; set; }
        public List<int> TrackIds { get; set; } = new();
    }

    public class CreatePlaylistDto
    {
        public string Name { get; set; } = string.Empty;
        public string Type { get; set; } = "General";
        public string PlaybackOrder { get; set; } = "Sequential";
        public int? OncePerXValue { get; set; }
        public int? MinuteOfHour { get; set; }
        public List<int>? TrackIds { get; set; } = new();
    }

    public class UpdatePlaylistDto
    {
        public string Name { get; set; } = string.Empty;
        public string Type { get; set; } = "General";
        public string PlaybackOrder { get; set; } = "Sequential";
        public int? OncePerXValue { get; set; }
        public int? MinuteOfHour { get; set; }
        public List<int>? TrackIds { get; set; } = new();
    }
}
