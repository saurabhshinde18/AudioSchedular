using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AudioSchedulerAPI.Data;
using AudioSchedulerAPI.DTOs;
using AudioSchedulerAPI.Models;

namespace AudioSchedulerAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class GroupsController : ControllerBase
    {
        private readonly AudioSchedulerDbContext _context;

        public GroupsController(AudioSchedulerDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<GroupDto>>> GetGroups()
        {
            var groups = await _context.Groups
                .Include(g => g.GroupDevices)
                .Include(g => g.GroupPlaylists)
                .ToListAsync();

            return Ok(groups.Select(g => new GroupDto
            {
                Id = g.Id,
                Name = g.Name,
                DeviceIds = g.GroupDevices.Select(gd => gd.DeviceId).ToList(),
                PlaylistIds = g.GroupPlaylists.Select(gp => gp.PlaylistId).ToList()
            }).ToList());
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<GroupDto>> GetGroup(int id)
        {
            var group = await _context.Groups
                .Include(g => g.GroupDevices)
                .Include(g => g.GroupPlaylists)
                .FirstOrDefaultAsync(g => g.Id == id);

            if (group == null)
            {
                return NotFound();
            }

            return Ok(new GroupDto
            {
                Id = group.Id,
                Name = group.Name,
                DeviceIds = group.GroupDevices.Select(gd => gd.DeviceId).ToList(),
                PlaylistIds = group.GroupPlaylists.Select(gp => gp.PlaylistId).ToList()
            });
        }

        [HttpPost]
        public async Task<ActionResult<GroupDto>> CreateGroup(CreateGroupDto createGroupDto)
        {
            var group = new Group
            {
                Name = createGroupDto.Name
            };

            _context.Groups.Add(group);
            await _context.SaveChangesAsync();

            // Add devices to group with validation
            if (createGroupDto.DeviceIds != null && createGroupDto.DeviceIds.Count > 0)
            {
                var existingDeviceIds = await _context.Devices
                    .Where(d => createGroupDto.DeviceIds.Contains(d.Id))
                    .Select(d => d.Id)
                    .ToListAsync();

                var invalidDeviceIds = createGroupDto.DeviceIds.Except(existingDeviceIds).ToList();
                if (invalidDeviceIds.Any())
                {
                    _context.Groups.Remove(group);
                    await _context.SaveChangesAsync();
                    return BadRequest($"The following device IDs do not exist: {string.Join(", ", invalidDeviceIds)}");
                }

                var alreadyAssigned = await _context.GroupDevices
                    .Where(gd => createGroupDto.DeviceIds.Contains(gd.DeviceId))
                    .Select(gd => gd.DeviceId)
                    .Distinct()
                    .ToListAsync();
                if (alreadyAssigned.Any())
                {
                    _context.Groups.Remove(group);
                    await _context.SaveChangesAsync();
                    return BadRequest($"These devices are already assigned to another group: {string.Join(", ", alreadyAssigned)}");
                }

                foreach (var deviceId in createGroupDto.DeviceIds)
                {
                    var groupDevice = new GroupDevice
                    {
                        GroupId = group.Id,
                        DeviceId = deviceId
                    };
                    _context.GroupDevices.Add(groupDevice);
                }
                await _context.SaveChangesAsync();
            }

            return CreatedAtAction(nameof(GetGroup), new { id = group.Id }, new GroupDto
            {
                Id = group.Id,
                Name = group.Name,
                DeviceIds = createGroupDto.DeviceIds ?? new(),
                PlaylistIds = new()
            });
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateGroup(int id, UpdateGroupDto updateGroupDto)
        {
            var group = await _context.Groups
                .Include(g => g.GroupDevices)
                .FirstOrDefaultAsync(g => g.Id == id);

            if (group == null)
            {
                return NotFound();
            }

            // Validate that all DeviceIds exist if provided
            if (updateGroupDto.DeviceIds != null && updateGroupDto.DeviceIds.Count > 0)
            {
                var existingDeviceIds = await _context.Devices
                    .Where(d => updateGroupDto.DeviceIds.Contains(d.Id))
                    .Select(d => d.Id)
                    .ToListAsync();

                var invalidDeviceIds = updateGroupDto.DeviceIds.Except(existingDeviceIds).ToList();
                if (invalidDeviceIds.Any())
                {
                    return BadRequest($"The following device IDs do not exist: {string.Join(", ", invalidDeviceIds)}");
                }

                var alreadyAssigned = await _context.GroupDevices
                    .Where(gd => updateGroupDto.DeviceIds.Contains(gd.DeviceId) && gd.GroupId != id)
                    .Select(gd => gd.DeviceId)
                    .Distinct()
                    .ToListAsync();
                if (alreadyAssigned.Any())
                {
                    return BadRequest($"These devices are already assigned to another group: {string.Join(", ", alreadyAssigned)}");
                }
            }

            group.Name = updateGroupDto.Name;

            // Update devices
            _context.GroupDevices.RemoveRange(group.GroupDevices);

            if (updateGroupDto.DeviceIds != null && updateGroupDto.DeviceIds.Count > 0)
            {
                foreach (var deviceId in updateGroupDto.DeviceIds)
                {
                    var groupDevice = new GroupDevice
                    {
                        GroupId = id,
                        DeviceId = deviceId
                    };
                    _context.GroupDevices.Add(groupDevice);
                }
            }

            _context.Groups.Update(group);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteGroup(int id)
        {
            var group = await _context.Groups.FindAsync(id);

            if (group == null)
            {
                return NotFound();
            }

            _context.Groups.Remove(group);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpPost("{groupId}/playlists/{playlistId}")]
        public async Task<IActionResult> AssignPlaylistToGroup(int groupId, int playlistId)
        {
            var group = await _context.Groups.FindAsync(groupId);
            if (group == null)
            {
                return NotFound($"Group with id {groupId} not found");
            }

            var playlist = await _context.Playlists.FindAsync(playlistId);
            if (playlist == null)
            {
                return NotFound($"Playlist with id {playlistId} not found");
            }

            var existing = await _context.GroupPlaylists
                .FirstOrDefaultAsync(gp => gp.GroupId == groupId && gp.PlaylistId == playlistId);

            if (existing != null)
            {
                return BadRequest("Playlist is already assigned to this group");
            }

            var groupPlaylist = new GroupPlaylist
            {
                GroupId = groupId,
                PlaylistId = playlistId
            };

            _context.GroupPlaylists.Add(groupPlaylist);
            await _context.SaveChangesAsync();

            return Ok();
        }

        [HttpDelete("{groupId}/playlists/{playlistId}")]
        public async Task<IActionResult> RemovePlaylistFromGroup(int groupId, int playlistId)
        {
            var groupPlaylist = await _context.GroupPlaylists
                .FirstOrDefaultAsync(gp => gp.GroupId == groupId && gp.PlaylistId == playlistId);

            if (groupPlaylist == null)
            {
                return NotFound();
            }

            _context.GroupPlaylists.Remove(groupPlaylist);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
