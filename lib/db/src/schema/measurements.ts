import { pgTable, text, serial, timestamp, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const measurementsTable = pgTable("measurements", {
  id: serial("id").primaryKey(),
  chest: numeric("chest", { precision: 5, scale: 2 }),
  waist: numeric("waist", { precision: 5, scale: 2 }),
  hips: numeric("hips", { precision: 5, scale: 2 }),
  arm: numeric("arm", { precision: 5, scale: 2 }),
  thigh: numeric("thigh", { precision: 5, scale: 2 }),
  neck: numeric("neck", { precision: 5, scale: 2 }),
  height: numeric("height", { precision: 5, scale: 2 }),
  weight: numeric("weight", { precision: 5, scale: 2 }),
  sizeShirts: text("size_shirts"),
  sizeJeans: text("size_jeans"),
  sizeDresses: text("size_dresses"),
  sizeShoes: text("size_shoes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertMeasurementsSchema = createInsertSchema(measurementsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertMeasurements = z.infer<typeof insertMeasurementsSchema>;
export type Measurements = typeof measurementsTable.$inferSelect;
