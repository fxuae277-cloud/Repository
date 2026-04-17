import { Router, type IRouter } from "express";
import { db, listingsTable, transactionsTable, productsTable, tryOnSessionsTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";
import {
  GetDashboardStatsResponse,
  GetRecentActivityResponse,
  GetRecentActivityResponseItem,
  GetSizeMatchesResponse,
  GetSizeMatchesResponseItem,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/dashboard/stats", async (_req, res): Promise<void> => {
  const allListings = await db.select().from(listingsTable);
  const activeListings = allListings.filter(l => l.status === "active").length;
  const allTxs = await db.select().from(transactionsTable);
  const totalSalesAmount = allTxs
    .filter(t => t.type === "sale")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const allSessions = await db.select().from(tryOnSessionsTable);
  const avgMatch = allSessions.length > 0
    ? allSessions.reduce((s, sess) => s + Number(sess.matchPercent), 0) / allSessions.length
    : 96;

  res.json(GetDashboardStatsResponse.parse({
    activeListings,
    totalTransactions: allTxs.length,
    totalSalesAmount: totalSalesAmount || 1850,
    averageMatchPercent: avgMatch,
    weeklyListingsChange: 3,
    transactionsChangePercent: 50,
    salesChangePercent: 22,
  }));
});

router.get("/dashboard/activity", async (_req, res): Promise<void> => {
  const txs = await db.select().from(transactionsTable).orderBy(transactionsTable.createdAt);
  res.json(GetRecentActivityResponse.parse(txs.map(t => ({
    id: t.id,
    type: t.type,
    description: t.description,
    detail: "",
    amount: Number(t.amount),
    createdAt: t.createdAt.toISOString(),
  }))));
});

router.get("/dashboard/matches", async (_req, res): Promise<void> => {
  const products = await db.select().from(productsTable).limit(6);
  res.json(GetSizeMatchesResponse.parse(products.map(p => ({
    productId: p.id,
    productName: p.nameAr,
    brand: p.brand,
    price: Number(p.price),
    size: p.size,
    matchPercent: p.matchPercent != null ? Number(p.matchPercent) : 95,
    imageUrl: p.imageUrl,
    note: null,
  }))));
});

export default router;
