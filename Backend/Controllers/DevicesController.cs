using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AudioSchedulerAPI.Data;
using AudioSchedulerAPI.DTOs;
using AudioSchedulerAPI.Models;

namespace AudioSchedulerAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DevicesController : ControllerBase
    {
        private readonly AudioSchedulerDbContext _context;

        public DevicesController(AudioSchedulerDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<DeviceDto>>> GetDevices()
        {
            var devices = await _context.Devices.ToListAsync();
            return Ok(devices.Select(d => new DeviceDto
            {
                Id = d.Id,
                Name = d.Name,
                UniqueId = d.UniqueId,
                Type = d.Type,
                IsOnline = d.IsOnline
            }).ToList());
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<DeviceDto>> GetDevice(int id)
        {
            var device = await _context.Devices.FindAsync(id);

            if (device == null)
            {
                return NotFound();
            }

            return Ok(new DeviceDto
            {
                Id = device.Id,
                Name = device.Name,
                UniqueId = device.UniqueId,
                Type = device.Type,
                IsOnline = device.IsOnline
            });
        }

        [HttpPost]
        public async Task<ActionResult<DeviceDto>> CreateDevice(CreateDeviceDto createDeviceDto)
        {
            var device = new Device
            {
                Name = createDeviceDto.Name,
                UniqueId = createDeviceDto.UniqueId,
                Type = "Unknown"
            };

            _context.Devices.Add(device);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetDevice), new { id = device.Id }, new DeviceDto
            {
                Id = device.Id,
                Name = device.Name,
                UniqueId = device.UniqueId,
                Type = device.Type,
                IsOnline = device.IsOnline
            });
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateDevice(int id, UpdateDeviceDto updateDeviceDto)
        {
            var device = await _context.Devices.FindAsync(id);

            if (device == null)
            {
                return NotFound();
            }

            device.Name = updateDeviceDto.Name;
            device.UniqueId = updateDeviceDto.UniqueId;
            if (updateDeviceDto.IsOnline.HasValue)
            {
                device.IsOnline = updateDeviceDto.IsOnline.Value;
            }

            _context.Devices.Update(device);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteDevice(int id)
        {
            var device = await _context.Devices.FindAsync(id);

            if (device == null)
            {
                return NotFound();
            }

            _context.Devices.Remove(device);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
