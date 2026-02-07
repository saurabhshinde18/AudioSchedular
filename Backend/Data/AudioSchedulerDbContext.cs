using Microsoft.EntityFrameworkCore;
using AudioSchedulerAPI.Models;

namespace AudioSchedulerAPI.Data
{
    public class AudioSchedulerDbContext : DbContext
    {
        public AudioSchedulerDbContext(DbContextOptions<AudioSchedulerDbContext> options) : base(options)
        {
        }

        public DbSet<Device> Devices { get; set; } = null!;
        public DbSet<Track> Tracks { get; set; } = null!;
        public DbSet<Playlist> Playlists { get; set; } = null!;
        public DbSet<Group> Groups { get; set; } = null!;
        public DbSet<PlaylistTrack> PlaylistTracks { get; set; } = null!;
        public DbSet<GroupDevice> GroupDevices { get; set; } = null!;
        public DbSet<GroupPlaylist> GroupPlaylists { get; set; } = null!;

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Device Configuration
            modelBuilder.Entity<Device>()
                .HasKey(d => d.Id);
            modelBuilder.Entity<Device>()
                .HasMany(d => d.GroupDevices)
                .WithOne(gd => gd.Device)
                .HasForeignKey(gd => gd.DeviceId)
                .OnDelete(DeleteBehavior.Cascade);

            // Track Configuration
            modelBuilder.Entity<Track>()
                .HasKey(t => t.Id);
            modelBuilder.Entity<Track>()
                .HasMany(t => t.PlaylistTracks)
                .WithOne(pt => pt.Track)
                .HasForeignKey(pt => pt.TrackId)
                .OnDelete(DeleteBehavior.Cascade);

            // Playlist Configuration
            modelBuilder.Entity<Playlist>()
                .HasKey(p => p.Id);
            modelBuilder.Entity<Playlist>()
                .HasMany(p => p.PlaylistTracks)
                .WithOne(pt => pt.Playlist)
                .HasForeignKey(pt => pt.PlaylistId)
                .OnDelete(DeleteBehavior.Cascade);
            modelBuilder.Entity<Playlist>()
                .HasMany(p => p.GroupPlaylists)
                .WithOne(gp => gp.Playlist)
                .HasForeignKey(gp => gp.PlaylistId)
                .OnDelete(DeleteBehavior.Cascade);

            // Group Configuration
            modelBuilder.Entity<Group>()
                .HasKey(g => g.Id);
            modelBuilder.Entity<Group>()
                .HasMany(g => g.GroupDevices)
                .WithOne(gd => gd.Group)
                .HasForeignKey(gd => gd.GroupId)
                .OnDelete(DeleteBehavior.Cascade);
            modelBuilder.Entity<Group>()
                .HasMany(g => g.GroupPlaylists)
                .WithOne(gp => gp.Group)
                .HasForeignKey(gp => gp.GroupId)
                .OnDelete(DeleteBehavior.Cascade);

            // PlaylistTrack Configuration
            modelBuilder.Entity<PlaylistTrack>()
                .HasKey(pt => pt.Id);
            modelBuilder.Entity<PlaylistTrack>()
                .HasIndex(pt => new { pt.PlaylistId, pt.TrackId })
                .IsUnique();

            // GroupDevice Configuration
            modelBuilder.Entity<GroupDevice>()
                .HasKey(gd => gd.Id);
            modelBuilder.Entity<GroupDevice>()
                .HasIndex(gd => new { gd.GroupId, gd.DeviceId })
                .IsUnique();
            modelBuilder.Entity<GroupDevice>()
                .HasIndex(gd => gd.DeviceId)
                .IsUnique();

            // GroupPlaylist Configuration
            modelBuilder.Entity<GroupPlaylist>()
                .HasKey(gp => gp.Id);
            modelBuilder.Entity<GroupPlaylist>()
                .HasIndex(gp => new { gp.GroupId, gp.PlaylistId })
                .IsUnique();
        }
    }
}
