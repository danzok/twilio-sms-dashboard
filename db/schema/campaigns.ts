import { pgTable, text, timestamp, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { customer } from "./customers";

export const campaign = pgTable("campaign", {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    message: text("message").notNull(),
    targetStates: text("target_states").notNull(), // JSON array of state codes
    totalRecipients: integer("total_recipients").notNull(),
    sentCount: integer("sent_count").default(0).notNull(),
    failedCount: integer("failed_count").default(0).notNull(),
    status: text("status").default("draft").notNull(), // draft, scheduled, sending, completed, failed
    scheduledAt: timestamp("scheduled_at"),
    sentAt: timestamp("sent_at"),
    completedAt: timestamp("completed_at"),
    createdBy: text("created_by").notNull(),
    results: jsonb("results"), // Detailed results as JSON
    createdAt: timestamp("created_at")
        .$defaultFn(() => new Date())
        .notNull(),
    updatedAt: timestamp("updated_at")
        .$defaultFn(() => new Date())
        .notNull(),
});

export const campaignMessage = pgTable("campaign_message", {
    id: text("id").primaryKey(),
    campaignId: text("campaign_id").notNull().references(() => campaign.id, { onDelete: "cascade" }),
    customerId: text("customer_id").notNull().references(() => customer.id, { onDelete: "cascade" }),
    phoneNumber: text("phone_number").notNull(),
    message: text("message").notNull(),
    status: text("status").default("pending").notNull(), // pending, sent, failed, delivered
    twilioSid: text("twilio_sid"),
    errorMessage: text("error_message"),
    sentAt: timestamp("sent_at"),
    deliveredAt: timestamp("delivered_at"),
    createdAt: timestamp("created_at")
        .$defaultFn(() => new Date())
        .notNull(),
    updatedAt: timestamp("updated_at")
        .$defaultFn(() => new Date())
        .notNull(),
});