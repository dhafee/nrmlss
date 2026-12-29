-- Drizzle export for an empty app schema. Public forms and app_access are managed separately.
CREATE TYPE "public"."biomarker_status" AS ENUM('good', 'steady', 'watch', 'caution', 'ready');
CREATE TYPE "public"."biomarker_type" AS ENUM('continuous', 'lab', 'derived');
CREATE TYPE "public"."care_share_status" AS ENUM('active', 'revoked', 'expired');
CREATE TYPE "public"."device_status" AS ENUM('paired', 'syncing', 'offline', 'unpaired');
CREATE TYPE "public"."insight_kind" AS ENUM('coach', 'recovery', 'labs', 'domain', 'alert');
CREATE TYPE "public"."insight_priority" AS ENUM('low', 'medium', 'high');
CREATE TYPE "public"."lab_order_status" AS ENUM('draft', 'scheduled', 'collected', 'processing', 'completed', 'cancelled');
CREATE TYPE "public"."lab_panel_availability" AS ENUM('available', 'waitlist', 'coming_soon');
CREATE TABLE "account" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"user_id" text NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp,
	"refresh_token_expires_at" timestamp,
	"scope" text,
	"password" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
CREATE TABLE "biomarker" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"short_name" text,
	"type" "biomarker_type" NOT NULL,
	"unit" text,
	"description" text,
	"why_it_matters" text,
	"loinc_code" text,
	"reference_low" real,
	"reference_high" real,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "biomarker_slug_unique" UNIQUE("slug")
);
CREATE TABLE "care_share" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"recipient_name" text,
	"recipient_email" text,
	"status" "care_share_status" DEFAULT 'active' NOT NULL,
	"token" text NOT NULL,
	"expires_at" timestamp,
	"last_accessed_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "care_share_token_unique" UNIQUE("token")
);
CREATE TABLE "daily_snapshot" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"device_id" text,
	"date" date NOT NULL,
	"readiness" real,
	"sleep_score" real,
	"resting_hr" real,
	"hrv_ms" real,
	"strain" real,
	"recovery_percent" real,
	"sleep_debt_minutes" integer,
	"stress_level" text,
	"primary_action_title" text,
	"primary_action_body" text,
	"summary" text,
	"meta" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
CREATE TABLE "device" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"product_sku" text NOT NULL,
	"name" text NOT NULL,
	"serial_number" text,
	"status" "device_status" DEFAULT 'paired' NOT NULL,
	"last_synced_at" timestamp,
	"firmware_version" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
