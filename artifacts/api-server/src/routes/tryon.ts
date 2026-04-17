import { Router, type IRouter } from "express";
import { db, tryOnSessionsTable, productsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateTryOnBody,
  GetTryOnHistoryResponse,
  GetTryOnHistoryResponseItem,
  GetTryOnSessionParams,
  GetTryOnSessionResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/tryon", async (req, res): Promise<void> => {
  const parsed = CreateTryOnBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, parsed.data.productId));
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  const matchPercent = 95 + Math.floor(Math.random() * 5);

  const [session] = await db.insert(tryOnSessionsTable).values({
    productId: product.id,
    productName: product.name,
    productBrand: product.brand,
    matchPercent: String(matchPercent),
    status: "completed",
  }).returning();

  res.status(201).json(GetTryOnSessionResponse.parse({
    ...session,
    matchPercent: Number(session.matchPercent),
    resultImageUrl: session.resultImageUrl ?? null,
    createdAt: session.createdAt.toISOString(),
  }));
});

router.get("/tryon/history", async (_req, res): Promise<void> => {
  const sessions = await db.select().from(tryOnSessionsTable).orderBy(tryOnSessionsTable.createdAt);
  res.json(GetTryOnHistoryResponse.parse(sessions.map(s => ({
    ...s,
    matchPercent: Number(s.matchPercent),
    resultImageUrl: s.resultImageUrl ?? null,
    createdAt: s.createdAt.toISOString(),
  }))));
});

router.get("/tryon/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid session id" });
    return;
  }

  const [session] = await db.select().from(tryOnSessionsTable).where(eq(tryOnSessionsTable.id, id));
  if (!session) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  res.json(GetTryOnSessionResponse.parse({
    ...session,
    matchPercent: Number(session.matchPercent),
    resultImageUrl: session.resultImageUrl ?? null,
    createdAt: session.createdAt.toISOString(),
  }));
});

export default router;
