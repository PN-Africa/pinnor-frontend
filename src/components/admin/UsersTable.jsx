"use client";

import { MOCK_ADMIN_USERS } from "@/lib/mock-data";

const USERS = [
  {
    id: 1,
    name: "Admin User",
    email: "admin@pinnor.com",
    role: "Administrator",
    status: "Active",
    image: "/images/testimonial-emmanuel.jpg",
  },
  {
    id: 2,
    name: "Ngozi Patience",
    email: "facility@pinnor.com",
    role: "Facility Manager",
    status: "Active",
    image: "/images/testimonial-daniel.jpg",
  },
  {
    id: 3,
    name: "Dr. Tunde Okafor",
    email: "provider@pinnor.com",
    role: "Provider",
    status: "Active",
    image: "/images/testimonial-ngozi.jpg",
  },
  {
    id: 4,
    name: "Aisha Bello",
    email: "reception@pinnor.com",
    role: "Receptionist",
    status: "Active",
    image: "/images/testimonial-easter.jpg",
  },
];

export default function UsersTable() {
  return (
    <div className="w-full">
      {/* Heading */}
      <div className="flex flex-col gap-[23px] sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[34px] font-bold leading-none tracking-[-0.5px] text-black">
            Users
          </h1>

          <p className="mt-3 text-[18px] tracking-[0.03em] text-[#3f3f3f]">
            Manage authorized users and their access levels.
          </p>
        </div>

        <button
          type="button"
          className="inline-flex h-[48px] shrink-0 items-center justify-center rounded-[9px] bg-[#08ae4d] px-8 text-[17px] font-semibold text-white transition hover:bg-[#079944]"
        >
          + Add User
        </button>
      </div>

      {/* Users table */}
      <section className="mt-[58px] overflow-hidden rounded-[18px] border border-[#bdbdbd] bg-white px-5">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] table-fixed border-collapse">
            <colgroup>
              <col className="w-[31%]" />
              <col className="w-[28%]" />
              <col className="w-[28%]" />
              <col className="w-[13%]" />
            </colgroup>

            <thead>
              <tr className="border-b border-[#c8c8c8]">
                <th className="px-2 py-[18px] text-left text-[15px] font-bold text-[#333]">
                  Name
                </th>

                <th className="px-3 py-[18px] text-left text-[15px] font-bold text-[#333]">
                  Email
                </th>

                <th className="px-3 py-[18px] text-left text-[15px] font-bold text-[#333]">
                  Role
                </th>

                <th className="px-3 py-[18px] text-left text-[15px] font-bold text-[#333]">
                  Status
                </th>
              </tr>
            </thead>

            <tbody>
              {MOCK_ADMIN_USERS.map((user) => (
                <tr
                  key={user.id}
                  className="border-b border-[#c8c8c8] last:border-b-0"
                >
                  {/* Name */}
                  <td className="px-2 py-[18px]">
                    <div className="flex items-center gap-3">
                      <div className="size-[54px] shrink-0 overflow-hidden rounded-full bg-[#eeeeee]">
                        <img
                          src={user.image}
                          alt={user.name}
                          className="h-full w-full object-cover object-center"
                        />
                      </div>

                      <p className="text-[16px] font-semibold text-[#333]">
                        {user.name}
                      </p>
                    </div>
                  </td>

                  {/* Email */}
                  <td className="px-3 py-[18px] text-[15px] text-[#666]">
                    {user.email}
                  </td>

                  {/* Role */}
                  <td className="px-3 py-[18px] text-[15px] text-[#666]">
                    {user.role}
                  </td>

                  {/* Status */}
                  <td className="px-3 py-[18px]">
                    <span className="inline-flex min-w-[94px] items-center justify-center rounded-full bg-[#d8f7e3] px-4 py-1.5 text-[14px] font-medium text-[#08a94c] shadow-[inset_0_2px_4px_rgba(0,0,0,0.08)]">
                      {user.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
