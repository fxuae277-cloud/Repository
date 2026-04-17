import { Router, type IRouter } from "express";
import { db, walletsTable, transactionsTable } from "@workspace/db";
import {
  GetWalletResponse,
  GetTransactionsResponse,
  GetTransactionsResponseItem,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/wallet", async (_req, res): Promise<void> => {
  const all = await db.select().from(walletsTable);
  if (all.length === 0) {
    const [wallet] = await db.insert(walletsTable).values({}).returning();
    res.json(GetWalletResponse.parse({
      ...wallet,
      totalBalance: Number(wallet.cashBalance) + Number(wallet.internalBalance) + Number(wallet.bonusBalance),
      cashBalance: Number(wallet.cashBalance),
      internalBalance: Number(wallet.internalBalance),
      bonusBalance: Number(wallet.bonusBalance),
    }));
    return;
  }

  const w = all[0];
  res.json(GetWalletResponse.parse({
    ...w,
    totalBalance: Number(w.cashBalance) + Number(w.internalBalance) + Number(w.bonusBalance),
    cashBalance: Number(w.cashBalance),
    internalBalance: Number(w.internalBalance),
    bonusBalance: Number(w.bonusBalance),
  }));
});

router.get("/wallet/transactions", async (_req, res): Promise<void> => {
  const txs = await db.select().from(transactionsTable).orderBy(transactionsTable.createdAt);
  res.json(GetTransactionsResponse.parse(txs.map(t => ({
    ...t,
    amount: Number(t.amount),
    createdAt: t.createdAt.toISOString(),
  }))));
});

export default router;
