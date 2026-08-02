import { prisma } from "../config/db";

export async function createShipment(input: {
  purchaseOrderId: number; containerNo?: string; billOfLading?: string;
  shippingCompany?: string; portOfEntry?: string; eta?: Date;
}) {
  const po = await prisma.purchaseOrder.findUniqueOrThrow({ where: { id: input.purchaseOrderId } });
  if (po.status !== "sent") {
    throw new Error("Shipment can only be created for a PO already sent to supplier");
  }
  return prisma.shipment.create({ data: input });
}

export async function updateShipmentStatus(shipmentId: number, status: string) {
  const shipment = await prisma.shipment.update({
    where: { id: shipmentId },
    data: { status: status as any },
  });
  // Arrival at port kicks off receiving eligibility on the PO
  if (status === "arrived_port") {
    await prisma.purchaseOrder.update({
      where: { id: shipment.purchaseOrderId },
      data: { status: "receiving" },
    });
  }
  return shipment;
}

export async function recordCustomsClearance(input: {
  shipmentId: number; importTaxEtb: number; additionalCostsEtb: number; documentsRef?: string;
}) {
  return prisma.customsClearance.upsert({
    where: { shipmentId: input.shipmentId },
    update: { ...input, status: "cleared", clearedAt: new Date() },
    create: { ...input, status: "cleared", clearedAt: new Date() },
  });
}

export async function getShipment(id: number) {
  return prisma.shipment.findUniqueOrThrow({
    where: { id },
    include: { customsClearance: true, purchaseOrder: { include: { supplier: true } } },
  });
}

export async function listShipments() {
  return prisma.shipment.findMany({
    include: { customsClearance: true, purchaseOrder: { include: { supplier: true } } },
    orderBy: { createdAt: "desc" },
  });
}
