using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.StaticFiles;
using AudioSchedulerAPI.Data;
using AudioSchedulerAPI.DTOs;
using AudioSchedulerAPI.Models;

namespace AudioSchedulerAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TracksController : ControllerBase
    {
        private readonly AudioSchedulerDbContext _context;
        private readonly IWebHostEnvironment _hostEnvironment;

        public TracksController(AudioSchedulerDbContext context, IWebHostEnvironment hostEnvironment)
        {
            _context = context;
            _hostEnvironment = hostEnvironment;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<TrackDto>>> GetTracks([FromQuery] string? type)
        {
            var query = _context.Tracks.AsQueryable();

            if (!string.IsNullOrEmpty(type))
            {
                query = query.Where(t => t.Type == type);
            }

            var tracks = await query.ToListAsync();
            return Ok(tracks.Select(t => new TrackDto
            {
                Id = t.Id,
                Name = t.Name,
                Type = t.Type,
                Size = FormatBytes(t.Size),
                DurationSeconds = t.DurationSeconds,
                StartDate = t.StartDate,
                EndDate = t.EndDate,
                FilePath = t.FilePath
            }).ToList());
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<TrackDto>> GetTrack(int id)
        {
            var track = await _context.Tracks.FindAsync(id);

            if (track == null)
            {
                return NotFound();
            }

            return Ok(new TrackDto
            {
                Id = track.Id,
                Name = track.Name,
                Type = track.Type,
                Size = FormatBytes(track.Size),
                DurationSeconds = track.DurationSeconds,
                StartDate = track.StartDate,
                EndDate = track.EndDate,
                FilePath = track.FilePath
            });
        }

        [HttpPost]
        public async Task<ActionResult<TrackDto>> CreateTrack([FromForm] CreateTrackDto createTrackDto)
        {
            var track = new Track
            {
                Name = createTrackDto.Name,
                Type = createTrackDto.Type,
                Size = createTrackDto.SizeInBytes,
                DurationSeconds = createTrackDto.DurationSeconds,
                StartDate = createTrackDto.StartDate,
                EndDate = createTrackDto.EndDate,
                FilePath = "uploads/audio/" + createTrackDto.Name
            };

            // Handle file upload if provided
            if (createTrackDto.AudioFile != null)
            {
                var webRootPath = _hostEnvironment.WebRootPath ?? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot");
                var uploadsFolder = Path.Combine(webRootPath, "uploads", "audio");
                if (!Directory.Exists(uploadsFolder))
                {
                    Directory.CreateDirectory(uploadsFolder);
                }

                var fileName = Guid.NewGuid().ToString() + Path.GetExtension(createTrackDto.AudioFile.FileName);
                var filePath = Path.Combine(uploadsFolder, fileName);

                using (var fileStream = new FileStream(filePath, FileMode.Create))
                {
                    await createTrackDto.AudioFile.CopyToAsync(fileStream);
                }

                track.FilePath = Path.Combine("uploads", "audio", fileName);
                track.Size = createTrackDto.AudioFile.Length;
            }

            _context.Tracks.Add(track);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetTrack), new { id = track.Id }, new TrackDto
            {
                Id = track.Id,
                Name = track.Name,
                Type = track.Type,
                Size = FormatBytes(track.Size),
                DurationSeconds = track.DurationSeconds,
                StartDate = track.StartDate,
                EndDate = track.EndDate,
                FilePath = track.FilePath
            });
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateTrack(int id, UpdateTrackDto updateTrackDto)
        {
            var track = await _context.Tracks.FindAsync(id);

            if (track == null)
            {
                return NotFound();
            }

            track.Name = updateTrackDto.Name;
            track.Type = updateTrackDto.Type;
            track.DurationSeconds = updateTrackDto.DurationSeconds;
            track.StartDate = updateTrackDto.StartDate;
            track.EndDate = updateTrackDto.EndDate;

            _context.Tracks.Update(track);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteTrack(int id)
        {
            var track = await _context.Tracks.FindAsync(id);

            if (track == null)
            {
                return NotFound();
            }

            // Delete file if exists
            if (!string.IsNullOrEmpty(track.FilePath))
            {
                var webRootPath = _hostEnvironment.WebRootPath ?? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot");
                var filePath = Path.Combine(webRootPath, track.FilePath);
                if (System.IO.File.Exists(filePath))
                {
                    System.IO.File.Delete(filePath);
                }
            }

            _context.Tracks.Remove(track);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpGet("{id}/stream")]
        public async Task<IActionResult> StreamTrack(int id)
        {
            var track = await _context.Tracks.FindAsync(id);
            if (track == null)
            {
                return NotFound();
            }

            if (string.IsNullOrWhiteSpace(track.FilePath))
            {
                return NotFound("No audio file path available for this track.");
            }

            var webRootPath = _hostEnvironment.WebRootPath ?? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot");
            var filePath = Path.Combine(webRootPath, track.FilePath);
            if (!System.IO.File.Exists(filePath))
            {
                return NotFound("Audio file not found on server.");
            }

            var provider = new FileExtensionContentTypeProvider();
            if (!provider.TryGetContentType(filePath, out var contentType))
            {
                contentType = "application/octet-stream";
            }

            var stream = new FileStream(filePath, FileMode.Open, FileAccess.Read, FileShare.Read);
            return File(stream, contentType, enableRangeProcessing: true);
        }

        private string FormatBytes(long bytes)
        {
            string[] sizes = { "B", "KB", "MB", "GB", "TB" };
            double len = bytes;
            int order = 0;
            while (len >= 1024 && order < sizes.Length - 1)
            {
                order++;
                len = len / 1024;
            }

            return $"{len:0.##} {sizes[order]}";
        }
    }
}
