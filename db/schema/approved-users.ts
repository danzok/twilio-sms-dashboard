import { pgTable, text, timestamp, boolean } from "drizzle-orm/pg-core";

export const approvedUser = pgTable("approved_user", {
    id: text("id").primaryKey(),
    email: text("email").notNull().unique(),
    name: text("name").notNull(),
    role: text("role").default("user").notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at")
        .$defaultFn(() => new Date())
        .notNull(),
    updatedAt: timestamp("updated_at")
        .$defaultFn(() => new Date())
        .notNull(),
});