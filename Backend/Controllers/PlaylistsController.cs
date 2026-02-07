using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AudioSchedulerAPI.Data;
using AudioSchedulerAPI.DTOs;
using AudioSchedulerAPI.Models;

namespace AudioSchedulerAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PlaylistsController : ControllerBase
    {
        private readonly AudioSchedulerDbContext _context;

        public PlaylistsController(AudioSchedulerDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<PlaylistDto>>> GetPlaylists()
        {
            var playlists = await _context.Playlists
                .Include(p => p.PlaylistTracks)
                .ToListAsync();

            return Ok(playlists.Select(p => new PlaylistDto
            {
                Id = p.Id,
                Name = p.Name,
                Type = p.Type,
                PlaybackOrder = p.PlaybackOrder,
                OncePerXValue = p.OncePerXValue,
                MinuteOfHour = p.MinuteOfHour,
                TrackIds = p.PlaylistTracks.OrderBy(pt => pt.DisplayOrder).Select(pt => pt.TrackId).ToList()
            }).ToList());
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<PlaylistDto>> GetPlaylist(int id)
        {
            var playlist = await _context.Playlists
                .Include(p => p.PlaylistTracks)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (playlist == null)
            {
                return NotFound();
            }

            return Ok(new PlaylistDto
            {
                Id = playlist.Id,
                Name = playlist.Name,
                Type = playlist.Type,
                PlaybackOrder = playlist.PlaybackOrder,
                OncePerXValue = playlist.OncePerXValue,
                MinuteOfHour = playlist.MinuteOfHour,
                TrackIds = playlist.PlaylistTracks.OrderBy(pt => pt.DisplayOrder).Select(pt => pt.TrackId).ToList()
            });
        }

        [HttpPost]
        public async Task<ActionResult<PlaylistDto>> CreatePlaylist(CreatePlaylistDto createPlaylistDto)
        {
            var playlist = new Playlist
            {
                Name = createPlaylistDto.Name,
                Type = createPlaylistDto.Type,
                PlaybackOrder = createPlaylistDto.PlaybackOrder,
                OncePerXValue = createPlaylistDto.OncePerXValue,
                MinuteOfHour = createPlaylistDto.MinuteOfHour
            };

            _context.Playlists.Add(playlist);
            await _context.SaveChangesAsync();

            // Add tracks to playlist
            if (createPlaylistDto.TrackIds != null && createPlaylistDto.TrackIds.Count > 0)
            {
                // Validate that all TrackIds exist
                var existingTrackIds = await _context.Tracks
                    .Where(t => createPlaylistDto.TrackIds.Contains(t.Id))
                    .Select(t => t.Id)
                    .ToListAsync();

                var invalidTrackIds = createPlaylistDto.TrackIds.Except(existingTrackIds).ToList();
                if (invalidTrackIds.Any())
                {
                    // Remove the playlist since tracks are invalid
                    _context.Playlists.Remove(playlist);
                    await _context.SaveChangesAsync();
                    return BadRequest($"The following track IDs do not exist: {string.Join(", ", invalidTrackIds)}");
                }

                for (int i = 0; i < createPlaylistDto.TrackIds.Count; i++)
                {
                    var playlistTrack = new PlaylistTrack
                    {
                        PlaylistId = playlist.Id,
                        TrackId = createPlaylistDto.TrackIds[i],
                        DisplayOrder = i
                    };
                    _context.PlaylistTracks.Add(playlistTrack);
                }
                await _context.SaveChangesAsync();
            }

            return CreatedAtAction(nameof(GetPlaylist), new { id = playlist.Id }, new PlaylistDto
            {
                Id = playlist.Id,
                Name = playlist.Name,
                Type = playlist.Type,
                PlaybackOrder = playlist.PlaybackOrder,
                OncePerXValue = playlist.OncePerXValue,
                MinuteOfHour = playlist.MinuteOfHour,
                TrackIds = createPlaylistDto.TrackIds ?? new()
            });
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdatePlaylist(int id, UpdatePlaylistDto updatePlaylistDto)
        {
            var playlist = await _context.Playlists
                .Include(p => p.PlaylistTracks)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (playlist == null)
            {
                return NotFound();
            }

            // Validate that all TrackIds exist if provided
            if (updatePlaylistDto.TrackIds != null && updatePlaylistDto.TrackIds.Count > 0)
            {
                var existingTrackIds = await _context.Tracks
                    .Where(t => updatePlaylistDto.TrackIds.Contains(t.Id))
                    .Select(t => t.Id)
                    .ToListAsync();

                var invalidTrackIds = updatePlaylistDto.TrackIds.Except(existingTrackIds).ToList();
                if (invalidTrackIds.Any())
                {
                    return BadRequest($"The following track IDs do not exist: {string.Join(", ", invalidTrackIds)}");
                }
            }

            playlist.Name = updatePlaylistDto.Name;
            playlist.Type = updatePlaylistDto.Type;
            playlist.PlaybackOrder = updatePlaylistDto.PlaybackOrder;
            playlist.OncePerXValue = updatePlaylistDto.OncePerXValue;
            playlist.MinuteOfHour = updatePlaylistDto.MinuteOfHour;

            // Update tracks
            _context.PlaylistTracks.RemoveRange(playlist.PlaylistTracks);

            if (updatePlaylistDto.TrackIds != null && updatePlaylistDto.TrackIds.Count > 0)
            {
                for (int i = 0; i < updatePlaylistDto.TrackIds.Count; i++)
                {
                    var playlistTrack = new PlaylistTrack
                    {
                        PlaylistId = id,
                        TrackId = updatePlaylistDto.TrackIds[i],
                        DisplayOrder = i
                    };
                    _context.PlaylistTracks.Add(playlistTrack);
                }
            }

            _context.Playlists.Update(playlist);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeletePlaylist(int id)
        {
            var playlist = await _context.Playlists.FindAsync(id);

            if (playlist == null)
            {
                return NotFound();
            }

            _context.Playlists.Remove(playlist);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpGet("sequence")]
        public async Task<ActionResult<IEnumerable<PlaylistSequenceItemDto>>> GetSequence(
            [FromQuery] int? generalPlaylistId,
            [FromQuery] int? adsPlaylistId,
            [FromQuery] int? interval)
        {
            var generalPlaylist = await ResolvePlaylistByTypeOrId(generalPlaylistId, "general");
            if (generalPlaylist == null)
            {
                return NotFound("General playlist not found.");
            }

            var adsPlaylist = await ResolvePlaylistByTypeOrId(adsPlaylistId, "once_per_x");
            if (adsPlaylist == null)
            {
                return NotFound("Ads playlist not found.");
            }

            var generalTracks = generalPlaylist.PlaylistTracks
                .OrderBy(pt => pt.DisplayOrder)
                .Select(pt => pt.Track)
                .Where(t => t != null)
                .ToList()!;

            var adTracks = adsPlaylist.PlaylistTracks
                .OrderBy(pt => pt.DisplayOrder)
                .Select(pt => pt.Track)
                .Where(t => t != null && string.Equals(t!.Type, "Advertisements", StringComparison.OrdinalIgnoreCase))
                .ToList()!;

            if (generalTracks.Count == 0)
            {
                return Ok(new List<PlaylistSequenceItemDto>());
            }

            if (adTracks.Count == 0)
            {
                return Ok(generalTracks.Select((t, index) => new PlaylistSequenceItemDto
                {
                    TrackId = t!.Id,
                    Name = t.Name,
                    Type = t.Type,
                    SourcePlaylistId = generalPlaylist.Id,
                    SourcePlaylistType = generalPlaylist.Type,
                    Position = index
                }).ToList());
            }

            var every = interval ?? adsPlaylist.OncePerXValue ?? 2;
            if (every <= 0) every = 2;

            var sequence = new List<PlaylistSequenceItemDto>();
            int adIndex = 0;
            int position = 0;

            for (int i = 0; i < generalTracks.Count; i++)
            {
                var track = generalTracks[i]!;
                sequence.Add(new PlaylistSequenceItemDto
                {
                    TrackId = track.Id,
                    Name = track.Name,
                    Type = track.Type,
                    SourcePlaylistId = generalPlaylist.Id,
                    SourcePlaylistType = generalPlaylist.Type,
                    Position = position++
                });

                if ((i + 1) % every == 0)
                {
                    var adTrack = adTracks[adIndex % adTracks.Count]!;
                    sequence.Add(new PlaylistSequenceItemDto
                    {
                        TrackId = adTrack.Id,
                        Name = adTrack.Name,
                        Type = adTrack.Type,
                        SourcePlaylistId = adsPlaylist.Id,
                        SourcePlaylistType = adsPlaylist.Type,
                        Position = position++
                    });
                    adIndex++;
                }
            }

            return Ok(sequence);
        }

        private async Task<Playlist?> ResolvePlaylistByTypeOrId(int? playlistId, string type)
        {
            if (playlistId.HasValue)
            {
                return await _context.Playlists
                    .Include(p => p.PlaylistTracks)
                    .ThenInclude(pt => pt.Track)
                    .FirstOrDefaultAsync(p => p.Id == playlistId.Value);
            }

            return await _context.Playlists
                .Include(p => p.PlaylistTracks)
                .ThenInclude(pt => pt.Track)
                .FirstOrDefaultAsync(p => p.Type.ToLower() == type.ToLower());
        }
    }
}
