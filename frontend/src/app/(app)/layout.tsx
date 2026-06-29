import { AuthProvider } from "@/components/auth/auth-provider";
import { AppSidebar } from "@/components/app/app-sidebar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <div className="flex min-h-screen">
        <AppSidebar />
        <div className="flex flex-1 flex-col">{children}</div>
      </div>
    </AuthProvider>
  );
}
