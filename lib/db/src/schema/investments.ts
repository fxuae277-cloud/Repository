import { pgTable, text, serial, timestamp, numeric, integer, boolean } from "drizzle-orm/pg-core";

export const portfoliosTable = pgTable("portfolios", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  nameEn: text("name_en").notNull(),
  icon: text("icon").notNull(),
  color: text("color").notNull(),
  targetAudience: text("target_audience").notNull(),
  description: text("description").notNull(),
  expectedReturnMin: integer("expected_return_min").notNull(),
  expectedReturnMax: integer("expected_return_max").notNull(),
  returnUnit: text("return_unit").notNull().default("percent_annually"),
  minInvestment: numeric("min_investment", { precision: 10, scale: 2 }).notNull(),
  maxInvestment: numeric("max_investment", { precision: 10, scale: 2 }).notNull(),
  lockPeriodDays: integer("lock_period_days").notNull().default(0),
  riskLevel: text("risk_level").notNull(),
  riskLevelAr: text("risk_level_ar").notNull(),
  maxContributors: integer("max_contributors").notNull().default(500),
  currentContributors: integer("current_contributors").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
});

export const userInvestmentsTable = pgTable("user_investments", {
  id: serial("id").primaryKey(),
  portfolioId: text("portfolio_id").notNull().references(() => portfoliosTable.id),
  amountInvested: numeric("amount_invested", { precision: 10, scale: 2 }).notNull(),
  currentValue: numeric("current_value", { precision: 10, scale: 2 }).notNull(),
  expectedReturn: integer("expected_return").notNull(),
  status: text("status").notNull().default("active"),
  investedAt: timestamp("invested_at", { withTimezone: true }).notNull().defaultNow(),
  maturesAt: timestamp("matures_at", { withTimezone: true }),
});

export type Portfolio = typeof portfoliosTable.$inferSelect;
export type UserInvestment = typeof userInvestmentsTable.$inferSelect;
