namespace AudioSchedulerAPI.DTOs
{
    public class PlaylistSequenceItemDto
    {
        public int TrackId { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Type { get; set; } = string.Empty;
        public int SourcePlaylistId { get; set; }
        public string SourcePlaylistType { get; set; } = string.Empty;
        public int Position { get; set; }
    }
}
