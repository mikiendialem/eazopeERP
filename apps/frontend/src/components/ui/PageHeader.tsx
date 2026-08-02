import { ReactNode } from "react";

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}

export default function PageHeader({ eyebrow, title, description, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 rounded-[2rem] border border-white/10 bg-surface p-6 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-2xl space-y-2">
        <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-slate-500">{eyebrow}</p>
        <h1 className="text-3xl font-semibold text-white">{title}</h1>
        {description && <p className="text-sm leading-6 text-slate-400">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </div>
  );
}