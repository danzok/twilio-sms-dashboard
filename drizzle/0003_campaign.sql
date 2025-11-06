CREATE TABLE IF NOT EXISTS "campaign" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"message" text NOT NULL,
	"target_states" text NOT NULL,
	"total_recipients" integer NOT NULL,
	"sent_count" integer DEFAULT 0 NOT NULL,
	"failed_count" integer DEFAULT 0 NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"scheduled_at" timestamp,
	"sent_at" timestamp,
	"completed_at" timestamp,
	"created_by" text NOT NULL,
	"results" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "campaign_message" (
	"id" text PRIMARY KEY NOT NULL,
	"campaign_id" text NOT NULL,
	"customer_id" text NOT NULL,
	"phone_number" text NOT NULL,
	"message" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"twilio_sid" text,
	"error_message" text,
	"sent_at" timestamp,
	"delivered_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "campaign_message_campaign_id_campaign_id_fk" FOREIGN KEY ("campaign_id") REFERENCES "campaign" ("id") ON DELETE cascade ON UPDATE no action,
	CONSTRAINT "campaign_message_customer_id_customer_id_fk" FOREIGN KEY ("customer_id") REFERENCES "customer" ("id") ON DELETE cascade ON UPDATE no action
);

--> CREATE INDEX IF NOT EXISTS "campaign_status_idx" ON "campaign" ("status");
--> CREATE INDEX IF NOT EXISTS "campaign_created_by_idx" ON "campaign" ("created_by");
--> CREATE INDEX IF NOT EXISTS "campaign_message_campaign_id_idx" ON "campaign_message" ("campaign_id");
--> CREATE INDEX IF NOT EXISTS "campaign_message_status_idx" ON "campaign_message" ("status");