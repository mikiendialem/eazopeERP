import { prisma } from "../config/db";
import { PoStatus } from "@prisma/client";

export class PoTransitionError extends Error {
  constructor(message: string, public statusCode = 400) { super(message); }
}

// Legal transition map — the single source of truth for what status moves are allowed.
// Controllers never set `status` directly; every move goes through a named function below.
const ALLOWED_TRANSITIONS: Record<PoStatus, PoStatus[]> = {
  draft: ["pending_approval", "approved", "cancelled"],
  pending_approval: ["approved", "rejected"],
  approved: ["sent", "cancelled"],
  rejected: ["draft"],
  sent: ["receiving", "cancelled"],
  receiving: ["closed"],
  closed: [],
  cancelled: [],
};

function assertTransition(current: PoStatus, target: PoStatus) {
  if (!ALLOWED_TRANSITIONS[current].includes(target)) {
    throw new PoTransitionError(`Cannot move PO from ${current} to ${target}`);
  }
}

async function getApprovalThresholdUsd(): Promise<number> {
  const setting = await prisma.systemSetting.findUnique({ where: { key: "approval_threshold_usd" } });
  return setting ? Number(setting.value) : 5000;
}

async function logAudit(entityId: number, action: string, actorId: number) {
  await prisma.auditLog.create({ data: { entityType: "PurchaseOrder", entityId, action, actorId } });
}

export async function createDraftPO(input: {
  supplierId: number; createdBy: number;
  items: { productId: number; quantity: number; unitPriceUsd: number }[];
}) {
  const rate = await prisma.exchangeRate.findFirst({
    where: { currency: "USD", effectiveDate: { lte: new Date() } },
    orderBy: { effectiveDate: "desc" },
  });
  if (!rate) throw new PoTransitionError("No exchange rate available for USD", 422);

  const totalAmountUsd = input.items.reduce((sum, i) => sum + i.quantity * i.unitPriceUsd, 0);

  return prisma.purchaseOrder.create({
    data: {
      supplierId: input.supplierId,
      createdBy: input.createdBy,
      exchangeRateUsed: rate.rateToEtb,
      totalAmountUsd,
      items: { create: input.items },
    },
    include: { items: true },
  });
}

// Submitted by Procurement Officer — routes to approval or auto-approves below threshold
export async function submitPO(poId: number, actorId: number) {
  const po = await prisma.purchaseOrder.findUniqueOrThrow({ where: { id: poId } });
  if (po.status !== "draft") throw new PoTransitionError("Only draft POs can be submitted");

  const threshold = await getApprovalThresholdUsd();
  const nextStatus: PoStatus = Number(po.totalAmountUsd) > threshold ? "pending_approval" : "approved";

  const updated = await prisma.purchaseOrder.update({
    where: { id: poId },
    data: { status: nextStatus, ...(nextStatus === "approved" && { approvedBy: actorId }) },
  });
  await logAudit(poId, `status_change:draft->${nextStatus}`, actorId);
  return updated;
}

export async function approvePO(poId: number, actorId: number) {
  const po = await prisma.purchaseOrder.findUniqueOrThrow({ where: { id: poId } });
  assertTransition(po.status, "approved");

  const updated = await prisma.purchaseOrder.update({
    where: { id: poId },
    data: { status: "approved", approvedBy: actorId },
  });
  await logAudit(poId, "status_change:pending_approval->approved", actorId);
  return updated;
}

export async function rejectPO(poId: number, actorId: number, reason: string) {
  const po = await prisma.purchaseOrder.findUniqueOrThrow({ where: { id: poId } });
  assertTransition(po.status, "rejected");

  const updated = await prisma.purchaseOrder.update({
    where: { id: poId },
    data: { status: "rejected", rejectionReason: reason },
  });
  await logAudit(poId, "status_change:pending_approval->rejected", actorId);
  return updated;
}

export async function resubmitPO(poId: number, actorId: number) {
  const po = await prisma.purchaseOrder.findUniqueOrThrow({ where: { id: poId } });
  assertTransition(po.status, "draft");
  const updated = await prisma.purchaseOrder.update({
    where: { id: poId },
    data: { status: "draft", rejectionReason: null },
  });
  await logAudit(poId, "status_change:rejected->draft", actorId);
  return updated;
}

export async function markSentToSupplier(poId: number, actorId: number) {
  const po = await prisma.purchaseOrder.findUniqueOrThrow({ where: { id: poId } });
  assertTransition(po.status, "sent");
  const updated = await prisma.purchaseOrder.update({ where: { id: poId }, data: { status: "sent" } });
  await logAudit(poId, "status_change:approved->sent", actorId);
  return updated;
}

export async function listPurchaseOrders(filters: { status?: PoStatus }) {
  return prisma.purchaseOrder.findMany({
    where: filters.status ? { status: filters.status } : undefined,
    include: { supplier: true, items: { include: { product: true } } },
    orderBy: { createdAt: "desc" },
  });
}

export async function getPurchaseOrder(id: number) {
  return prisma.purchaseOrder.findUniqueOrThrow({
    where: { id },
    include: { supplier: true, items: { include: { product: true } }, shipment: true },
  });
}
