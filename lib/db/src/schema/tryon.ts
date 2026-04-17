import { pgTable, text, serial, timestamp, numeric, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const tryOnSessionsTable = pgTable("try_on_sessions", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").notNull(),
  productName: text("product_name").notNull(),
  productBrand: text("product_brand").notNull(),
  resultImageUrl: text("result_image_url"),
  matchPercent: numeric("match_percent", { precision: 5, scale: 2 }).notNull().default("95"),
  status: text("status").notNull().default("completed"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertTryOnSessionSchema = createInsertSchema(tryOnSessionsTable).omit({ id: true, createdAt: true });
export type InsertTryOnSession = z.infer<typeof insertTryOnSessionSchema>;
export type TryOnSession = typeof tryOnSessionsTable.$inferSelect;
