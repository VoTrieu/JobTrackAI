import type { ReactNode } from "react";

import { CheckCircle2 } from "lucide-react";

type AuthPreviewPanelProps = {
  children: ReactNode;
  className: string;
};

export function AuthPreviewPanel({
  children,
  className,
}: AuthPreviewPanelProps) {
  return (
    <div
      className={`absolute rounded-lg border bg-white p-4 shadow-sm dark:border-white/10 dark:bg-white/10 ${className}`}
    >
      {children}
    </div>
  );
}

export function AuthPreviewApplication({
  company,
  role,
  status,
}: {
  company: string;
  role: string;
  status?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border bg-slate-50 px-3 py-2 dark:border-white/10 dark:bg-white/5">
      <div>
        <p className="text-sm font-medium">{company}</p>
        <p className="text-xs text-slate-500 dark:text-white/55">{role}</p>
      </div>
      {status && (
        <span className="rounded-full bg-slate-900 px-2 py-1 text-xs font-medium text-white dark:bg-white dark:text-slate-950">
          {status}
        </span>
      )}
    </div>
  );
}

export function AuthPreviewReminder({
  time,
  title,
}: {
  time: string;
  title: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg border bg-slate-50 px-3 py-2 dark:border-white/10 dark:bg-white/5">
      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
      <div>
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-slate-500 dark:text-white/55">{time}</p>
      </div>
    </div>
  );
}

export function AuthPreviewCheck({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border bg-slate-50 px-3 py-2 dark:border-white/10 dark:bg-white/5">
      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
      <p className="text-sm font-medium">{text}</p>
    </div>
  );
}

export function AuthPreviewBar({
  active = false,
  height,
}: {
  active?: boolean;
  height: string;
}) {
  return (
    <div
      className={
        active
          ? "w-full rounded-t-md bg-blue-600"
          : "w-full rounded-t-md bg-blue-100 dark:bg-white/15"
      }
      style={{ height }}
    />
  );
}
