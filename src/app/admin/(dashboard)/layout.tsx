import { AdminShell } from "@/components/admin/admin-shell";
import { DocumentRequest, Message, Payment } from "@/server/models/request";
import { requireUser } from "@/server/services/auth";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const [payments, documents, messages] = await Promise.all([
    Payment.countDocuments({ status: "pending" }),
    DocumentRequest.countDocuments({ status: { $ne: "received" } }),
    Message.countDocuments({ status: "new" }),
  ]);
  return (
    <AdminShell
      user={{ name: user.name, role: user.role }}
      counts={{ payments, documents, messages }}
    >
      {children}
    </AdminShell>
  );
}
