import ServicesTable from "@/components/admin/ServicesTable";

export const metadata = {
  title: "Services | Pinnor Admin",
};

export default function ServicesPage() {
  return (
    <div className="px-7 py-8 lg:px-10 xl:px-[38px]">
      <ServicesTable />
    </div>
  );
}
