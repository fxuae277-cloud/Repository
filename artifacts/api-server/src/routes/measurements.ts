import { Router, type IRouter } from "express";
import { db, measurementsTable } from "@workspace/db";
import {
  GetMeasurementsResponse,
  UpdateMeasurementsBody,
  UpdateMeasurementsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/measurements", async (_req, res): Promise<void> => {
  const all = await db.select().from(measurementsTable);
  if (all.length === 0) {
    const [row] = await db.insert(measurementsTable).values({
      chest: "98",
      waist: "82",
      hips: "96",
      arm: "32",
      thigh: "56",
      height: "165",
      weight: "60",
      sizeShirts: "M",
      sizeJeans: "32",
      sizeDresses: "EU 40",
      sizeShoes: "EU 38",
    }).returning();
    res.json(GetMeasurementsResponse.parse({
      ...row,
      chest: row.chest != null ? Number(row.chest) : null,
      waist: row.waist != null ? Number(row.waist) : null,
      hips: row.hips != null ? Number(row.hips) : null,
      arm: row.arm != null ? Number(row.arm) : null,
      thigh: row.thigh != null ? Number(row.thigh) : null,
      neck: row.neck != null ? Number(row.neck) : null,
      height: row.height != null ? Number(row.height) : null,
      weight: row.weight != null ? Number(row.weight) : null,
    }));
    return;
  }

  const m = all[0];
  res.json(GetMeasurementsResponse.parse({
    ...m,
    chest: m.chest != null ? Number(m.chest) : null,
    waist: m.waist != null ? Number(m.waist) : null,
    hips: m.hips != null ? Number(m.hips) : null,
    arm: m.arm != null ? Number(m.arm) : null,
    thigh: m.thigh != null ? Number(m.thigh) : null,
    neck: m.neck != null ? Number(m.neck) : null,
    height: m.height != null ? Number(m.height) : null,
    weight: m.weight != null ? Number(m.weight) : null,
  }));
});

router.put("/measurements", async (req, res): Promise<void> => {
  const parsed = UpdateMeasurementsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const all = await db.select().from(measurementsTable);
  let row;

  if (all.length === 0) {
    const updateData: Record<string, string | null> = {};
    for (const [k, v] of Object.entries(parsed.data)) {
      if (v != null) updateData[k] = String(v);
    }
    const result = await db.insert(measurementsTable).values(updateData).returning();
    row = result[0];
  } else {
    const updateData: Record<string, string | null> = {};
    for (const [k, v] of Object.entries(parsed.data)) {
      if (v != null) updateData[k] = String(v);
    }
    const { eq } = await import("drizzle-orm");
    const result = await db.update(measurementsTable).set(updateData).where(eq(measurementsTable.id, all[0].id)).returning();
    row = result[0];
  }

  res.json(UpdateMeasurementsResponse.parse({
    ...row,
    chest: row.chest != null ? Number(row.chest) : null,
    waist: row.waist != null ? Number(row.waist) : null,
    hips: row.hips != null ? Number(row.hips) : null,
    arm: row.arm != null ? Number(row.arm) : null,
    thigh: row.thigh != null ? Number(row.thigh) : null,
    neck: row.neck != null ? Number(row.neck) : null,
    height: row.height != null ? Number(row.height) : null,
    weight: row.weight != null ? Number(row.weight) : null,
  }));
});

export default router;
