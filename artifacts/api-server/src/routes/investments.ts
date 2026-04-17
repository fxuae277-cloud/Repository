import { Router, type IRouter } from "express";
import { db, portfoliosTable, userInvestmentsTable, walletsTable, transactionsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/portfolios", async (_req, res) => {
  const rows = await db.select().from(portfoliosTable).orderBy(portfoliosTable.id);
  res.json(rows.map((r) => ({
    ...r,
    minInvestment: Number(r.minInvestment),
    maxInvestment: Number(r.maxInvestment),
  })));
});

router.get("/investments", async (_req, res) => {
  const rows = await db
    .select({
      id: userInvestmentsTable.id,
      portfolioId: userInvestmentsTable.portfolioId,
      portfolioName: portfoliosTable.name,
      portfolioIcon: portfoliosTable.icon,
      portfolioColor: portfoliosTable.color,
      amountInvested: userInvestmentsTable.amountInvested,
      currentValue: userInvestmentsTable.currentValue,
      expectedReturn: userInvestmentsTable.expectedReturn,
      status: userInvestmentsTable.status,
      investedAt: userInvestmentsTable.investedAt,
      maturesAt: userInvestmentsTable.maturesAt,
    })
    .from(userInvestmentsTable)
    .innerJoin(portfoliosTable, eq(userInvestmentsTable.portfolioId, portfoliosTable.id))
    .orderBy(desc(userInvestmentsTable.investedAt));

  res.json(rows.map((r) => ({
    ...r,
    amountInvested: Number(r.amountInvested),
    currentValue: Number(r.currentValue),
    investedAt: r.investedAt.toISOString(),
    maturesAt: r.maturesAt ? r.maturesAt.toISOString() : null,
  })));
});

router.post("/portfolios/:id/invest", async (req, res) => {
  const portfolioId = req.params.id;
  const amount = Number(req.body?.amount);
  if (!amount || amount <= 0) {
    res.status(400).json({ error: "Invalid amount" });
    return;
  }

  const [portfolio] = await db.select().from(portfoliosTable).where(eq(portfoliosTable.id, portfolioId));
  if (!portfolio) {
    res.status(404).json({ error: "Portfolio not found" });
    return;
  }

  if (amount < Number(portfolio.minInvestment) || amount > Number(portfolio.maxInvestment)) {
    res.status(400).json({ error: `Amount must be between ${portfolio.minInvestment} and ${portfolio.maxInvestment}` });
    return;
  }

  const [wallet] = await db.select().from(walletsTable).limit(1);
  if (!wallet || Number(wallet.cashBalance) < amount) {
    res.status(400).json({ error: "Insufficient balance" });
    return;
  }

  const expectedReturn = Math.floor((portfolio.expectedReturnMin + portfolio.expectedReturnMax) / 2);
  const maturesAt = portfolio.lockPeriodDays > 0
    ? new Date(Date.now() + portfolio.lockPeriodDays * 24 * 60 * 60 * 1000)
    : null;

  const [investment] = await db.insert(userInvestmentsTable).values({
    portfolioId,
    amountInvested: amount.toString(),
    currentValue: amount.toString(),
    expectedReturn,
    maturesAt,
  }).returning();

  await db.update(walletsTable)
    .set({
      cashBalance: (Number(wallet.cashBalance) - amount).toString(),
      investedBalance: (Number(wallet.investedBalance) + amount).toString(),
    })
    .where(eq(walletsTable.id, wallet.id));

  await db.insert(transactionsTable).values({
    type: "invest",
    description: `استثمار في ${portfolio.name}`,
    amount: (-amount).toString(),
  });

  res.status(201).json({
    ...investment,
    portfolioName: portfolio.name,
    portfolioIcon: portfolio.icon,
    portfolioColor: portfolio.color,
    amountInvested: Number(investment.amountInvested),
    currentValue: Number(investment.currentValue),
    investedAt: investment.investedAt.toISOString(),
    maturesAt: investment.maturesAt ? investment.maturesAt.toISOString() : null,
  });
});

export default router;
