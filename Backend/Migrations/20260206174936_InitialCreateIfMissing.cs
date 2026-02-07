using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace AudioSchedulerAPI.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreateIfMissing : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "OncePerXValue",
                table: "Playlists",
                type: "int",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "OncePerXValue",
                table: "Playlists");
        }
    }
}
