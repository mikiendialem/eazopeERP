import { prisma } from "../config/db";
import { applyPaymentToInvoice } from "./invoice.service";

export class PaymentError extends Error {
  constructor(message: string, public statusCode = 400) { super(message); }
}

export async function recordCustomerPayment(input: {
  invoiceId: number; amount: number; method?: string; reference?: string; recordedBy: number;
}) {
  const payment = await prisma.payment.create({
    data: {
      direction: "inbound",
      invoiceId: input.invoiceId,
      amount: input.amount,
      currency: "ETB",
      method: input.method,
      reference: input.reference,
      recordedBy: input.recordedBy,
    },
  });
  await applyPaymentToInvoice(input.invoiceId, input.amount);
  return payment;
}

export async function recordSupplierPayment(input: {
  purchaseOrderId: number; amount: number; method?: string; reference?: string; recordedBy: number;
}) {
  const po = await prisma.purchaseOrder.findUniqueOrThrow({ where: { id: input.purchaseOrderId } });
  if (!["approved", "sent", "receiving", "closed"].includes(po.status)) {
    throw new PaymentError("Cannot pay a PO that hasn't been approved");
  }
  return prisma.payment.create({
    data: {
      direction: "outbound",
      purchaseOrderId: input.purchaseOrderId,
      amount: input.amount,
      currency: "USD",
      method: input.method,
      reference: input.reference,
      recordedBy: input.recordedBy,
    },
  });
}

export async function createExpense(input: {
  category: string; amountEtb: number; description?: string; incurredAt: Date; recordedBy: number;
}) {
  return prisma.expense.create({ data: input });
}

export async function listExpenses(from?: Date, to?: Date) {
  return prisma.expense.findMany({
    where: from && to ? { incurredAt: { gte: from, lte: to } } : undefined,
    orderBy: { incurredAt: "desc" },
  });
}
