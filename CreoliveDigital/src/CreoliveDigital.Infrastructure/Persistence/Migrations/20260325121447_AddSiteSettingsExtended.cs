using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CreoliveDigital.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddSiteSettingsExtended : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "ClientsCount",
                table: "SiteSettings",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "HeroBgImageUrl",
                table: "SiteSettings",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "HeroBgStyle",
                table: "SiteSettings",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "HeroHeadline",
                table: "SiteSettings",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "HeroSubheadline",
                table: "SiteSettings",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "LogoDarkUrl",
                table: "SiteSettings",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "LogoLightUrl",
                table: "SiteSettings",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<int>(
                name: "ProjectsCount",
                table: "SiteSettings",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<int>(
                name: "SatisfactionRate",
                table: "SiteSettings",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<int>(
                name: "YearsExperience",
                table: "SiteSettings",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.UpdateData(
                table: "SiteSettings",
                keyColumn: "Id",
                keyValue: 1,
                columns: new[] { "ClientsCount", "HeroBgImageUrl", "HeroBgStyle", "HeroHeadline", "HeroSubheadline", "LogoDarkUrl", "LogoLightUrl", "ProjectsCount", "SatisfactionRate", "YearsExperience" },
                values: new object[] { 0, "", "gradient", "", "", "", "", 0, 100, 0 });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ClientsCount",
                table: "SiteSettings");

            migrationBuilder.DropColumn(
                name: "HeroBgImageUrl",
                table: "SiteSettings");

            migrationBuilder.DropColumn(
                name: "HeroBgStyle",
                table: "SiteSettings");

            migrationBuilder.DropColumn(
                name: "HeroHeadline",
                table: "SiteSettings");

            migrationBuilder.DropColumn(
                name: "HeroSubheadline",
                table: "SiteSettings");

            migrationBuilder.DropColumn(
                name: "LogoDarkUrl",
                table: "SiteSettings");

            migrationBuilder.DropColumn(
                name: "LogoLightUrl",
                table: "SiteSettings");

            migrationBuilder.DropColumn(
                name: "ProjectsCount",
                table: "SiteSettings");

            migrationBuilder.DropColumn(
                name: "SatisfactionRate",
                table: "SiteSettings");

            migrationBuilder.DropColumn(
                name: "YearsExperience",
                table: "SiteSettings");
        }
    }
}
