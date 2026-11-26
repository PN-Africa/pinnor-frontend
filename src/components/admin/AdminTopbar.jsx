
import {
  Bell,
  Search,
} from "lucide-react";

import AdminUserMenu from "@/components/admin/AdminUserMenu";

export default function AdminTopbar() {
  return (
    <header className="flex h-[112px] items-center border-b border-[#bdbdbd] bg-white px-8 lg:px-11">
      <div className="flex w-full items-center justify-between gap-8">

        {/* SEARCH BAR */}
        <div className="relative w-full max-w-[735px]">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#777]"
          />

          <input
            type="search"
            placeholder="Search .........."
            className="h-[58px] w-full rounded-[12px] border border-[#d4d4d4] bg-white pl-12 pr-4 text-[16px] text-black outline-none placeholder:text-[#737373] focus:border-[#0cad4a]"
          />
        </div>

        {/* RIGHT SIDE */}
        <div className="flex shrink-0 items-center gap-7">

          {/* NOTIFICATION BELL */}
          <button
            type="button"
            aria-label="Notifications"
            className="relative flex size-[58px] items-center justify-center rounded-[8px] border border-[#dddddd] bg-white"
          >
            <Bell
              className="size-5 fill-[#d99b18] text-[#d99b18]"
              strokeWidth={1.8}
            />

            <span className="absolute right-[17px] top-[17px] size-2 rounded-full bg-[#dd3028]" />
          </button>

          {/* ADMIN USER DROPDOWN */}
          <AdminUserMenu />

        </div>
      </div>
    </header>
  );
}
