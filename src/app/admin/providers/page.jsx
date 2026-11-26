import ProvidersTable from "@/components/admin/ProvidersTable";

export const metadata = {
  title: "Providers / Facilities | Pinnor Admin",
};

export default function ProvidersPage() {
  return (
    <div className="px-7 py-8 lg:px-10 xl:px-[38px]">
      <ProvidersTable />
    </div>
  );
}
