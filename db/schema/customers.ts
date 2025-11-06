import { pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const customer = pgTable("customer", {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email"),
    phone: text("phone").notNull().unique(),
    state: text("state").notNull(),
    tags: text("tags"), // JSON array of tags
    lastContacted: timestamp("last_contacted"),
    createdAt: timestamp("created_at")
        .$defaultFn(() => new Date())
        .notNull(),
    updatedAt: timestamp("updated_at")
        .$defaultFn(() => new Date())
        .notNull(),
});