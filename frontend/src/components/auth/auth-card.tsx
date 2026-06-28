import type { ReactNode } from "react";

type AuthCardProps = {
  children: ReactNode;
  icon: ReactNode;
  subtitle: string;
  title: string;
};

export function AuthCard({ children, icon, subtitle, title }: AuthCardProps) {
  return (
    <div className="w-full max-w-md">
      <div className="mb-6 flex justify-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-950 text-white shadow-sm dark:bg-white dark:text-slate-950">
          {icon}
        </div>
      </div>

      <div className="rounded-2xl border bg-white/90 p-8 shadow-xl shadow-slate-900/10 backdrop-blur dark:border-white/10 dark:bg-white/10">
        <div className="mb-8 text-center">
          <p className="text-sm font-medium text-blue-600 dark:text-blue-300">
            JobTrackAI
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            {title}
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-white/60">
            {subtitle}
          </p>
        </div>

        {children}
      </div>
    </div>
  );
}
