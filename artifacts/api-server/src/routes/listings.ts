import { Router, type IRouter } from "express";
import { db, listingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateListingBody,
  GetListingParams,
  GetListingResponse,
  ListMyListingsResponse,
  UpdateListingParams,
  UpdateListingBody,
  UpdateListingResponse,
  DeleteListingParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

const toListingJson = (l: typeof listingsTable.$inferSelect) => ({
  ...l,
  suggestedPrice: Number(l.suggestedPrice),
  sellerEarnings: Number(l.sellerEarnings),
  bonusAmount: Number(l.bonusAmount),
  createdAt: l.createdAt.toISOString(),
});

router.get("/listings", async (_req, res): Promise<void> => {
  const listings = await db.select().from(listingsTable);
  res.json(ListMyListingsResponse.parse(listings.map(toListingJson)));
});

router.post("/listings", async (req, res): Promise<void> => {
  const parsed = CreateListingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const price = parsed.data.suggestedPrice;
  const sellerEarnings = price * 0.8;
  const bonusAmount = price * 0.1;

  const [listing] = await db.insert(listingsTable).values({
    ...parsed.data,
    suggestedPrice: String(price),
    sellerEarnings: String(sellerEarnings),
    bonusAmount: String(bonusAmount),
    status: "active",
  }).returning();

  res.status(201).json(GetListingResponse.parse(toListingJson(listing)));
});

router.get("/listings/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid listing id" });
    return;
  }

  const [listing] = await db.select().from(listingsTable).where(eq(listingsTable.id, id));
  if (!listing) {
    res.status(404).json({ error: "Listing not found" });
    return;
  }

  res.json(GetListingResponse.parse(toListingJson(listing)));
});

router.patch("/listings/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid listing id" });
    return;
  }

  const parsed = UpdateListingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [listing] = await db.update(listingsTable)
    .set(parsed.data as Record<string, string>)
    .where(eq(listingsTable.id, id))
    .returning();

  if (!listing) {
    res.status(404).json({ error: "Listing not found" });
    return;
  }

  res.json(UpdateListingResponse.parse(toListingJson(listing)));
});

router.delete("/listings/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid listing id" });
    return;
  }

  await db.delete(listingsTable).where(eq(listingsTable.id, id));
  res.sendStatus(204);
});

export default router;
