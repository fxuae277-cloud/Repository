import { Router, type IRouter } from "express";
import { db, walletsTable, loyaltyTransactionsTable, transactionsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const LEVELS = [
  { id: "bronze", name: "عضو فضولي", icon: "🥉", minPoints: 0, maxPoints: 500 },
  { id: "silver", name: "عضو نشط", icon: "🥈", minPoints: 501, maxPoints: 2000 },
  { id: "gold", name: "عضو مميز", icon: "🥇", minPoints: 2001, maxPoints: 5000 },
  { id: "vip", name: "عضو VIP", icon: "💎", minPoints: 5001, maxPoints: null as number | null },
];

function levelForPoints(points: number) {
  for (const lvl of LEVELS) {
    if (points >= lvl.minPoints && (lvl.maxPoints === null || points <= lvl.maxPoints)) {
      return lvl;
    }
  }
  return LEVELS[0];
}

function nextLevelFor(level: typeof LEVELS[number]) {
  const idx = LEVELS.findIndex((l) => l.id === level.id);
  return idx >= 0 && idx < LEVELS.length - 1 ? LEVELS[idx + 1] : null;
}

const router: IRouter = Router();

router.get("/loyalty", async (_req, res) => {
  let [wallet] = await db.select().from(walletsTable).limit(1);
  if (!wallet) {
    [wallet] = await db.insert(walletsTable).values({}).returning();
  }

  const points = wallet.loyaltyPoints;
  const level = levelForPoints(points);
  const next = nextLevelFor(level);
  const progressToNext = next ? Math.min(100, Math.floor(((points - level.minPoints) / (next.minPoints - level.minPoints)) * 100)) : 100;

  const history = await db.select().from(loyaltyTransactionsTable).orderBy(desc(loyaltyTransactionsTable.createdAt)).limit(20);

  res.json({
    points,
    level,
    nextLevel: next,
    progressToNext,
    history: history.map((h) => ({ ...h, createdAt: h.createdAt.toISOString() })),
    levels: LEVELS,
  });
});

router.post("/loyalty/convert", async (req, res) => {
  const points = Number(req.body?.points);
  if (!points || points < 100 || points % 100 !== 0) {
    res.status(400).json({ error: "Points must be a positive multiple of 100" });
    return;
  }

  const [wallet] = await db.select().from(walletsTable).limit(1);
  if (!wallet || wallet.loyaltyPoints < points) {
    res.status(400).json({ error: "Insufficient points" });
    return;
  }

  const cashGained = (points / 100) * 0.5;

  await db.update(walletsTable).set({
    loyaltyPoints: wallet.loyaltyPoints - points,
    cashBalance: (Number(wallet.cashBalance) + cashGained).toString(),
  }).where(eq(walletsTable.id, wallet.id));

  await db.insert(loyaltyTransactionsTable).values({
    action: "points_to_cash",
    actionAr: "تحويل نقاط لرصيد",
    points: -points,
    direction: "out",
  });

  await db.insert(transactionsTable).values({
    type: "points_to_cash",
    description: `تحويل ${points} نقطة إلى رصيد نقدي`,
    amount: cashGained.toString(),
  });

  const newPoints = wallet.loyaltyPoints - points;
  const level = levelForPoints(newPoints);
  const next = nextLevelFor(level);
  const progressToNext = next ? Math.min(100, Math.floor(((newPoints - level.minPoints) / (next.minPoints - level.minPoints)) * 100)) : 100;
  const history = await db.select().from(loyaltyTransactionsTable).orderBy(desc(loyaltyTransactionsTable.createdAt)).limit(20);

  res.json({
    points: newPoints,
    level,
    nextLevel: next,
    progressToNext,
    history: history.map((h) => ({ ...h, createdAt: h.createdAt.toISOString() })),
    levels: LEVELS,
  });
});

export default router;
