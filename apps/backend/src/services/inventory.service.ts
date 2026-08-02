import { prisma } from "../config/db";

export class InventoryError extends Error {
  constructor(message: string, public statusCode = 400) { super(message); }
}

// Apportions freight + customs across PO line items proportional to their USD value,
// converts to ETB using the PO's locked exchange rate, and receives stock.
export async function receiveShipment(shipmentId: number, warehouseId: number, actorId: number) {
  const shipment = await prisma.shipment.findUniqueOrThrow({
    where: { id: shipmentId },
    include: {
      customsClearance: true,
      purchaseOrder: { include: { items: { include: { product: true } } } },
    },
  });

  if (!shipment.customsClearance || shipment.customsClearance.status !== "cleared") {
    throw new InventoryError("Cannot receive stock before customs clearance", 422);
  }

  const po = shipment.purchaseOrder;
  const rate = Number(po.exchangeRateUsed);
  const totalPoValueUsd = po.items.reduce((sum, i) => sum + i.quantity * Number(i.unitPriceUsd), 0);
  const totalExtraCostsEtb =
    Number(shipment.customsClearance.importTaxEtb) + Number(shipment.customsClearance.additionalCostsEtb);

  const results = [];

  for (const item of po.items) {
    const lineValueUsd = item.quantity * Number(item.unitPriceUsd);
    const shareOfExtraCosts = totalPoValueUsd > 0 ? (lineValueUsd / totalPoValueUsd) * totalExtraCostsEtb : 0;

    const baseUnitCostEtb = Number(item.unitPriceUsd) * rate;
    const extraCostPerUnitEtb = shareOfExtraCosts / item.quantity;
    const landedUnitCostEtb = baseUnitCostEtb + extraCostPerUnitEtb;

    const result = await receiveIntoInventory({
      productId: item.productId,
      warehouseId,
      quantity: item.quantity,
      unitCostEtb: landedUnitCostEtb,
      referenceType: "Shipment",
      referenceId: shipmentId,
      actorId,
    });
    results.push(result);
  }

  await prisma.shipment.update({ where: { id: shipmentId }, data: { status: "delivered" } });
  await prisma.purchaseOrder.update({ where: { id: po.id }, data: { status: "closed" } });

  return results;
}

// Weighted-average blend: new landed cost = (existing value + incoming value) / total quantity
async function receiveIntoInventory(input: {
  productId: number; warehouseId: number; quantity: number;
  unitCostEtb: number; referenceType: string; referenceId: number; actorId: number;
}) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.inventory.findUnique({
      where: { productId_warehouseId: { productId: input.productId, warehouseId: input.warehouseId } },
    });

    const existingValue = existing ? existing.quantity * Number(existing.landedUnitCostEtb) : 0;
    const incomingValue = input.quantity * input.unitCostEtb;
    const newQuantity = (existing?.quantity ?? 0) + input.quantity;
    const newLandedCost = newQuantity > 0 ? (existingValue + incomingValue) / newQuantity : 0;

    const inventory = await tx.inventory.upsert({
      where: { productId_warehouseId: { productId: input.productId, warehouseId: input.warehouseId } },
      update: { quantity: newQuantity, landedUnitCostEtb: newLandedCost },
      create: {
        productId: input.productId, warehouseId: input.warehouseId,
        quantity: input.quantity, landedUnitCostEtb: input.unitCostEtb,
      },
    });

    await tx.inventoryTransaction.create({
      data: {
        inventoryId: inventory.id, type: "stock_in", quantity: input.quantity,
        unitCostEtb: input.unitCostEtb, referenceType: input.referenceType,
        referenceId: input.referenceId, actorId: input.actorId,
      },
    });

    return inventory;
  });
}

// Used by Sales — decrements stock. NOTE (see docs/known-gaps.md #1): unitCostEtb
// is not yet snapshotted here, which limits per-sale margin reporting in Phase 8.
export async function stockOut(input: {
  productId: number; warehouseId: number; quantity: number;
  referenceType: string; referenceId: number; actorId: number;
}) {
  return prisma.$transaction(async (tx) => {
    const inventory = await tx.inventory.findUnique({
      where: { productId_warehouseId: { productId: input.productId, warehouseId: input.warehouseId } },
    });
    if (!inventory || inventory.quantity < input.quantity) {
      throw new InventoryError("Insufficient stock", 422);
    }

    const updated = await tx.inventory.update({
      where: { id: inventory.id },
      data: { quantity: { decrement: input.quantity } },
    });

    await tx.inventoryTransaction.create({
      data: {
        inventoryId: inventory.id, type: "stock_out", quantity: -input.quantity,
        // unitCostEtb: inventory.landedUnitCostEtb,  <- add this line to close known-gaps.md #1
        referenceType: input.referenceType, referenceId: input.referenceId, actorId: input.actorId,
      },
    });

    return updated;
  });
}

// Manual correction — damage, miscount, etc. Requires a reason (enforced at the type level).
export async function adjustInventory(input: {
  productId: number; warehouseId: number; quantityDelta: number; reason: string; actorId: number;
}) {
  return prisma.$transaction(async (tx) => {
    const inventory = await tx.inventory.findUniqueOrThrow({
      where: { productId_warehouseId: { productId: input.productId, warehouseId: input.warehouseId } },
    });

    const newQuantity = inventory.quantity + input.quantityDelta;
    if (newQuantity < 0) throw new InventoryError("Adjustment would result in negative stock", 422);

    const updated = await tx.inventory.update({ where: { id: inventory.id }, data: { quantity: newQuantity } });

    await tx.inventoryTransaction.create({
      data: {
        inventoryId: inventory.id, type: "adjustment", quantity: input.quantityDelta,
        reason: input.reason, actorId: input.actorId,
      },
    });

    return updated;
  });
}

export async function listInventory(warehouseId?: number) {
  return prisma.inventory.findMany({
    where: warehouseId ? { warehouseId } : undefined,
    include: { product: true, warehouse: { select: { name: true } } },
  });
}

export async function getLowStockProducts(warehouseId?: number) {
  const inventories = await listInventory(warehouseId);
  return inventories.filter((inv) => inv.quantity <= inv.product.reorderLevel);
}

export async function getInventoryTransactions(inventoryId: number) {
  return prisma.inventoryTransaction.findMany({
    where: { inventoryId },
    orderBy: { createdAt: "desc" },
  });
}
