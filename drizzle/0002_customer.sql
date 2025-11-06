CREATE TABLE IF NOT EXISTS "customer" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text,
	"phone" text NOT NULL,
	"state" text NOT NULL,
	"tags" text,
	"last_contacted" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> CREATE INDEX IF NOT EXISTS "customer_phone_idx" ON "customer" ("phone");
--> CREATE INDEX IF NOT EXISTS "customer_state_idx" ON "customer" ("state");