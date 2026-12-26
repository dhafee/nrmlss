import { and, desc, eq, isNotNull, isNull } from "drizzle-orm";
import { labOrder, labResult, labResultValue, visionReport } from "./schema.js";
import { canonicalUnit, reviewedReport } from "../lib/vision.mjs";

const fields = { id: visionReport.id, date: visionReport.date, rows: visionReport.rows };

export async function readVisionHistory(db, userId) {
  const imports = await db.select(fields).from(visionReport)
    .where(eq(visionReport.userId, userId)).orderBy(desc(visionReport.createdAt));
  // Use the draw date, not the order or publication date. Only unambiguous
  // numeric results from this member's own completed orders are comparable.
  const results = await db.select({
    id: labResult.id, collected: labOrder.collectedAt,
    low: labResultValue.referenceLow, high: labResultValue.referenceHigh,
    marker: labResultValue.biomarkerId, value: labResultValue.valueNumeric, unit: labResultValue.unit,
  }).from(labResult)
    .innerJoin(labOrder, eq(labOrder.id, labResult.labOrderId))
    .innerJoin(labResultValue, eq(labResultValue.labResultId, labResult.id))
    .where(and(
      eq(labResult.userId, userId), eq(labOrder.userId, userId), eq(labOrder.status, "completed"),
      isNotNull(labOrder.collectedAt), isNotNull(labResultValue.valueNumeric), isNull(labResultValue.valueText),
    ));
  const orders = new Map();
  for (const result of results) {
    const unit = canonicalUnit(result.marker, result.unit);
    if (!unit || !Number.isFinite(result.value)) continue;
    const date = result.collected.toISOString().slice(0, 10);
    if (!orders.has(result.id)) orders.set(result.id, { id: result.id, ordered: true, date, rows: [] });
    const reference = result.low != null && result.high != null ? result.low + "–" + result.high
      : result.low != null ? "≥" + result.low : result.high != null ? "≤" + result.high : "";
    orders.get(result.id).rows.push({ reference, id: result.marker, value: String(result.value), unit, page: null });
  }
  return [...imports, ...orders.values()].sort((a, b) => b.date.localeCompare(a.date));
}

export async function insertVisionReport(db, userId, input) {
  const report = reviewedReport(input);
  if (!report) return null;
  const [saved] = await db.insert(visionReport)
    .values({ ...report, id: crypto.randomUUID(), userId }).returning(fields);
  return saved;
}

export async function deleteVisionReport(db, userId, id) {
  const removed = await db.delete(visionReport)
    .where(and(eq(visionReport.userId, userId), eq(visionReport.id, id)))
    .returning({ id: visionReport.id });
  return removed.length === 1;
}
