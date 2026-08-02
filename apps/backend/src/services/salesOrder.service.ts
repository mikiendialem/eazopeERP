import { prisma } from "../config/db";
import { stockOut } from "./inventory.service";
import { getCustomerCreditStatus } from "./customer.service";

export class SalesOrderError extends Error {
  constructor(message: string, public statusCode = 400) { super(message); }
}

const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  quotation: ["confirmed", "cancelled"],
  confirmed: ["invoiced", "cancelled"],
  invoiced: ["closed"],
  closed: [],
  cancelled: [],
};

function assertTransition(current: string, target: string) {
  if (!ALLOWED_TRANSITIONS[current].includes(target)) {
    throw new SalesOrderError(`Cannot move sales order from ${current} to ${target}`);
  }
}

export async function createQuotation(input: {
  customerId: number; createdBy: number; warehouseId: number;
  items: { productId: number; quantity: number; unitPriceEtb: number }[];
}) {
  const totalAmountEtb = input.items.reduce((sum, i) => sum + i.quantity * i.unitPriceEtb, 0);
  return prisma.salesOrder.create({
    data: {
      customerId: input.customerId,
      createdBy: input.createdBy,
      warehouseId: input.warehouseId,
      totalAmountEtb,
      items: { create: input.items },
    },
    include: { items: true },
  });
}

// Converts quotation -> confirmed: checks stock, deducts it, flags soft credit-limit status.
// NOTE (see docs/known-gaps.md #2): not yet wrapped in prisma.$transaction end-to-end.
export async function confirmSalesOrder(orderId: number, actorId: number) {
  const order = await prisma.salesOrder.findUniqueOrThrow({ where: { id: orderId }, include: { items: true } });
  assertTransition(order.status, "confirmed");

  // Pre-check availability for ALL items before deducting any — avoids partial stock-outs
  for (const item of order.items) {
    const inv = await prisma.inventory.findUnique({
      where: { productId_warehouseId: { productId: item.productId, warehouseId: order.warehouseId } },
    });
    if (!inv || inv.quantity < item.quantity) {
      throw new SalesOrderError(`Insufficient stock for product ${item.productId}`, 422);
    }
  }

  for (const item of order.items) {
    await stockOut({
      productId: item.productId, warehouseId: order.warehouseId, quantity: item.quantity,
      referenceType: "SalesOrder", referenceId: order.id, actorId,
    });
  }

  const updated = await prisma.salesOrder.update({ where: { id: orderId }, data: { status: "confirmed" } });
  const creditStatus = await getCustomerCreditStatus(order.customerId);

  return { order: updated, creditWarning: creditStatus.overLimit ? creditStatus : null };
}

// NOTE (see docs/known-gaps.md #4): does not currently reverse stock if order was confirmed.
export async function cancelSalesOrder(orderId: number) {
  const order = await prisma.salesOrder.findUniqueOrThrow({ where: { id: orderId } });
  assertTransition(order.status, "cancelled");
  return prisma.salesOrder.update({ where: { id: orderId }, data: { status: "cancelled" } });
}

export async function listSalesOrders(filters: { status?: string }) {
  return prisma.salesOrder.findMany({
    where: filters.status ? { status: filters.status as any } : undefined,
    include: { customer: true, items: { include: { product: true } } },
    orderBy: { createdAt: "desc" },
  });
}

export async function getSalesOrder(id: number) {
  return prisma.salesOrder.findUniqueOrThrow({
    where: { id },
    include: { customer: true, items: { include: { product: true } }, invoice: true },
  });
}
