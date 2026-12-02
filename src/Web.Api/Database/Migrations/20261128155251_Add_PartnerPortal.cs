using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable IDE0161
#pragma warning disable CA1861

namespace HouseOfOrality.Database.Migrations
{
    /// <inheritdoc />
    public partial class Add_PartnerPortal : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "partner_id",
                schema: "public",
                table: "users",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "contact_name",
                schema: "public",
                table: "partners",
                type: "character varying(256)",
                maxLength: 256,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "contact_role",
                schema: "public",
                table: "partners",
                type: "character varying(128)",
                maxLength: 128,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "kind",
                schema: "public",
                table: "partners",
                type: "character varying(64)",
                maxLength: 64,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "phone",
                schema: "public",
                table: "partners",
                type: "character varying(64)",
                maxLength: 64,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "tax_id",
                schema: "public",
                table: "partners",
                type: "character varying(64)",
                maxLength: 64,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "trade_name",
                schema: "public",
                table: "partners",
                type: "character varying(256)",
                maxLength: 256,
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "annual_seat_quota",
                schema: "public",
                table: "contracts",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "conditions",
                schema: "public",
                table: "contracts",
                type: "character varying(4000)",
                maxLength: 4000,
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "credit_limit",
                schema: "public",
                table: "contracts",
                type: "numeric(18,2)",
                precision: 18,
                scale: 2,
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "discount_percent",
                schema: "public",
                table: "contracts",
                type: "numeric(5,2)",
                precision: 5,
                scale: 2,
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<int>(
                name: "payment_terms",
                schema: "public",
                table: "contracts",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<int>(
                name: "billing_status",
                schema: "public",
                table: "bookings",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<decimal>(
                name: "discount_percent",
                schema: "public",
                table: "bookings",
                type: "numeric(5,2)",
                precision: 5,
                scale: 2,
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<decimal>(
                name: "gross_amount",
                schema: "public",
                table: "bookings",
                type: "numeric(18,2)",
                precision: 18,
                scale: 2,
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.AddColumn<string>(
                name: "reference",
                schema: "public",
                table: "bookings",
                type: "character varying(32)",
                maxLength: 32,
                nullable: true);

            migrationBuilder.CreateTable(
                name: "partner_invoices",
                schema: "public",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    partner_id = table.Column<Guid>(type: "uuid", nullable: false),
                    number = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    period = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    amount_excl_tax = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                    vat_rate = table.Column<decimal>(type: "numeric(5,2)", precision: 5, scale: 2, nullable: false),
                    amount_incl_tax = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                    issued_on = table.Column<DateOnly>(type: "date", nullable: false),
                    due_on = table.Column<DateOnly>(type: "date", nullable: false),
                    status = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_partner_invoices", x => x.id);
                    table.ForeignKey(
                        name: "fk_partner_invoices_partners_partner_id",
                        column: x => x.partner_id,
                        principalSchema: "public",
                        principalTable: "partners",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "ix_users_partner_id",
                schema: "public",
                table: "users",
                column: "partner_id");

            migrationBuilder.CreateIndex(
                name: "ix_bookings_reference",
                schema: "public",
                table: "bookings",
                column: "reference",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_partner_invoices_number",
                schema: "public",
                table: "partner_invoices",
                column: "number",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_partner_invoices_partner_id",
                schema: "public",
                table: "partner_invoices",
                column: "partner_id");

            migrationBuilder.AddForeignKey(
                name: "fk_users_partners_partner_id",
                schema: "public",
                table: "users",
                column: "partner_id",
                principalSchema: "public",
                principalTable: "partners",
                principalColumn: "id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "fk_users_partners_partner_id",
                schema: "public",
                table: "users");

            migrationBuilder.DropTable(
                name: "partner_invoices",
                schema: "public");

            migrationBuilder.DropIndex(
                name: "ix_users_partner_id",
                schema: "public",
                table: "users");

            migrationBuilder.DropIndex(
                name: "ix_bookings_reference",
                schema: "public",
                table: "bookings");

            migrationBuilder.DropColumn(
                name: "partner_id",
                schema: "public",
                table: "users");

            migrationBuilder.DropColumn(
                name: "contact_name",
                schema: "public",
                table: "partners");

            migrationBuilder.DropColumn(
                name: "contact_role",
                schema: "public",
                table: "partners");

            migrationBuilder.DropColumn(
                name: "kind",
                schema: "public",
                table: "partners");

            migrationBuilder.DropColumn(
                name: "phone",
                schema: "public",
                table: "partners");

            migrationBuilder.DropColumn(
                name: "tax_id",
                schema: "public",
                table: "partners");

            migrationBuilder.DropColumn(
                name: "trade_name",
                schema: "public",
                table: "partners");

            migrationBuilder.DropColumn(
                name: "annual_seat_quota",
                schema: "public",
                table: "contracts");

            migrationBuilder.DropColumn(
                name: "conditions",
                schema: "public",
                table: "contracts");

            migrationBuilder.DropColumn(
                name: "credit_limit",
                schema: "public",
                table: "contracts");

            migrationBuilder.DropColumn(
                name: "discount_percent",
                schema: "public",
                table: "contracts");

            migrationBuilder.DropColumn(
                name: "payment_terms",
                schema: "public",
                table: "contracts");

            migrationBuilder.DropColumn(
                name: "billing_status",
                schema: "public",
                table: "bookings");

            migrationBuilder.DropColumn(
                name: "discount_percent",
                schema: "public",
                table: "bookings");

            migrationBuilder.DropColumn(
                name: "gross_amount",
                schema: "public",
                table: "bookings");

            migrationBuilder.DropColumn(
                name: "reference",
                schema: "public",
                table: "bookings");
        }
    }
}
