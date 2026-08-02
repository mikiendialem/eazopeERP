# Known gaps / follow-ups

These were flagged deliberately during the build rather than silently patched,
since they involve judgment calls about scope vs. correctness.

1. **`stockOut` doesn't snapshot unit cost.** In `inventory.service.ts`,
   `stockOut` records an `InventoryTransaction` without `unitCostEtb`. This
   means `getSalesReport` in `report.service.ts` cannot yet compute true
   per-sale gross margin from the transaction log. Fix: add
   `unitCostEtb: inventory.landedUnitCostEtb` to the transaction create call
   inside `stockOut`, before the weighted average shifts on the next receipt.

2. **`confirmSalesOrder` is not wrapped in `prisma.$transaction`.** The
   pre-check-then-deduct loop avoids partial stock-outs in the common case,
   but isn't atomic under concurrent confirmations of overlapping orders.
   Wrap the whole function body in a transaction before production use.

3. **No `PurchaseOrderRevision` model.** Post-approval PO line-item changes
   currently require cancel + new draft rather than a formal amendment
   record. Add a revision table if this workflow proves too heavy in
   practice.

4. **Cancelling a `confirmed` Sales Order doesn't restock.** `cancelSalesOrder`
   changes status but doesn't reverse the `stockOut` transaction. Add a
   reversing `InventoryTransaction` if post-confirmation cancellations turn
   out to be common.

5. **`Payment` check constraint** (exactly one of `invoiceId` /
   `purchaseOrderId` set) is written as Prisma `@@check` syntax, which not
   all Prisma versions translate to SQL automatically — verify after your
   first migration, or add via a raw SQL migration if needed.
