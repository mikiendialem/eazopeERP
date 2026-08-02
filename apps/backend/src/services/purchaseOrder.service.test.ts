import { describe, it, expect } from "vitest";
import { prisma } from "../config/db";
import { createDraftPO, submitPO, approvePO } from "./purchaseOrder.service";
import { seedTestSupplier, seedTestProduct, seedTestUser, seedExchangeRate } from "../test/factories";

describe("Purchase Order approval workflow", () => {
  it("auto-approves a PO below the threshold", async () => {
    await seedExchangeRate();
    const supplier = await seedTestSupplier();
    const product = await seedTestProduct({ purchasePriceUsd: 10 });
    const officer = await seedTestUser("procurement_officer");

    await prisma.systemSetting.create({ data: { key: "approval_threshold_usd", value: "5000" } });

    const po = await createDraftPO({
      supplierId: supplier.id,
      createdBy: officer.id,
      items: [{ productId: product.id, quantity: 10, unitPriceUsd: 10 }], // $100 total
    });
    const submitted = await submitPO(po.id, officer.id);

    expect(submitted.status).toBe("approved");
  });

  it("routes a PO above the threshold to pending_approval, not approved", async () => {
    await seedExchangeRate();
    const supplier = await seedTestSupplier();
    const product = await seedTestProduct({ purchasePriceUsd: 1000 });
    const officer = await seedTestUser("procurement_officer");
    await prisma.systemSetting.create({ data: { key: "approval_threshold_usd", value: "5000" } });

    const po = await createDraftPO({
      supplierId: supplier.id,
      createdBy: officer.id,
      items: [{ productId: product.id, quantity: 10, unitPriceUsd: 1000 }], // $10,000 total
    });
    const submitted = await submitPO(po.id, officer.id);

    expect(submitted.status).toBe("pending_approval");
  });

  it("moves a pending PO to approved when a manager approves it", async () => {
    await seedExchangeRate();
    const supplier = await seedTestSupplier();
    const product = await seedTestProduct({ purchasePriceUsd: 1000 });
    const officer = await seedTestUser("procurement_officer");
    const manager = await seedTestUser("manager");
    await prisma.systemSetting.create({ data: { key: "approval_threshold_usd", value: "5000" } });

    const po = await createDraftPO({
      supplierId: supplier.id,
      createdBy: officer.id,
      items: [{ productId: product.id, quantity: 10, unitPriceUsd: 1000 }],
    });
    await submitPO(po.id, officer.id);
    const approved = await approvePO(po.id, manager.id);

    expect(approved.status).toBe("approved");
    expect(approved.approvedBy).toBe(manager.id);
  });

  it("rejects an illegal transition (closed PO cannot be re-approved)", async () => {
    const supplier = await seedTestSupplier();
    const officer = await seedTestUser("procurement_officer");
    const closedPo = await prisma.purchaseOrder.create({
      data: { supplierId: supplier.id, createdBy: officer.id, exchangeRateUsed: 135, status: "closed" },
    });

    await expect(approvePO(closedPo.id, officer.id)).rejects.toThrow(/Cannot move PO/);
  });
});
