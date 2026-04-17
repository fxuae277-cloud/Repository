import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";

export const loyaltyTransactionsTable = pgTable("loyalty_transactions", {
  id: serial("id").primaryKey(),
  action: text("action").notNull(),
  actionAr: text("action_ar").notNull(),
  points: integer("points").notNull(),
  direction: text("direction").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const referralsTable = pgTable("referrals", {
  id: serial("id").primaryKey(),
  referrerCode: text("referrer_code").notNull(),
  referredName: text("referred_name").notNull(),
  status: text("status").notNull().default("signed_up"),
  pointsAwarded: integer("points_awarded").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type LoyaltyTransaction = typeof loyaltyTransactionsTable.$inferSelect;
export type Referral = typeof referralsTable.$inferSelect;
