-- CreateEnum
CREATE TYPE "TicketStatus" AS ENUM ('OPEN', 'ASSIGNED', 'IN_PROGRESS', 'WAITING_FOR_INFORMATION', 'RESOLVED', 'CLOSED');

-- CreateEnum
CREATE TYPE "TicketPriority" AS ENUM ('UNREVIEWED', 'P1', 'P2', 'P3', 'P4', 'P5');

-- CreateEnum
CREATE TYPE "TicketImpact" AS ENUM ('SINGLE_USER', 'MULTIPLE_USERS', 'BUSINESS_UNIT_DISRUPTED', 'SYSTEM_UNAVAILABLE');

-- CreateEnum
CREATE TYPE "ReporterType" AS ENUM ('EMPLOYEE', 'PARTNER');

-- CreateEnum
CREATE TYPE "MaintenanceStatus" AS ENUM ('DRAFT', 'PENDING_APPROVAL', 'SCHEDULED', 'IN_PROGRESS', 'VERIFYING', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "MaintenanceType" AS ENUM ('PREVENTIVE', 'CORRECTIVE', 'SYSTEM_UPDATE', 'EMERGENCY');

-- CreateEnum
CREATE TYPE "MaintenanceAudience" AS ENUM ('EMPLOYEES', 'PARTNERS', 'ALL');

-- CreateEnum
CREATE TYPE "ApprovalDecision" AS ENUM ('APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "ProjectStatus" AS ENUM ('PLANNED', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "DocumentType" AS ENUM ('USER_GUIDE', 'TECHNICAL_DOCUMENTATION', 'SOP', 'CHANGELOG', 'TROUBLESHOOTING');

-- CreateEnum
CREATE TYPE "DocumentVisibility" AS ENUM ('ALL_USERS', 'IT_ONLY');

-- CreateEnum
CREATE TYPE "DocumentStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "ContactType" AS ENUM ('EMPLOYEE', 'PARTNER');

-- CreateEnum
CREATE TYPE "BroadcastStatus" AS ENUM ('DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'PROCESSING', 'COMPLETED', 'PARTIALLY_FAILED', 'FAILED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "DeliveryStatus" AS ENUM ('PENDING', 'QUEUED', 'SENT', 'DELIVERED', 'READ', 'FAILED', 'SKIPPED');

-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('TICKET_CREATED', 'TICKET_ASSIGNED', 'TICKET_UPDATED', 'TICKET_REPLY', 'TICKET_RESOLVED', 'TICKET_CLOSED', 'MAINTENANCE_SCHEDULED', 'MAINTENANCE_UPDATED', 'MAINTENANCE_COMPLETED', 'SYSTEM_ANNOUNCEMENT');

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "username" VARCHAR(50) NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "password_hash" TEXT NOT NULL,
    "phone_number" VARCHAR(20),
    "employee_number" VARCHAR(50),
    "organization_name" VARCHAR(150),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "last_login_at" TIMESTAMPTZ(3),
    "role_id" UUID NOT NULL,
    "business_unit_id" UUID,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "roles" (
    "id" UUID NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "description" VARCHAR(255),
    "is_system" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "permissions" (
    "id" UUID NOT NULL,
    "code" VARCHAR(100) NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "module" VARCHAR(50) NOT NULL,
    "description" VARCHAR(255),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "permissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "role_permissions" (
    "role_id" UUID NOT NULL,
    "permission_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "role_permissions_pkey" PRIMARY KEY ("role_id","permission_id")
);

-- CreateTable
CREATE TABLE "sessions" (
    "id" UUID NOT NULL,
    "refresh_token_hash" TEXT NOT NULL,
    "ip_address" VARCHAR(45),
    "user_agent" TEXT,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,
    "revoked_at" TIMESTAMPTZ(3),
    "last_used_at" TIMESTAMPTZ(3),
    "user_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "business_units" (
    "id" UUID NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "description" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "business_units_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "systems" (
    "id" UUID NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "description" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "systems_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ticket_categories" (
    "id" UUID NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "description" VARCHAR(255),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "ticket_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tickets" (
    "id" UUID NOT NULL,
    "ticket_number" VARCHAR(50) NOT NULL,
    "title" VARCHAR(150) NOT NULL,
    "description" TEXT NOT NULL,
    "status" "TicketStatus" NOT NULL DEFAULT 'OPEN',
    "priority" "TicketPriority" NOT NULL DEFAULT 'UNREVIEWED',
    "impact" "TicketImpact" NOT NULL,
    "reporter_type" "ReporterType" NOT NULL,
    "reporter_name" VARCHAR(150) NOT NULL,
    "reporter_phone" VARCHAR(20),
    "reporter_email" VARCHAR(254),
    "reporter_identity" VARCHAR(50),
    "organization_name" VARCHAR(150),
    "affected_module" VARCHAR(150),
    "other_system_name" VARCHAR(150),
    "device" VARCHAR(100),
    "whatsapp_consent" BOOLEAN NOT NULL DEFAULT false,
    "occurred_at" TIMESTAMPTZ(3) NOT NULL,
    "resolved_at" TIMESTAMPTZ(3),
    "closed_at" TIMESTAMPTZ(3),
    "reporter_id" UUID NOT NULL,
    "assignee_id" UUID,
    "business_unit_id" UUID,
    "system_id" UUID NOT NULL,
    "category_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "tickets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ticket_assignments" (
    "id" UUID NOT NULL,
    "ticket_id" UUID NOT NULL,
    "previous_assignee_id" UUID,
    "new_assignee_id" UUID,
    "assigned_by_id" UUID NOT NULL,
    "note" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ticket_assignments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ticket_replies" (
    "id" UUID NOT NULL,
    "message" TEXT NOT NULL,
    "is_internal" BOOLEAN NOT NULL DEFAULT false,
    "ticket_id" UUID NOT NULL,
    "author_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ticket_replies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ticket_status_histories" (
    "id" UUID NOT NULL,
    "previous_status" "TicketStatus",
    "new_status" "TicketStatus" NOT NULL,
    "note" TEXT,
    "ticket_id" UUID NOT NULL,
    "changed_by_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ticket_status_histories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ticket_attachments" (
    "id" UUID NOT NULL,
    "original_name" VARCHAR(255) NOT NULL,
    "storage_key" VARCHAR(500) NOT NULL,
    "mime_type" VARCHAR(100) NOT NULL,
    "size_bytes" INTEGER NOT NULL,
    "ticket_id" UUID NOT NULL,
    "uploaded_by_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ticket_attachments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "maintenance_schedules" (
    "id" UUID NOT NULL,
    "maintenance_number" VARCHAR(50) NOT NULL,
    "title" VARCHAR(150) NOT NULL,
    "description" TEXT NOT NULL,
    "impact" TEXT NOT NULL,
    "type" "MaintenanceType" NOT NULL,
    "audience" "MaintenanceAudience" NOT NULL,
    "status" "MaintenanceStatus" NOT NULL DEFAULT 'DRAFT',
    "scheduled_start_at" TIMESTAMPTZ(3) NOT NULL,
    "scheduled_end_at" TIMESTAMPTZ(3) NOT NULL,
    "actual_start_at" TIMESTAMPTZ(3),
    "actual_end_at" TIMESTAMPTZ(3),
    "system_id" UUID NOT NULL,
    "created_by_id" UUID NOT NULL,
    "assigned_to_id" UUID,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "maintenance_schedules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "maintenance_approvals" (
    "id" UUID NOT NULL,
    "decision" "ApprovalDecision" NOT NULL,
    "note" TEXT,
    "maintenance_id" UUID NOT NULL,
    "approver_id" UUID NOT NULL,
    "decided_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "maintenance_approvals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "maintenance_status_histories" (
    "id" UUID NOT NULL,
    "previous_status" "MaintenanceStatus",
    "new_status" "MaintenanceStatus" NOT NULL,
    "note" TEXT,
    "maintenance_id" UUID NOT NULL,
    "changed_by_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "maintenance_status_histories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "projects" (
    "id" UUID NOT NULL,
    "project_number" VARCHAR(50) NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "description" TEXT NOT NULL,
    "status" "ProjectStatus" NOT NULL DEFAULT 'PLANNED',
    "progress" INTEGER NOT NULL DEFAULT 0,
    "next_step" TEXT,
    "started_at" TIMESTAMPTZ(3),
    "target_end_at" TIMESTAMPTZ(3),
    "completed_at" TIMESTAMPTZ(3),
    "owner_id" UUID NOT NULL,
    "system_id" UUID,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_updates" (
    "id" UUID NOT NULL,
    "description" TEXT NOT NULL,
    "progress" INTEGER NOT NULL,
    "status" "ProjectStatus" NOT NULL,
    "next_step" TEXT,
    "project_id" UUID NOT NULL,
    "author_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "project_updates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "documents" (
    "id" UUID NOT NULL,
    "title" VARCHAR(150) NOT NULL,
    "slug" VARCHAR(200) NOT NULL,
    "type" "DocumentType" NOT NULL,
    "visibility" "DocumentVisibility" NOT NULL DEFAULT 'IT_ONLY',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "system_id" UUID,
    "project_id" UUID,
    "created_by_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "document_versions" (
    "id" UUID NOT NULL,
    "version" VARCHAR(30) NOT NULL,
    "content" TEXT NOT NULL,
    "status" "DocumentStatus" NOT NULL DEFAULT 'DRAFT',
    "change_summary" TEXT,
    "published_at" TIMESTAMPTZ(3),
    "document_id" UUID NOT NULL,
    "created_by_id" UUID NOT NULL,
    "published_by_id" UUID,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "document_versions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contacts" (
    "id" UUID NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "phone_number" VARCHAR(20) NOT NULL,
    "type" "ContactType" NOT NULL,
    "organization" VARCHAR(150),
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "whatsapp_consent" BOOLEAN NOT NULL DEFAULT false,
    "consented_at" TIMESTAMPTZ(3),
    "opted_out_at" TIMESTAMPTZ(3),
    "user_id" UUID,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "contacts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contact_systems" (
    "contact_id" UUID NOT NULL,
    "system_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "contact_systems_pkey" PRIMARY KEY ("contact_id","system_id")
);

-- CreateTable
CREATE TABLE "message_templates" (
    "id" UUID NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "name" VARCHAR(150) NOT NULL,
    "body" TEXT NOT NULL,
    "provider_template_name" VARCHAR(150),
    "language_code" VARCHAR(20) NOT NULL DEFAULT 'id',
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_by_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "message_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "broadcast_campaigns" (
    "id" UUID NOT NULL,
    "campaign_number" VARCHAR(50) NOT NULL,
    "title" VARCHAR(150) NOT NULL,
    "message" TEXT NOT NULL,
    "status" "BroadcastStatus" NOT NULL DEFAULT 'DRAFT',
    "event" "MaintenanceStatus" NOT NULL,
    "provider_template_name" VARCHAR(150),
    "language_code" VARCHAR(20) NOT NULL DEFAULT 'id',
    "approved_at" TIMESTAMPTZ(3),
    "started_at" TIMESTAMPTZ(3),
    "completed_at" TIMESTAMPTZ(3),
    "maintenance_id" UUID NOT NULL,
    "template_id" UUID NOT NULL,
    "created_by_id" UUID NOT NULL,
    "approved_by_id" UUID,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "broadcast_campaigns_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "broadcast_recipients" (
    "id" UUID NOT NULL,
    "recipient_name" VARCHAR(150) NOT NULL,
    "phone_number" VARCHAR(20) NOT NULL,
    "message" TEXT NOT NULL,
    "status" "DeliveryStatus" NOT NULL DEFAULT 'PENDING',
    "provider_message_id" VARCHAR(255),
    "failure_reason" TEXT,
    "attempt_count" INTEGER NOT NULL DEFAULT 0,
    "sent_at" TIMESTAMPTZ(3),
    "delivered_at" TIMESTAMPTZ(3),
    "read_at" TIMESTAMPTZ(3),
    "campaign_id" UUID NOT NULL,
    "contact_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "broadcast_recipients_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "message_delivery_logs" (
    "id" UUID NOT NULL,
    "status" "DeliveryStatus" NOT NULL,
    "provider_message_id" VARCHAR(255),
    "provider_event_key" VARCHAR(255),
    "error_code" VARCHAR(100),
    "error_message" TEXT,
    "recipient_id" UUID NOT NULL,
    "occurred_at" TIMESTAMPTZ(3) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "message_delivery_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" UUID NOT NULL,
    "type" "NotificationType" NOT NULL,
    "title" VARCHAR(150) NOT NULL,
    "message" TEXT NOT NULL,
    "read_at" TIMESTAMPTZ(3),
    "user_id" UUID NOT NULL,
    "ticket_id" UUID,
    "maintenance_id" UUID,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" UUID NOT NULL,
    "action" VARCHAR(100) NOT NULL,
    "resource_type" VARCHAR(100) NOT NULL,
    "resource_id" VARCHAR(100),
    "before_data" JSONB,
    "after_data" JSONB,
    "ip_address" VARCHAR(45),
    "user_agent" TEXT,
    "request_id" VARCHAR(100),
    "actor_id" UUID,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_employee_number_key" ON "users"("employee_number");

-- CreateIndex
CREATE INDEX "users_role_id_is_active_idx" ON "users"("role_id", "is_active");

-- CreateIndex
CREATE INDEX "users_business_unit_id_idx" ON "users"("business_unit_id");

-- CreateIndex
CREATE UNIQUE INDEX "roles_code_key" ON "roles"("code");

-- CreateIndex
CREATE UNIQUE INDEX "permissions_code_key" ON "permissions"("code");

-- CreateIndex
CREATE INDEX "permissions_module_idx" ON "permissions"("module");

-- CreateIndex
CREATE INDEX "role_permissions_permission_id_idx" ON "role_permissions"("permission_id");

-- CreateIndex
CREATE UNIQUE INDEX "sessions_refresh_token_hash_key" ON "sessions"("refresh_token_hash");

-- CreateIndex
CREATE INDEX "sessions_user_id_revoked_at_idx" ON "sessions"("user_id", "revoked_at");

-- CreateIndex
CREATE INDEX "sessions_expires_at_idx" ON "sessions"("expires_at");

-- CreateIndex
CREATE UNIQUE INDEX "business_units_code_key" ON "business_units"("code");

-- CreateIndex
CREATE UNIQUE INDEX "systems_code_key" ON "systems"("code");

-- CreateIndex
CREATE UNIQUE INDEX "ticket_categories_code_key" ON "ticket_categories"("code");

-- CreateIndex
CREATE UNIQUE INDEX "tickets_ticket_number_key" ON "tickets"("ticket_number");

-- CreateIndex
CREATE INDEX "tickets_reporter_id_created_at_idx" ON "tickets"("reporter_id", "created_at");

-- CreateIndex
CREATE INDEX "tickets_assignee_id_status_idx" ON "tickets"("assignee_id", "status");

-- CreateIndex
CREATE INDEX "tickets_status_priority_created_at_idx" ON "tickets"("status", "priority", "created_at");

-- CreateIndex
CREATE INDEX "tickets_system_id_status_idx" ON "tickets"("system_id", "status");

-- CreateIndex
CREATE INDEX "tickets_business_unit_id_idx" ON "tickets"("business_unit_id");

-- CreateIndex
CREATE INDEX "tickets_category_id_idx" ON "tickets"("category_id");

-- CreateIndex
CREATE INDEX "ticket_assignments_ticket_id_created_at_idx" ON "ticket_assignments"("ticket_id", "created_at");

-- CreateIndex
CREATE INDEX "ticket_assignments_previous_assignee_id_idx" ON "ticket_assignments"("previous_assignee_id");

-- CreateIndex
CREATE INDEX "ticket_assignments_new_assignee_id_idx" ON "ticket_assignments"("new_assignee_id");

-- CreateIndex
CREATE INDEX "ticket_assignments_assigned_by_id_idx" ON "ticket_assignments"("assigned_by_id");

-- CreateIndex
CREATE INDEX "ticket_replies_ticket_id_created_at_idx" ON "ticket_replies"("ticket_id", "created_at");

-- CreateIndex
CREATE INDEX "ticket_replies_author_id_idx" ON "ticket_replies"("author_id");

-- CreateIndex
CREATE INDEX "ticket_status_histories_ticket_id_created_at_idx" ON "ticket_status_histories"("ticket_id", "created_at");

-- CreateIndex
CREATE INDEX "ticket_status_histories_changed_by_id_idx" ON "ticket_status_histories"("changed_by_id");

-- CreateIndex
CREATE UNIQUE INDEX "ticket_attachments_storage_key_key" ON "ticket_attachments"("storage_key");

-- CreateIndex
CREATE INDEX "ticket_attachments_ticket_id_idx" ON "ticket_attachments"("ticket_id");

-- CreateIndex
CREATE INDEX "ticket_attachments_uploaded_by_id_idx" ON "ticket_attachments"("uploaded_by_id");

-- CreateIndex
CREATE UNIQUE INDEX "maintenance_schedules_maintenance_number_key" ON "maintenance_schedules"("maintenance_number");

-- CreateIndex
CREATE INDEX "maintenance_schedules_status_scheduled_start_at_idx" ON "maintenance_schedules"("status", "scheduled_start_at");

-- CreateIndex
CREATE INDEX "maintenance_schedules_system_id_scheduled_start_at_idx" ON "maintenance_schedules"("system_id", "scheduled_start_at");

-- CreateIndex
CREATE INDEX "maintenance_schedules_created_by_id_idx" ON "maintenance_schedules"("created_by_id");

-- CreateIndex
CREATE INDEX "maintenance_schedules_assigned_to_id_idx" ON "maintenance_schedules"("assigned_to_id");

-- CreateIndex
CREATE INDEX "maintenance_approvals_maintenance_id_decided_at_idx" ON "maintenance_approvals"("maintenance_id", "decided_at");

-- CreateIndex
CREATE INDEX "maintenance_approvals_approver_id_idx" ON "maintenance_approvals"("approver_id");

-- CreateIndex
CREATE INDEX "maintenance_status_histories_maintenance_id_created_at_idx" ON "maintenance_status_histories"("maintenance_id", "created_at");

-- CreateIndex
CREATE INDEX "maintenance_status_histories_changed_by_id_idx" ON "maintenance_status_histories"("changed_by_id");

-- CreateIndex
CREATE UNIQUE INDEX "projects_project_number_key" ON "projects"("project_number");

-- CreateIndex
CREATE INDEX "projects_owner_id_status_idx" ON "projects"("owner_id", "status");

-- CreateIndex
CREATE INDEX "projects_system_id_idx" ON "projects"("system_id");

-- CreateIndex
CREATE INDEX "projects_status_created_at_idx" ON "projects"("status", "created_at");

-- CreateIndex
CREATE INDEX "project_updates_project_id_created_at_idx" ON "project_updates"("project_id", "created_at");

-- CreateIndex
CREATE INDEX "project_updates_author_id_idx" ON "project_updates"("author_id");

-- CreateIndex
CREATE UNIQUE INDEX "documents_slug_key" ON "documents"("slug");

-- CreateIndex
CREATE INDEX "documents_type_visibility_is_active_idx" ON "documents"("type", "visibility", "is_active");

-- CreateIndex
CREATE INDEX "documents_system_id_idx" ON "documents"("system_id");

-- CreateIndex
CREATE INDEX "documents_project_id_idx" ON "documents"("project_id");

-- CreateIndex
CREATE INDEX "documents_created_by_id_idx" ON "documents"("created_by_id");

-- CreateIndex
CREATE INDEX "document_versions_document_id_status_idx" ON "document_versions"("document_id", "status");

-- CreateIndex
CREATE INDEX "document_versions_created_by_id_idx" ON "document_versions"("created_by_id");

-- CreateIndex
CREATE INDEX "document_versions_published_by_id_idx" ON "document_versions"("published_by_id");

-- CreateIndex
CREATE UNIQUE INDEX "document_versions_document_id_version_key" ON "document_versions"("document_id", "version");

-- CreateIndex
CREATE UNIQUE INDEX "contacts_phone_number_key" ON "contacts"("phone_number");

-- CreateIndex
CREATE UNIQUE INDEX "contacts_user_id_key" ON "contacts"("user_id");

-- CreateIndex
CREATE INDEX "contacts_type_is_active_whatsapp_consent_idx" ON "contacts"("type", "is_active", "whatsapp_consent");

-- CreateIndex
CREATE INDEX "contact_systems_system_id_idx" ON "contact_systems"("system_id");

-- CreateIndex
CREATE UNIQUE INDEX "message_templates_code_key" ON "message_templates"("code");

-- CreateIndex
CREATE INDEX "message_templates_created_by_id_idx" ON "message_templates"("created_by_id");

-- CreateIndex
CREATE UNIQUE INDEX "broadcast_campaigns_campaign_number_key" ON "broadcast_campaigns"("campaign_number");

-- CreateIndex
CREATE INDEX "broadcast_campaigns_maintenance_id_event_idx" ON "broadcast_campaigns"("maintenance_id", "event");

-- CreateIndex
CREATE INDEX "broadcast_campaigns_status_created_at_idx" ON "broadcast_campaigns"("status", "created_at");

-- CreateIndex
CREATE INDEX "broadcast_campaigns_template_id_idx" ON "broadcast_campaigns"("template_id");

-- CreateIndex
CREATE INDEX "broadcast_campaigns_created_by_id_idx" ON "broadcast_campaigns"("created_by_id");

-- CreateIndex
CREATE INDEX "broadcast_campaigns_approved_by_id_idx" ON "broadcast_campaigns"("approved_by_id");

-- CreateIndex
CREATE UNIQUE INDEX "broadcast_recipients_provider_message_id_key" ON "broadcast_recipients"("provider_message_id");

-- CreateIndex
CREATE INDEX "broadcast_recipients_campaign_id_status_idx" ON "broadcast_recipients"("campaign_id", "status");

-- CreateIndex
CREATE INDEX "broadcast_recipients_contact_id_idx" ON "broadcast_recipients"("contact_id");

-- CreateIndex
CREATE UNIQUE INDEX "broadcast_recipients_campaign_id_contact_id_key" ON "broadcast_recipients"("campaign_id", "contact_id");

-- CreateIndex
CREATE UNIQUE INDEX "broadcast_recipients_campaign_id_phone_number_key" ON "broadcast_recipients"("campaign_id", "phone_number");

-- CreateIndex
CREATE UNIQUE INDEX "message_delivery_logs_provider_event_key_key" ON "message_delivery_logs"("provider_event_key");

-- CreateIndex
CREATE INDEX "message_delivery_logs_recipient_id_created_at_idx" ON "message_delivery_logs"("recipient_id", "created_at");

-- CreateIndex
CREATE INDEX "message_delivery_logs_provider_message_id_idx" ON "message_delivery_logs"("provider_message_id");

-- CreateIndex
CREATE INDEX "notifications_user_id_read_at_created_at_idx" ON "notifications"("user_id", "read_at", "created_at");

-- CreateIndex
CREATE INDEX "notifications_ticket_id_idx" ON "notifications"("ticket_id");

-- CreateIndex
CREATE INDEX "notifications_maintenance_id_idx" ON "notifications"("maintenance_id");

-- CreateIndex
CREATE INDEX "audit_logs_actor_id_created_at_idx" ON "audit_logs"("actor_id", "created_at");

-- CreateIndex
CREATE INDEX "audit_logs_resource_type_resource_id_created_at_idx" ON "audit_logs"("resource_type", "resource_id", "created_at");

-- CreateIndex
CREATE INDEX "audit_logs_action_created_at_idx" ON "audit_logs"("action", "created_at");

-- CreateIndex
CREATE INDEX "audit_logs_created_at_idx" ON "audit_logs"("created_at");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_business_unit_id_fkey" FOREIGN KEY ("business_unit_id") REFERENCES "business_units"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_permission_id_fkey" FOREIGN KEY ("permission_id") REFERENCES "permissions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tickets" ADD CONSTRAINT "tickets_reporter_id_fkey" FOREIGN KEY ("reporter_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tickets" ADD CONSTRAINT "tickets_assignee_id_fkey" FOREIGN KEY ("assignee_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tickets" ADD CONSTRAINT "tickets_business_unit_id_fkey" FOREIGN KEY ("business_unit_id") REFERENCES "business_units"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tickets" ADD CONSTRAINT "tickets_system_id_fkey" FOREIGN KEY ("system_id") REFERENCES "systems"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tickets" ADD CONSTRAINT "tickets_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "ticket_categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ticket_assignments" ADD CONSTRAINT "ticket_assignments_ticket_id_fkey" FOREIGN KEY ("ticket_id") REFERENCES "tickets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ticket_assignments" ADD CONSTRAINT "ticket_assignments_previous_assignee_id_fkey" FOREIGN KEY ("previous_assignee_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ticket_assignments" ADD CONSTRAINT "ticket_assignments_new_assignee_id_fkey" FOREIGN KEY ("new_assignee_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ticket_assignments" ADD CONSTRAINT "ticket_assignments_assigned_by_id_fkey" FOREIGN KEY ("assigned_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ticket_replies" ADD CONSTRAINT "ticket_replies_ticket_id_fkey" FOREIGN KEY ("ticket_id") REFERENCES "tickets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ticket_replies" ADD CONSTRAINT "ticket_replies_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ticket_status_histories" ADD CONSTRAINT "ticket_status_histories_ticket_id_fkey" FOREIGN KEY ("ticket_id") REFERENCES "tickets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ticket_status_histories" ADD CONSTRAINT "ticket_status_histories_changed_by_id_fkey" FOREIGN KEY ("changed_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ticket_attachments" ADD CONSTRAINT "ticket_attachments_ticket_id_fkey" FOREIGN KEY ("ticket_id") REFERENCES "tickets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ticket_attachments" ADD CONSTRAINT "ticket_attachments_uploaded_by_id_fkey" FOREIGN KEY ("uploaded_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "maintenance_schedules" ADD CONSTRAINT "maintenance_schedules_system_id_fkey" FOREIGN KEY ("system_id") REFERENCES "systems"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "maintenance_schedules" ADD CONSTRAINT "maintenance_schedules_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "maintenance_schedules" ADD CONSTRAINT "maintenance_schedules_assigned_to_id_fkey" FOREIGN KEY ("assigned_to_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "maintenance_approvals" ADD CONSTRAINT "maintenance_approvals_maintenance_id_fkey" FOREIGN KEY ("maintenance_id") REFERENCES "maintenance_schedules"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "maintenance_approvals" ADD CONSTRAINT "maintenance_approvals_approver_id_fkey" FOREIGN KEY ("approver_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "maintenance_status_histories" ADD CONSTRAINT "maintenance_status_histories_maintenance_id_fkey" FOREIGN KEY ("maintenance_id") REFERENCES "maintenance_schedules"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "maintenance_status_histories" ADD CONSTRAINT "maintenance_status_histories_changed_by_id_fkey" FOREIGN KEY ("changed_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projects" ADD CONSTRAINT "projects_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projects" ADD CONSTRAINT "projects_system_id_fkey" FOREIGN KEY ("system_id") REFERENCES "systems"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_updates" ADD CONSTRAINT "project_updates_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_updates" ADD CONSTRAINT "project_updates_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_system_id_fkey" FOREIGN KEY ("system_id") REFERENCES "systems"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documents" ADD CONSTRAINT "documents_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_versions" ADD CONSTRAINT "document_versions_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_versions" ADD CONSTRAINT "document_versions_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_versions" ADD CONSTRAINT "document_versions_published_by_id_fkey" FOREIGN KEY ("published_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contacts" ADD CONSTRAINT "contacts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contact_systems" ADD CONSTRAINT "contact_systems_contact_id_fkey" FOREIGN KEY ("contact_id") REFERENCES "contacts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "contact_systems" ADD CONSTRAINT "contact_systems_system_id_fkey" FOREIGN KEY ("system_id") REFERENCES "systems"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "message_templates" ADD CONSTRAINT "message_templates_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "broadcast_campaigns" ADD CONSTRAINT "broadcast_campaigns_maintenance_id_fkey" FOREIGN KEY ("maintenance_id") REFERENCES "maintenance_schedules"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "broadcast_campaigns" ADD CONSTRAINT "broadcast_campaigns_template_id_fkey" FOREIGN KEY ("template_id") REFERENCES "message_templates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "broadcast_campaigns" ADD CONSTRAINT "broadcast_campaigns_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "broadcast_campaigns" ADD CONSTRAINT "broadcast_campaigns_approved_by_id_fkey" FOREIGN KEY ("approved_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "broadcast_recipients" ADD CONSTRAINT "broadcast_recipients_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "broadcast_campaigns"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "broadcast_recipients" ADD CONSTRAINT "broadcast_recipients_contact_id_fkey" FOREIGN KEY ("contact_id") REFERENCES "contacts"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "message_delivery_logs" ADD CONSTRAINT "message_delivery_logs_recipient_id_fkey" FOREIGN KEY ("recipient_id") REFERENCES "broadcast_recipients"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_ticket_id_fkey" FOREIGN KEY ("ticket_id") REFERENCES "tickets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_maintenance_id_fkey" FOREIGN KEY ("maintenance_id") REFERENCES "maintenance_schedules"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_actor_id_fkey" FOREIGN KEY ("actor_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Prevent duplicate usernames regardless of letter case.
CREATE UNIQUE INDEX "users_username_ci_key"
ON "users" (LOWER("username"));

-- Prevent duplicate emails regardless of letter case.
CREATE UNIQUE INDEX "users_email_ci_key"
ON "users" (LOWER("email"));

-- Session expiration must be later than creation time.
ALTER TABLE "sessions"
ADD CONSTRAINT "sessions_expiry_check"
CHECK ("expires_at" > "created_at");

-- Session revocation cannot precede creation time.
ALTER TABLE "sessions"
ADD CONSTRAINT "sessions_revocation_check"
CHECK (
    "revoked_at" IS NULL
    OR "revoked_at" >= "created_at"
);


-- ==================================================
-- 2. SERVICE DESK
-- ==================================================

-- Attachment size must be greater than zero
-- and must not exceed 10 MiB.
ALTER TABLE "ticket_attachments"
ADD CONSTRAINT "ticket_attachments_size_check"
CHECK (
    "size_bytes" > 0
    AND "size_bytes" <= 10485760
);

-- Ticket closure must follow resolution.
ALTER TABLE "tickets"
ADD CONSTRAINT "tickets_closure_check"
CHECK (
    "closed_at" IS NULL
    OR (
        "resolved_at" IS NOT NULL
        AND "closed_at" >= "resolved_at"
    )
);

-- Assignment history must represent an actual change.
ALTER TABLE "ticket_assignments"
ADD CONSTRAINT "ticket_assignments_change_check"
CHECK (
    "previous_assignee_id"
    IS DISTINCT FROM
    "new_assignee_id"
);

-- Ticket status history must represent an actual change.
ALTER TABLE "ticket_status_histories"
ADD CONSTRAINT "ticket_status_histories_change_check"
CHECK (
    "previous_status"
    IS DISTINCT FROM
    "new_status"
);


-- ==================================================
-- 3. MAINTENANCE MANAGEMENT
-- ==================================================

-- Scheduled maintenance must have a valid time range.
ALTER TABLE "maintenance_schedules"
ADD CONSTRAINT "maintenance_schedules_time_check"
CHECK (
    "scheduled_end_at" > "scheduled_start_at"
);

-- Actual completion must follow actual start.
ALTER TABLE "maintenance_schedules"
ADD CONSTRAINT "maintenance_schedules_actual_time_check"
CHECK (
    "actual_end_at" IS NULL
    OR (
        "actual_start_at" IS NOT NULL
        AND "actual_end_at" >= "actual_start_at"
    )
);

-- Maintenance status history must represent a change.
ALTER TABLE "maintenance_status_histories"
ADD CONSTRAINT "maintenance_status_histories_change_check"
CHECK (
    "previous_status"
    IS DISTINCT FROM
    "new_status"
);


-- ==================================================
-- 4. PROJECT MANAGEMENT
-- ==================================================

-- Project progress must be between 0 and 100.
ALTER TABLE "projects"
ADD CONSTRAINT "projects_progress_check"
CHECK ("progress" BETWEEN 0 AND 100);

-- Historical project progress must also be valid.
ALTER TABLE "project_updates"
ADD CONSTRAINT "project_updates_progress_check"
CHECK ("progress" BETWEEN 0 AND 100);

-- Target completion cannot precede project start.
ALTER TABLE "projects"
ADD CONSTRAINT "projects_target_date_check"
CHECK (
    "started_at" IS NULL
    OR "target_end_at" IS NULL
    OR "target_end_at" >= "started_at"
);

-- Actual completion requires a valid start date.
ALTER TABLE "projects"
ADD CONSTRAINT "projects_completion_date_check"
CHECK (
    "completed_at" IS NULL
    OR (
        "started_at" IS NOT NULL
        AND "completed_at" >= "started_at"
    )
);


-- ==================================================
-- 5. DOCUMENTATION & KNOWLEDGE BASE
-- ==================================================

-- Only one published version per document.
CREATE UNIQUE INDEX "document_versions_single_published_key"
ON "document_versions" ("document_id")
WHERE "status" = 'PUBLISHED';

-- Published documents require publication metadata.
ALTER TABLE "document_versions"
ADD CONSTRAINT "document_versions_publication_check"
CHECK (
    "status" <> 'PUBLISHED'
    OR (
        "published_at" IS NOT NULL
        AND "published_by_id" IS NOT NULL
    )
);


-- ==================================================
-- 6. COMMUNICATION & NOTIFICATION
-- ==================================================

-- Delivery attempts cannot be negative.
ALTER TABLE "broadcast_recipients"
ADD CONSTRAINT "broadcast_recipients_attempt_count_check"
CHECK ("attempt_count" >= 0);

-- Campaign approval timestamp and approver
-- must be recorded together.
ALTER TABLE "broadcast_campaigns"
ADD CONSTRAINT "broadcast_campaigns_approval_check"
CHECK (
    (
        "approved_at" IS NULL
        AND "approved_by_id" IS NULL
    )
    OR (
        "approved_at" IS NOT NULL
        AND "approved_by_id" IS NOT NULL
    )
);