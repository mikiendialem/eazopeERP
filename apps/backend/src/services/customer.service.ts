import { prisma } from "../config/db";

export async function createCustomer(input: any) {
  return prisma.customer.create({ data: input });
}

export async function listCustomers(search?: string) {
  return prisma.customer.findMany({
    where: {
      deletedAt: null,
      ...(search && { name: { contains: search, mode: "insensitive" } }),
    },
    orderBy: { name: "asc" },
  });
}

export async function getCustomer(id: number) {
  const customer = await prisma.customer.findFirst({ where: { id, deletedAt: null } });
  if (!customer) throw new Error("Customer not found");
  return customer;
}

export async function updateCustomer(id: number, input: any) {
  return prisma.customer.update({ where: { id }, data: input });
}

export async function archiveCustomer(id: number) {
  return prisma.customer.update({ where: { id }, data: { isActive: false, deletedAt: new Date() } });
}

// Soft credit-limit check (Phase 1 decision): informational only, never blocks an order.
export async function getCustomerCreditStatus(customerId: number) {
  const customer = await prisma.customer.findUniqueOrThrow({ where: { id: customerId } });
  const outstanding = await prisma.invoice.aggregate({
    where: { salesOrder: { customerId }, status: { not: "paid" } },
    _sum: { totalAmountEtb: true },
  });
  const outstandingAmount = outstanding._sum.totalAmountEtb ?? 0;
  return {
    creditLimit: customer.creditLimitEtb,
    outstanding: outstandingAmount,
    overLimit: Number(outstandingAmount) > Number(customer.creditLimitEtb),
  };
}
