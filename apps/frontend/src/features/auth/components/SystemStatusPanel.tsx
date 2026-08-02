import { useEffect, useState } from "react";

// The signature element for the login screen: an animated readout of the
// ERP's own workflow modules (mirrors the Phase 1 business-flow diagram)
// lighting up in sequence like a system boot log. Grounded in the actual
// import → distribution pipeline this software manages, not a stock visual.
const MODULES = [
  { label: "Procurement", detail: "supplier orders" },
  { label: "Import tracking", detail: "shipment + customs" },
  { label: "Warehouse", detail: "receiving + stock" },
  { label: "Sales", detail: "orders + invoicing" },
  { label: "Finance", detail: "payments + reports" },
];

export default function SystemStatusPanel() {
  const [activeCount, setActiveCount] = useState(0);

  useEffect(() => {
    if (activeCount >= MODULES.length) return;
    const timer = setTimeout(() => setActiveCount((c) => c + 1), 450);
    return () => clearTimeout(timer);
  }, [activeCount]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-background border-l border-gray-800 px-10 py-12 flex flex-col justify-center">
      <p className="font-mono text-xs tracking-widest text-gray-500 mb-8 uppercase">
        System status
      </p>

      <div className="space-y-4">
        {MODULES.map((mod, i) => {
          const isActive = i < activeCount;
          return (
            <div
              key={mod.label}
              className="flex items-center gap-3 transition-opacity duration-300"
              style={{ opacity: isActive ? 1 : 0.35 }}
            >
              <span
                className="h-2 w-2 rounded-full flex-shrink-0 transition-colors duration-300"
                style={{ backgroundColor: isActive ? "#22d3ee" : "#374151" }}
              />
              <span className="font-sans text-sm text-gray-200">{mod.label}</span>
              <span className="font-mono text-xs text-gray-500 ml-auto">
                {isActive ? mod.detail : "—"}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-10 pt-6 border-t border-gray-800 font-mono text-xs text-gray-600 space-y-1">
        <p>eazope digital solution</p>
        <p>plc import &amp; distribution erp</p>
      </div>
    </div>
  );
}
