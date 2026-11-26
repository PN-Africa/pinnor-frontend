"use client";

import Link from "next/link";
import { Plus, UsersRound } from "lucide-react";

import { useAdminUsers } from "@/lib/admin-users-store";

function getInitials(name) {
  return String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

function StatusBadge({ status }) {
  const active = status === "Active";

  return (
    <span
      className={`inline-flex min-w-[84px] items-center justify-center rounded-full px-3 py-1 text-[13px] font-semibold ${
        active
          ? "bg-[#d9f8e6] text-[#149b50]"
          : "bg-[#ffe8e8] text-[#c94c4c]"
      }`}
    >
      {active ? "Active" : "Inactive"}
    </span>
  );
}

export default function AdminUsersPage() {
  const { users, ready } = useAdminUsers();

  return (
    <div className="w-full px-6 py-9 sm:px-8 lg:px-11">
      {/* HEADING */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-bold tracking-[-0.5px] text-[#171717]">
            Users
          </h1>

          <p className="mt-1 text-[16px] text-[#555]">
            Manage authorized users and their access levels.
          </p>
        </div>

        <Link
          href="/admin/users/new"
          className="inline-flex h-[45px] items-center justify-center gap-2 rounded-[8px] bg-[#0cad4a] px-6 text-[15px] font-semibold text-white transition hover:bg-[#099842]"
        >
          <Plus className="size-[19px]" />
          Add User
        </Link>
      </div>

      {/* LOCAL DATA NOTICE */}
      <p className="mt-5 text-[12px] text-[#888]">
        Local Admin directory preview. These entries
        do not create real login accounts or grant permissions.
      </p>

      {/* USERS TABLE */}
      <div className="mt-7 overflow-hidden rounded-[17px] border border-[#cecece] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#d6d6d6]">
                <th className="px-5 py-5 text-[14px] font-bold text-[#333]">
                  Name
                </th>

                <th className="px-5 py-5 text-[14px] font-bold text-[#333]">
                  Email
                </th>

                <th className="px-5 py-5 text-[14px] font-bold text-[#333]">
                  Role
                </th>

                <th className="px-5 py-5 text-[14px] font-bold text-[#333]">
                  Status
                </th>
              </tr>
            </thead>

            <tbody>
              {!ready ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-14 text-center text-[14px] text-[#777]"
                  >
                    Loading users...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-14 text-center"
                  >
                    <UsersRound className="mx-auto size-9 text-[#a7b8af]" />

                    <p className="mt-4 text-[16px] font-semibold text-[#333]">
                      No users added yet
                    </p>

                    <p className="mt-1 text-[13px] text-[#888]">
                      Click Add User to create your first
                      local Admin directory entry.
                    </p>
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-[#e2e2e2] last:border-b-0"
                  >
                    {/* NAME */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex size-[43px] shrink-0 items-center justify-center rounded-full bg-[#dbf7e7] text-[14px] font-bold text-[#20834d]">
                          {getInitials(user.fullName)}
                        </div>

                        <p className="text-[14px] font-semibold text-[#333]">
                          {user.fullName}
                        </p>
                      </div>
                    </td>

                    {/* EMAIL */}
                    <td className="px-5 py-4 text-[13px] text-[#555]">
                      {user.email}
                    </td>

                    {/* ROLE */}
                    <td className="px-5 py-4 text-[13px] text-[#555]">
                      {user.role}
                    </td>

                    {/* STATUS */}
                    <td className="px-5 py-4">
                      <StatusBadge status={user.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
