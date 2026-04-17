import { Router, type IRouter } from "express";
import { db, walletsTable, referralsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const router: IRouter = Router();

function generateCode() {
  return "SL-" + Math.random().toString(36).substring(2, 8).toUpperCase();
}

router.get("/referrals", async (_req, res) => {
  let [wallet] = await db.select().from(walletsTable).limit(1);
  if (!wallet) {
    [wallet] = await db.insert(walletsTable).values({}).returning();
  }

  let code = wallet.referralCode;
  if (!code) {
    code = generateCode();
    await db.update(walletsTable).set({ referralCode: code }).where(eq(walletsTable.id, wallet.id));
  }

  const history = await db.select().from(referralsTable).where(eq(referralsTable.referrerCode, code)).orderBy(desc(referralsTable.createdAt));

  const totalPoints = history.reduce((sum, r) => sum + r.pointsAwarded, 0);

  res.json({
    code,
    link: `https://styleloop.app/ref/${code}`,
    totalReferrals: history.length,
    totalPointsEarned: totalPoints,
    history: history.map((h) => ({ ...h, createdAt: h.createdAt.toISOString() })),
  });
});

export default router;
