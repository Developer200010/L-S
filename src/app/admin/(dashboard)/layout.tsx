import { AdminShell } from "@/components/admin/admin-shell";
import { requireUser } from "@/server/services/auth";
import { getWaitingCounts } from "@/server/services/counts";
import { StoreProvider } from "@/store/store-provider";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  // Not awaited, so the page never waits for the numbers in the menu.
  const counts = getWaitingCounts().catch((error) => {
    console.error("Could not load the menu counts:", error);
    return { payments: 0, documents: 0, messages: 0 };
  });
  return (
    <StoreProvider>
      <AdminShell user={{ name: user.name, role: user.role }} counts={counts}>
        {children}
      </AdminShell>
    </StoreProvider>
  );
}