CREATE TABLE "domain" (
	"id" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
CREATE TABLE "domain_biomarker" (
	"id" text PRIMARY KEY NOT NULL,
	"domain_id" text NOT NULL,
	"biomarker_id" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_key" boolean DEFAULT true NOT NULL
);
CREATE TABLE "domain_status" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"domain_id" text NOT NULL,
	"date" date NOT NULL,
	"status" "biomarker_status" NOT NULL,
	"summary" text,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
CREATE TABLE "insight" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"kind" "insight_kind" DEFAULT 'coach' NOT NULL,
	"priority" "insight_priority" DEFAULT 'medium' NOT NULL,
	"title" text NOT NULL,
	"body" text NOT NULL,
	"tag" text,
	"domain_id" text,
	"active_on" date NOT NULL,
	"is_dismissed" boolean DEFAULT false NOT NULL,
	"is_completed" boolean DEFAULT false NOT NULL,
	"meta" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
CREATE TABLE "lab_order" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"lab_panel_id" text NOT NULL,
	"status" "lab_order_status" DEFAULT 'draft' NOT NULL,
	"scheduled_for" timestamp,
	"collected_at" timestamp,
	"completed_at" timestamp,
	"collection_method" text,
	"partner_ref" text,
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
CREATE TABLE "lab_panel" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"biomarker_count" integer DEFAULT 0 NOT NULL,
	"availability" "lab_panel_availability" DEFAULT 'available' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "lab_panel_slug_unique" UNIQUE("slug")
);
CREATE TABLE "lab_panel_biomarker" (
	"id" text PRIMARY KEY NOT NULL,
	"lab_panel_id" text NOT NULL,
	"biomarker_id" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
CREATE TABLE "lab_result" (
	"id" text PRIMARY KEY NOT NULL,
	"lab_order_id" text NOT NULL,
	"user_id" text NOT NULL,
	"reported_at" timestamp NOT NULL,
	"summary" text,
	"raw_payload" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL
);
CREATE TABLE "lab_result_value" (
	"id" text PRIMARY KEY NOT NULL,
	"lab_result_id" text NOT NULL,
	"biomarker_id" text NOT NULL,
	"value_numeric" real,
	"value_text" text,
	"unit" text,
	"status" "biomarker_status",
	"reference_low" real,
	"reference_high" real,
	"flag" text
);
CREATE TABLE "metric_reading" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"device_id" text,
	"biomarker_id" text NOT NULL,
	"recorded_at" timestamp NOT NULL,
	"value_numeric" real,
	"value_text" text,
	"unit" text,
	"status" "biomarker_status",
	"source" text DEFAULT 'band' NOT NULL,
	"meta" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL
);
CREATE TABLE "nrml_conversation" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"turns" jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE "profile" (
	"user_id" text PRIMARY KEY NOT NULL,
	"display_name" text,
	"timezone" text DEFAULT 'America/Los_Angeles' NOT NULL,
	"date_of_birth" date,
	"sex_at_birth" text,
	"onboarding_completed" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
CREATE TABLE "session" (
	"id" text PRIMARY KEY NOT NULL,
	"expires_at" timestamp NOT NULL,
	"token" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"user_id" text NOT NULL,
	CONSTRAINT "session_token_unique" UNIQUE("token")
);
CREATE TABLE "timeline_event" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"occurred_at" timestamp NOT NULL,
	"title" text NOT NULL,
	"body" text,
	"kind" text DEFAULT 'recovery' NOT NULL,
	"meta" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL
);
CREATE TABLE "user" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "user_email_unique" UNIQUE("email")
);
CREATE TABLE "verification" (
	"id" text PRIMARY KEY NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
CREATE TABLE "nrml_vision_report" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"collected_on" date NOT NULL,
	"measurements" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE "account" ADD CONSTRAINT "account_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "care_share" ADD CONSTRAINT "care_share_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "daily_snapshot" ADD CONSTRAINT "daily_snapshot_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "daily_snapshot" ADD CONSTRAINT "daily_snapshot_device_id_device_id_fk" FOREIGN KEY ("device_id") REFERENCES "public"."device"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "device" ADD CONSTRAINT "device_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "domain_biomarker" ADD CONSTRAINT "domain_biomarker_domain_id_domain_id_fk" FOREIGN KEY ("domain_id") REFERENCES "public"."domain"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "domain_biomarker" ADD CONSTRAINT "domain_biomarker_biomarker_id_biomarker_id_fk" FOREIGN KEY ("biomarker_id") REFERENCES "public"."biomarker"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "domain_status" ADD CONSTRAINT "domain_status_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "domain_status" ADD CONSTRAINT "domain_status_domain_id_domain_id_fk" FOREIGN KEY ("domain_id") REFERENCES "public"."domain"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "insight" ADD CONSTRAINT "insight_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "insight" ADD CONSTRAINT "insight_domain_id_domain_id_fk" FOREIGN KEY ("domain_id") REFERENCES "public"."domain"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "lab_order" ADD CONSTRAINT "lab_order_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "lab_order" ADD CONSTRAINT "lab_order_lab_panel_id_lab_panel_id_fk" FOREIGN KEY ("lab_panel_id") REFERENCES "public"."lab_panel"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "lab_panel_biomarker" ADD CONSTRAINT "lab_panel_biomarker_lab_panel_id_lab_panel_id_fk" FOREIGN KEY ("lab_panel_id") REFERENCES "public"."lab_panel"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "lab_panel_biomarker" ADD CONSTRAINT "lab_panel_biomarker_biomarker_id_biomarker_id_fk" FOREIGN KEY ("biomarker_id") REFERENCES "public"."biomarker"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "lab_result" ADD CONSTRAINT "lab_result_lab_order_id_lab_order_id_fk" FOREIGN KEY ("lab_order_id") REFERENCES "public"."lab_order"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "lab_result" ADD CONSTRAINT "lab_result_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "lab_result_value" ADD CONSTRAINT "lab_result_value_lab_result_id_lab_result_id_fk" FOREIGN KEY ("lab_result_id") REFERENCES "public"."lab_result"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "lab_result_value" ADD CONSTRAINT "lab_result_value_biomarker_id_biomarker_id_fk" FOREIGN KEY ("biomarker_id") REFERENCES "public"."biomarker"("id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "metric_reading" ADD CONSTRAINT "metric_reading_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "metric_reading" ADD CONSTRAINT "metric_reading_device_id_device_id_fk" FOREIGN KEY ("device_id") REFERENCES "public"."device"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "metric_reading" ADD CONSTRAINT "metric_reading_biomarker_id_biomarker_id_fk" FOREIGN KEY ("biomarker_id") REFERENCES "public"."biomarker"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "nrml_conversation" ADD CONSTRAINT "nrml_conversation_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "profile" ADD CONSTRAINT "profile_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "session" ADD CONSTRAINT "session_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "timeline_event" ADD CONSTRAINT "timeline_event_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "nrml_vision_report" ADD CONSTRAINT "nrml_vision_report_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;
CREATE INDEX "account_userId_idx" ON "account" USING btree ("user_id");
CREATE INDEX "biomarker_type_idx" ON "biomarker" USING btree ("type");
CREATE INDEX "care_share_user_idx" ON "care_share" USING btree ("user_id");
CREATE UNIQUE INDEX "daily_snapshot_user_date_uidx" ON "daily_snapshot" USING btree ("user_id","date");
CREATE INDEX "daily_snapshot_user_idx" ON "daily_snapshot" USING btree ("user_id");
CREATE INDEX "device_userId_idx" ON "device" USING btree ("user_id");
CREATE UNIQUE INDEX "device_serial_uidx" ON "device" USING btree ("serial_number");
CREATE UNIQUE INDEX "domain_biomarker_uidx" ON "domain_biomarker" USING btree ("domain_id","biomarker_id");
CREATE INDEX "domain_biomarker_domain_idx" ON "domain_biomarker" USING btree ("domain_id");
CREATE UNIQUE INDEX "domain_status_user_domain_date_uidx" ON "domain_status" USING btree ("user_id","domain_id","date");
CREATE INDEX "insight_user_date_idx" ON "insight" USING btree ("user_id","active_on");
CREATE INDEX "insight_kind_idx" ON "insight" USING btree ("kind");
CREATE INDEX "lab_order_user_idx" ON "lab_order" USING btree ("user_id");
CREATE INDEX "lab_order_status_idx" ON "lab_order" USING btree ("status");
CREATE UNIQUE INDEX "lab_panel_biomarker_uidx" ON "lab_panel_biomarker" USING btree ("lab_panel_id","biomarker_id");
CREATE INDEX "lab_result_user_idx" ON "lab_result" USING btree ("user_id");
CREATE INDEX "lab_result_value_result_idx" ON "lab_result_value" USING btree ("lab_result_id");
CREATE UNIQUE INDEX "lab_result_value_uidx" ON "lab_result_value" USING btree ("lab_result_id","biomarker_id");
CREATE INDEX "metric_reading_user_time_idx" ON "metric_reading" USING btree ("user_id","recorded_at");
CREATE INDEX "metric_reading_biomarker_idx" ON "metric_reading" USING btree ("user_id","biomarker_id","recorded_at");
CREATE INDEX "nrml_conversation_user_idx" ON "nrml_conversation" USING btree ("user_id","updated_at");
CREATE INDEX "session_userId_idx" ON "session" USING btree ("user_id");
CREATE INDEX "timeline_event_user_time_idx" ON "timeline_event" USING btree ("user_id","occurred_at");
CREATE INDEX "verification_identifier_idx" ON "verification" USING btree ("identifier");
CREATE INDEX "vision_report_user_date_idx" ON "nrml_vision_report" USING btree ("user_id","collected_on");
