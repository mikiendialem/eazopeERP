import { prisma } from "../config/db";

async function generateInvoiceNumber(): Promise<string> {
  const year = new Date().getFullYear();
  const count = await prisma.invoice.count({ where: { invoiceNumber: { startsWith: `INV-${year}-` } } });
  return `INV-${year}-${String(count + 1).padStart(5, "0")}`;
}

export async function generateInvoice(salesOrderId: number, dueInDays = 30) {
  const order = await prisma.salesOrder.findUniqueOrThrow({ where: { id: salesOrderId } });
  if (order.status !== "confirmed") {
    throw new Error("Invoice can only be generated for a confirmed sales order");
  }

  const invoiceNumber = await generateInvoiceNumber();
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + dueInDays);

  const invoice = await prisma.invoice.create({
    data: { salesOrderId, invoiceNumber, totalAmountEtb: order.totalAmountEtb, dueDate },
  });

  await prisma.salesOrder.update({ where: { id: salesOrderId }, data: { status: "invoiced" } });
  return invoice;
}

// Called by payment.service.ts when a customer payment is recorded.
export async function applyPaymentToInvoice(invoiceId: number, amountEtb: number) {
  const invoice = await prisma.invoice.findUniqueOrThrow({ where: { id: invoiceId } });
  const newAmountPaid = Number(invoice.amountPaidEtb) + amountEtb;
  const status = newAmountPaid >= Number(invoice.totalAmountEtb) ? "paid" : "partial";

  const updated = await prisma.invoice.update({
    where: { id: invoiceId },
    data: { amountPaidEtb: newAmountPaid, status },
  });

  if (status === "paid") {
    await prisma.salesOrder.update({ where: { id: invoice.salesOrderId }, data: { status: "closed" } });
  }
  return updated;
}

export async function listInvoices(status?: string) {
  return prisma.invoice.findMany({
    where: status ? { status: status as any } : undefined,
    include: { salesOrder: { include: { customer: true } } },
    orderBy: { createdAt: "desc" },
  });
}
