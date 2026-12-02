using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable IDE0161
#pragma warning disable CA1861

namespace HouseOfOrality.Database.Migrations
{
    /// <inheritdoc />
    public partial class Add_ModularBookingModules : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "activity_types",
                schema: "public",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    code = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    name = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: false),
                    description = table.Column<string>(type: "character varying(2048)", maxLength: 2048, nullable: true),
                    is_active = table.Column<bool>(type: "boolean", nullable: false),
                    created_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    metadata = table.Column<string>(type: "jsonb", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_activity_types", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "audit_logs",
                schema: "public",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    occurred_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    action = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: false),
                    entity_name = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: false),
                    entity_id = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: false),
                    user_id = table.Column<string>(type: "character varying(450)", maxLength: 450, nullable: true),
                    correlation_id = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: true),
                    metadata = table.Column<string>(type: "jsonb", nullable: false),
                    data = table.Column<string>(type: "jsonb", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_audit_logs", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "calendar_resources",
                schema: "public",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    name = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: false),
                    type = table.Column<int>(type: "integer", nullable: false),
                    time_zone_id = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: true),
                    is_active = table.Column<bool>(type: "boolean", nullable: false),
                    metadata = table.Column<string>(type: "jsonb", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_calendar_resources", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "partners",
                schema: "public",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    code = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    legal_name = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: false),
                    contact_email = table.Column<string>(type: "character varying(320)", maxLength: 320, nullable: true),
                    is_active = table.Column<bool>(type: "boolean", nullable: false),
                    created_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    metadata = table.Column<string>(type: "jsonb", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_partners", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "resource_categories",
                schema: "public",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    name = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: false),
                    description = table.Column<string>(type: "character varying(1024)", maxLength: 1024, nullable: true),
                    metadata = table.Column<string>(type: "jsonb", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_resource_categories", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "resource_tags",
                schema: "public",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    name = table.Column<string>(type: "character varying(128)", maxLength: 128, nullable: false),
                    description = table.Column<string>(type: "character varying(1024)", maxLength: 1024, nullable: true),
                    metadata = table.Column<string>(type: "jsonb", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_resource_tags", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "activities",
                schema: "public",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    activity_type_id = table.Column<Guid>(type: "uuid", nullable: false),
                    slug = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    title = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: false),
                    summary = table.Column<string>(type: "character varying(2048)", maxLength: 2048, nullable: true),
                    default_duration = table.Column<TimeSpan>(type: "interval", nullable: false),
                    base_price = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                    currency = table.Column<string>(type: "character varying(3)", maxLength: 3, nullable: false),
                    is_published = table.Column<bool>(type: "boolean", nullable: false),
                    created_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    updated_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    metadata = table.Column<string>(type: "jsonb", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_activities", x => x.id);
                    table.ForeignKey(
                        name: "fk_activities_activity_types_activity_type_id",
                        column: x => x.activity_type_id,
                        principalSchema: "public",
                        principalTable: "activity_types",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "calendar_events",
                schema: "public",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    calendar_resource_id = table.Column<Guid>(type: "uuid", nullable: false),
                    subject = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: false),
                    starts_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    ends_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    status = table.Column<int>(type: "integer", nullable: false),
                    external_reference = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: true),
                    metadata = table.Column<string>(type: "jsonb", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_calendar_events", x => x.id);
                    table.CheckConstraint("CK_CalendarEvent_DateRange", "\"starts_at_utc\" < \"ends_at_utc\"");
                    table.ForeignKey(
                        name: "fk_calendar_events_calendar_resources_calendar_resource_id",
                        column: x => x.calendar_resource_id,
                        principalSchema: "public",
                        principalTable: "calendar_resources",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "contracts",
                schema: "public",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    partner_id = table.Column<Guid>(type: "uuid", nullable: false),
                    contract_number = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    effective_from_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    effective_to_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    status = table.Column<int>(type: "integer", nullable: false),
                    metadata = table.Column<string>(type: "jsonb", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_contracts", x => x.id);
                    table.CheckConstraint("CK_Contract_DateRange", "\"effective_to_utc\" IS NULL OR \"effective_from_utc\" <= \"effective_to_utc\"");
                    table.ForeignKey(
                        name: "fk_contracts_partners_partner_id",
                        column: x => x.partner_id,
                        principalSchema: "public",
                        principalTable: "partners",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "resources",
                schema: "public",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    resource_category_id = table.Column<Guid>(type: "uuid", nullable: false),
                    name = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: false),
                    file_path = table.Column<string>(type: "character varying(2048)", maxLength: 2048, nullable: false),
                    kind = table.Column<int>(type: "integer", nullable: false),
                    mime_type = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: true),
                    size_in_bytes = table.Column<long>(type: "bigint", nullable: true),
                    created_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    uploaded_by_user_id = table.Column<string>(type: "character varying(450)", maxLength: 450, nullable: true),
                    metadata = table.Column<string>(type: "jsonb", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_resources", x => x.id);
                    table.ForeignKey(
                        name: "fk_resources_resource_categories_resource_category_id",
                        column: x => x.resource_category_id,
                        principalSchema: "public",
                        principalTable: "resource_categories",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "activity_instances",
                schema: "public",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    activity_id = table.Column<Guid>(type: "uuid", nullable: false),
                    calendar_event_id = table.Column<Guid>(type: "uuid", nullable: true),
                    name = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: false),
                    starts_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    ends_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    capacity = table.Column<int>(type: "integer", nullable: false),
                    is_cancelled = table.Column<bool>(type: "boolean", nullable: false),
                    metadata = table.Column<string>(type: "jsonb", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_activity_instances", x => x.id);
                    table.CheckConstraint("CK_ActivityInstance_DateRange", "\"starts_at_utc\" < \"ends_at_utc\"");
                    table.ForeignKey(
                        name: "fk_activity_instances_activities_activity_id",
                        column: x => x.activity_id,
                        principalSchema: "public",
                        principalTable: "activities",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "fk_activity_instances_calendar_events_calendar_event_id",
                        column: x => x.calendar_event_id,
                        principalSchema: "public",
                        principalTable: "calendar_events",
                        principalColumn: "id",
                        onDelete: ReferentialAction.SetNull);
                });

            migrationBuilder.CreateTable(
                name: "contract_quotas",
                schema: "public",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    contract_id = table.Column<Guid>(type: "uuid", nullable: false),
                    activity_type_id = table.Column<Guid>(type: "uuid", nullable: false),
                    max_bookings = table.Column<int>(type: "integer", nullable: false),
                    max_seats = table.Column<int>(type: "integer", nullable: false),
                    window_start_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    window_end_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    metadata = table.Column<string>(type: "jsonb", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_contract_quotas", x => x.id);
                    table.CheckConstraint("CK_ContractQuota_DateRange", "\"window_start_utc\" <= \"window_end_utc\"");
                    table.CheckConstraint("CK_ContractQuota_MaxBookings", "\"max_bookings\" >= 0");
                    table.CheckConstraint("CK_ContractQuota_MaxSeats", "\"max_seats\" >= 0");
                    table.ForeignKey(
                        name: "fk_contract_quotas_activity_types_activity_type_id",
                        column: x => x.activity_type_id,
                        principalSchema: "public",
                        principalTable: "activity_types",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_contract_quotas_contracts_contract_id",
                        column: x => x.contract_id,
                        principalSchema: "public",
                        principalTable: "contracts",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "activity_resources",
                schema: "public",
                columns: table => new
                {
                    activity_id = table.Column<Guid>(type: "uuid", nullable: false),
                    resource_id = table.Column<Guid>(type: "uuid", nullable: false),
                    sort_order = table.Column<int>(type: "integer", nullable: false),
                    metadata = table.Column<string>(type: "jsonb", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_activity_resources", x => new { x.activity_id, x.resource_id });
                    table.CheckConstraint("CK_ActivityResource_SortOrder", "\"sort_order\" >= 0");
                    table.ForeignKey(
                        name: "fk_activity_resources_activities_activity_id",
                        column: x => x.activity_id,
                        principalSchema: "public",
                        principalTable: "activities",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "fk_activity_resources_resources_resource_id",
                        column: x => x.resource_id,
                        principalSchema: "public",
                        principalTable: "resources",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "resource_tag_assignments",
                schema: "public",
                columns: table => new
                {
                    resource_id = table.Column<Guid>(type: "uuid", nullable: false),
                    resource_tag_id = table.Column<Guid>(type: "uuid", nullable: false),
                    assigned_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    assigned_by_user_id = table.Column<string>(type: "character varying(450)", maxLength: 450, nullable: true),
                    metadata = table.Column<string>(type: "jsonb", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_resource_tag_assignments", x => new { x.resource_id, x.resource_tag_id });
                    table.ForeignKey(
                        name: "fk_resource_tag_assignments_resource_tags_resource_tag_id",
                        column: x => x.resource_tag_id,
                        principalSchema: "public",
                        principalTable: "resource_tags",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "fk_resource_tag_assignments_resources_resource_id",
                        column: x => x.resource_id,
                        principalSchema: "public",
                        principalTable: "resources",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "bookings",
                schema: "public",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    activity_instance_id = table.Column<Guid>(type: "uuid", nullable: false),
                    user_id = table.Column<string>(type: "character varying(450)", maxLength: 450, nullable: true),
                    partner_id = table.Column<Guid>(type: "uuid", nullable: true),
                    seats = table.Column<int>(type: "integer", nullable: false),
                    status = table.Column<int>(type: "integer", nullable: false),
                    booked_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    cancelled_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    total_amount = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                    currency = table.Column<string>(type: "character varying(3)", maxLength: 3, nullable: false),
                    metadata = table.Column<string>(type: "jsonb", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_bookings", x => x.id);
                    table.CheckConstraint("CK_Booking_Requester", "\"user_id\" IS NOT NULL OR \"partner_id\" IS NOT NULL");
                    table.ForeignKey(
                        name: "fk_bookings_activity_instances_activity_instance_id",
                        column: x => x.activity_instance_id,
                        principalSchema: "public",
                        principalTable: "activity_instances",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_bookings_partners_partner_id",
                        column: x => x.partner_id,
                        principalSchema: "public",
                        principalTable: "partners",
                        principalColumn: "id",
                        onDelete: ReferentialAction.SetNull);
                });

            migrationBuilder.CreateTable(
                name: "booking_payments",
                schema: "public",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    booking_id = table.Column<Guid>(type: "uuid", nullable: false),
                    paid_at_utc = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    amount = table.Column<decimal>(type: "numeric(18,2)", precision: 18, scale: 2, nullable: false),
                    currency = table.Column<string>(type: "character varying(3)", maxLength: 3, nullable: false),
                    status = table.Column<int>(type: "integer", nullable: false),
                    method = table.Column<int>(type: "integer", nullable: false),
                    provider_reference = table.Column<string>(type: "character varying(256)", maxLength: 256, nullable: false),
                    metadata = table.Column<string>(type: "jsonb", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_booking_payments", x => x.id);
                    table.ForeignKey(
                        name: "fk_booking_payments_bookings_booking_id",
                        column: x => x.booking_id,
                        principalSchema: "public",
                        principalTable: "bookings",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "ix_activities_activity_type_id",
                schema: "public",
                table: "activities",
                column: "activity_type_id");

            migrationBuilder.CreateIndex(
                name: "ix_activities_slug",
                schema: "public",
                table: "activities",
                column: "slug",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_activity_instances_activity_id",
                schema: "public",
                table: "activity_instances",
                column: "activity_id");

            migrationBuilder.CreateIndex(
                name: "ix_activity_instances_calendar_event_id",
                schema: "public",
                table: "activity_instances",
                column: "calendar_event_id",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_activity_resources_resource_id",
                schema: "public",
                table: "activity_resources",
                column: "resource_id");

            migrationBuilder.CreateIndex(
                name: "ix_activity_types_code",
                schema: "public",
                table: "activity_types",
                column: "code",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_audit_logs_entity_name_entity_id",
                schema: "public",
                table: "audit_logs",
                columns: new[] { "entity_name", "entity_id" });

            migrationBuilder.CreateIndex(
                name: "ix_audit_logs_occurred_at_utc",
                schema: "public",
                table: "audit_logs",
                column: "occurred_at_utc");

            migrationBuilder.CreateIndex(
                name: "ix_booking_payments_booking_id",
                schema: "public",
                table: "booking_payments",
                column: "booking_id");

            migrationBuilder.CreateIndex(
                name: "ix_booking_payments_provider_reference",
                schema: "public",
                table: "booking_payments",
                column: "provider_reference");

            migrationBuilder.CreateIndex(
                name: "ix_bookings_activity_instance_id",
                schema: "public",
                table: "bookings",
                column: "activity_instance_id");

            migrationBuilder.CreateIndex(
                name: "ix_bookings_partner_id",
                schema: "public",
                table: "bookings",
                column: "partner_id");

            migrationBuilder.CreateIndex(
                name: "ix_calendar_events_calendar_resource_id",
                schema: "public",
                table: "calendar_events",
                column: "calendar_resource_id");

            migrationBuilder.CreateIndex(
                name: "ix_contract_quotas_activity_type_id",
                schema: "public",
                table: "contract_quotas",
                column: "activity_type_id");

            migrationBuilder.CreateIndex(
                name: "ix_contract_quotas_contract_id_activity_type_id_window_start_u",
                schema: "public",
                table: "contract_quotas",
                columns: new[] { "contract_id", "activity_type_id", "window_start_utc", "window_end_utc" });

            migrationBuilder.CreateIndex(
                name: "ix_contracts_contract_number",
                schema: "public",
                table: "contracts",
                column: "contract_number",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_contracts_partner_id",
                schema: "public",
                table: "contracts",
                column: "partner_id");

            migrationBuilder.CreateIndex(
                name: "ix_partners_code",
                schema: "public",
                table: "partners",
                column: "code",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_resource_categories_name",
                schema: "public",
                table: "resource_categories",
                column: "name",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_resource_tag_assignments_resource_tag_id",
                schema: "public",
                table: "resource_tag_assignments",
                column: "resource_tag_id");

            migrationBuilder.CreateIndex(
                name: "ix_resource_tags_name",
                schema: "public",
                table: "resource_tags",
                column: "name",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_resources_file_path",
                schema: "public",
                table: "resources",
                column: "file_path",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_resources_resource_category_id",
                schema: "public",
                table: "resources",
                column: "resource_category_id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "activity_resources",
                schema: "public");

            migrationBuilder.DropTable(
                name: "audit_logs",
                schema: "public");

            migrationBuilder.DropTable(
                name: "booking_payments",
                schema: "public");

            migrationBuilder.DropTable(
                name: "contract_quotas",
                schema: "public");

            migrationBuilder.DropTable(
                name: "resource_tag_assignments",
                schema: "public");

            migrationBuilder.DropTable(
                name: "bookings",
                schema: "public");

            migrationBuilder.DropTable(
                name: "contracts",
                schema: "public");

            migrationBuilder.DropTable(
                name: "resource_tags",
                schema: "public");

            migrationBuilder.DropTable(
                name: "resources",
                schema: "public");

            migrationBuilder.DropTable(
                name: "activity_instances",
                schema: "public");

            migrationBuilder.DropTable(
                name: "partners",
                schema: "public");

            migrationBuilder.DropTable(
                name: "resource_categories",
                schema: "public");

            migrationBuilder.DropTable(
                name: "activities",
                schema: "public");

            migrationBuilder.DropTable(
                name: "calendar_events",
                schema: "public");

            migrationBuilder.DropTable(
                name: "activity_types",
                schema: "public");

            migrationBuilder.DropTable(
                name: "calendar_resources",
                schema: "public");
        }
    }
}
