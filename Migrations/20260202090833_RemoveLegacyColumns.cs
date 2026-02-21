using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Pandit.Migrations
{
    /// <inheritdoc />
    public partial class RemoveLegacyColumns : Migration
    {
        /// <inheritdoc />
       protected override void Up(MigrationBuilder migrationBuilder)
{
    migrationBuilder.DropColumn(name: "SubTotal", table: "Orders");
    migrationBuilder.DropColumn(name: "Tax", table: "Orders");
    migrationBuilder.DropColumn(name: "Shipping", table: "Orders");
    migrationBuilder.DropColumn(name: "Discount", table: "Orders");
}
        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {

        }
    }
}
