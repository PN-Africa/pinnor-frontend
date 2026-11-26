"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "pinnor-admin-users-v1";
const UPDATE_EVENT = "pinnor-admin-users-updated";

const ROLES = [
  "Administrator",
  "Staff",
  "Viewer",
];

export function getAdminUsers() {
  if (typeof window === "undefined") return [];

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    const parsed = stored ? JSON.parse(stored) : [];

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (user) =>
        user &&
        typeof user.id === "string" &&
        typeof user.fullName === "string" &&
        typeof user.email === "string"
    );
  } catch {
    return [];
  }
}

export function addAdminUser(data) {
  if (typeof window === "undefined") {
    return {
      success: false,
      message: "Browser storage is unavailable.",
    };
  }

  const fullName = String(data.fullName || "").trim();
  const email = String(data.email || "")
    .trim()
    .toLowerCase();

  const phone = String(data.phone || "").trim();
  const role = String(data.role || "").trim();

  if (!fullName || !email || !role) {
    return {
      success: false,
      message: "Name, email and role are required.",
    };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return {
      success: false,
      message: "Enter a valid email address.",
    };
  }

  if (phone && !/^\+?[\d\s()-]{7,20}$/.test(phone)) {
    return {
      success: false,
      message: "Enter a valid phone number.",
    };
  }

  if (!ROLES.includes(role)) {
    return {
      success: false,
      message: "Select a valid role.",
    };
  }

  const existing = getAdminUsers();

  if (
    existing.some(
      (user) =>
        user.email.toLowerCase() === email
    )
  ) {
    return {
      success: false,
      message: "A user with this email already exists.",
    };
  }

  const newUser = {
    id:
      window.crypto?.randomUUID?.() ||
      `local-${Date.now()}`,
    fullName,
    email,
    phone,
    role,
    status: data.active ? "Active" : "Inactive",
    createdAt: new Date().toISOString(),
    source: "local",
  };

  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([...existing, newUser])
    );

    window.dispatchEvent(new Event(UPDATE_EVENT));

    return {
      success: true,
      user: newUser,
    };
  } catch {
    return {
      success: false,
      message: "Unable to save the user locally.",
    };
  }
}

export function useAdminUsers() {
  const [users, setUsers] = useState([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    function synchronize() {
      setUsers(getAdminUsers());
      setReady(true);
    }

    function handleStorage(event) {
      if (event.key === STORAGE_KEY) {
        synchronize();
      }
    }

    synchronize();

    window.addEventListener(
      UPDATE_EVENT,
      synchronize
    );

    window.addEventListener(
      "storage",
      handleStorage
    );

    return () => {
      window.removeEventListener(
        UPDATE_EVENT,
        synchronize
      );

      window.removeEventListener(
        "storage",
        handleStorage
      );
    };
  }, []);

  return {
    users,
    ready,
  };
}
