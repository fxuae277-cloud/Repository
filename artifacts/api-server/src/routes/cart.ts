import { Router, type IRouter } from "express";
import { db, cartItemsTable, productsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  AddToCartBody,
  GetCartResponse,
  RemoveFromCartParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

const buildCartResponse = async () => {
  const items = await db.select().from(cartItemsTable);
  const total = items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
  return GetCartResponse.parse({
    items: items.map(i => ({
      ...i,
      price: Number(i.price),
    })),
    total,
  });
};

router.get("/cart", async (_req, res): Promise<void> => {
  res.json(await buildCartResponse());
});

router.post("/cart", async (req, res): Promise<void> => {
  const parsed = AddToCartBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, parsed.data.productId));
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  const existing = await db.select().from(cartItemsTable).where(eq(cartItemsTable.productId, parsed.data.productId));
  if (existing.length > 0) {
    await db.update(cartItemsTable)
      .set({ quantity: existing[0].quantity + (parsed.data.quantity ?? 1) })
      .where(eq(cartItemsTable.productId, parsed.data.productId));
  } else {
    await db.insert(cartItemsTable).values({
      productId: product.id,
      productName: product.name,
      productNameAr: product.nameAr,
      brand: product.brand,
      price: product.price,
      size: product.size,
      imageUrl: product.imageUrl,
      quantity: parsed.data.quantity ?? 1,
    });
  }

  res.json(await buildCartResponse());
});

router.delete("/cart/:productId", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.productId) ? req.params.productId[0] : req.params.productId;
  const productId = parseInt(raw, 10);
  if (isNaN(productId)) {
    res.status(400).json({ error: "Invalid product id" });
    return;
  }

  await db.delete(cartItemsTable).where(eq(cartItemsTable.productId, productId));
  res.json(await buildCartResponse());
});

export default router;
