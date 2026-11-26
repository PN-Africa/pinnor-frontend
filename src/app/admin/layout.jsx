import AdminShell from "@/components/admin/AdminShell";

export const metadata = {
  title: "Pinnor Admin",
};

export default function AdminLayout({ children }) {
  return (
    <AdminShell>
      {children}
    </AdminShell>
  );
}
