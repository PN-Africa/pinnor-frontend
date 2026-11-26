
"use client";

import { useEffect, useState } from "react";
import { MOCK_ADMIN_SERVICES } from "@/lib/mock-data";

const STORAGE_KEY = "pinnor-admin-services";
const CHANGE_EVENT = "pinnor-services-changed";

function readChanges() {
  if (typeof window === "undefined") return [];

  try {
    const value = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export function getMockServices() {
  const changes = readChanges();
  const records = new Map();

  // Existing centralized mock services.
  for (const service of MOCK_ADMIN_SERVICES) {
    records.set(service.id, {
      ...service,
      status: service.status || "Active",
    });
  }

  // Added services and edits override defaults.
  for (const service of changes) {
    if (!service?.id) continue;

    records.set(service.id, {
      ...(records.get(service.id) || {}),
      ...service,
    });
  }

  return [...records.values()];
}

function saveChanges(changes) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(changes)
    );

    window.dispatchEvent(new Event(CHANGE_EVENT));

    return true;
  } catch {
    return false;
  }
}

export function saveMockService(data) {
  if (typeof window === "undefined") return false;

  const changes = readChanges();

  const id =
    data.id ||
    (typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `service-${Date.now()}`);

  const record = {
    id,
    name: String(data.name || "").trim(),
    category: String(data.category || "").trim(),
    status: data.status || "Active",
  };

  if (!record.name || !record.category) {
    return false;
  }

  const index = changes.findIndex(
    (item) => item.id === id
  );

  if (index >= 0) {
    changes[index] = record;
  } else {
    changes.push(record);
  }

  return saveChanges(changes);
}

export function updateMockServiceStatus(id, status) {
  if (!["Active", "Inactive"].includes(status)) {
    return false;
  }

  const service = getMockServices().find(
    (item) => item.id === id
  );

  if (!service) return false;

  return saveMockService({
    ...service,
    status,
  });
}

export function useMockServices() {
  const [services, setServices] = useState(
    MOCK_ADMIN_SERVICES
  );

  useEffect(() => {
    function refresh() {
      setServices(getMockServices());
    }

    function onStorage(event) {
      if (event.key === STORAGE_KEY) {
        refresh();
      }
    }

    refresh();

    window.addEventListener(CHANGE_EVENT, refresh);
    window.addEventListener("storage", onStorage);

    return () => {
      window.removeEventListener(CHANGE_EVENT, refresh);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  return { services };
}
