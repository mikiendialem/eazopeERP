import { prisma } from "../config/db";

export async function getSalesReport(from: Date, to: Date) {
  const orders = await prisma.salesOrder.findMany({
    where: { status: { in: ["invoiced", "closed"] }, createdAt: { gte: from, lte: to } },
    include: { items: { include: { product: true } } },
  });
  const totalRevenue = orders.reduce((sum, o) => sum + Number(o.totalAmountEtb), 0);

  // Margin calculation needs InventoryTransaction.unitCostEtb on stock_out rows,
  // which isn't populated yet — see docs/known-gaps.md #1. Returning revenue-only
  // for now rather than a silently wrong margin figure.
  return { period: { from, to }, orderCount: orders.length, totalRevenue };
}

export async function getPurchaseReport(from: Date, to: Date) {
  const pos = await prisma.purchaseOrder.findMany({
    where: { createdAt: { gte: from, lte: to }, status: { not: "cancelled" } },
    include: { supplier: true },
  });
  const totalSpendUsd = pos.reduce((sum, po) => sum + Number(po.totalAmountUsd), 0);
  return { period: { from, to }, poCount: pos.length, totalSpendUsd };
}

export async function getInventoryValuationReport(warehouseId?: number) {
  const inventories = await prisma.inventory.findMany({
    where: warehouseId ? { warehouseId } : undefined,
    include: { product: true },
  });
  const totalValueEtb = inventories.reduce((sum, inv) => sum + inv.quantity * Number(inv.landedUnitCostEtb), 0);
  return { totalValueEtb, lineCount: inventories.length, inventories };
}

export async function getFinancialSummary(from: Date, to: Date) {
  const [inboundAgg, outboundAgg, expenseAgg] = await Promise.all([
    prisma.payment.aggregate({ where: { direction: "inbound", paidAt: { gte: from, lte: to } }, _sum: { amount: true } }),
    prisma.payment.aggregate({ where: { direction: "outbound", paidAt: { gte: from, lte: to } }, _sum: { amount: true } }),
    prisma.expense.aggregate({ where: { incurredAt: { gte: from, lte: to } }, _sum: { amountEtb: true } }),
  ]);

  const receivables = await prisma.invoice.aggregate({
    where: { status: { in: ["unpaid", "partial"] } },
    _sum: { totalAmountEtb: true, amountPaidEtb: true },
  });

  return {
    period: { from, to },
    totalReceivedEtb: Number(inboundAgg._sum.amount ?? 0),
    totalPaidToSuppliersUsd: Number(outboundAgg._sum.amount ?? 0),
    totalExpensesEtb: Number(expenseAgg._sum.amountEtb ?? 0),
    outstandingReceivablesEtb:
      Number(receivables._sum.totalAmountEtb ?? 0) - Number(receivables._sum.amountPaidEtb ?? 0),
  };
}
