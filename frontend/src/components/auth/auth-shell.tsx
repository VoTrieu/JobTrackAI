import type { ReactNode } from "react";

import { ModeToggle } from "@/components/mode-toggle";

type AuthShellProps = {
  children: ReactNode;
  preview: ReactNode;
};

export function AuthShell({ children, preview }: AuthShellProps) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#f4f6f8] text-slate-950 dark:bg-slate-950 dark:text-white">
      <div className="absolute right-6 top-6 z-20">
        <ModeToggle />
      </div>

      <div className="absolute inset-0 opacity-80">{preview}</div>
      <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] dark:bg-slate-950/70" />

      <section className="relative z-10 flex min-h-screen items-center justify-center px-6 py-12">
        {children}
      </section>
    </main>
  );
}
