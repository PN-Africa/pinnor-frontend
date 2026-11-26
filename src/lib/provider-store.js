
"use client";

import { useEffect, useState } from "react";

import {
  MOCK_PROVIDERS,
  MOCK_FACILITIES,
} from "@/lib/mock-data";

// ============================================================
// STORAGE
// ============================================================

const STORAGE_KEY = "pinnor-admin-directory";

const OVERRIDES_KEY =
  "pinnor-admin-directory-overrides";

const CHANGE_EVENT = "pinnor-directory-changed";

// ============================================================
// HELPERS
// ============================================================

function readStorage(key, fallback) {
  if (typeof window === "undefined") {
    return fallback;
  }

  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    localStorage.setItem(
      key,
      JSON.stringify(value)
    );

    window.dispatchEvent(new Event(CHANGE_EVENT));

    return true;
  } catch {
    return false;
  }
}

function createId() {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  return `provider-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2)}`;
}

// ============================================================
// READ ADMIN-CREATED RECORDS
// ============================================================

export function getMockDirectoryItems() {
  const records = readStorage(STORAGE_KEY, []);

  return Array.isArray(records) ? records : [];
}

// ============================================================
// READ CHANGES TO EXISTING MOCK RECORDS
// ============================================================

export function getMockDirectoryOverrides() {
  const value = readStorage(OVERRIDES_KEY, {});

  return value &&
    typeof value === "object" &&
    !Array.isArray(value)
    ? value
    : {};
}

// ============================================================
// FIND A PROVIDER OR FACILITY
// ============================================================

export function getMockDirectoryItemById(id) {
  if (!id) return null;

  // Check records added through Admin.
  const added = getMockDirectoryItems().find(
    (item) => item.id === id
  );

  if (added) return added;

  // Check existing Figma mock providers.
  const provider = MOCK_PROVIDERS.find(
    (item) => item.id === id
  );

  // Check existing Figma mock facilities.
  const facility = MOCK_FACILITIES.find(
    (item) => item.id === id
  );

  const original = provider || facility;

  if (!original) return null;

  const changes =
    getMockDirectoryOverrides()[id] || {};

  return {
    ...original,
    type: provider
      ? "Healthcare Provider"
      : "Facility",
    ...changes,
    id: original.id,
  };
}

// ============================================================
// CREATE PROVIDER OR FACILITY
// ============================================================

export function addMockDirectoryItem(data) {
  if (
    !data ||
    typeof data !== "object" ||
    Array.isArray(data)
  ) {
    return null;
  }

  const records = getMockDirectoryItems();

  const record = {
    ...data,
    id: createId(),
    status: "Active",
    createdAt: new Date().toISOString(),
  };

  const saved = writeStorage(
    STORAGE_KEY,
    [...records, record]
  );

  return saved ? record : null;
}

// ============================================================
// UPDATE PROVIDER OR FACILITY
// ============================================================

export function updateMockDirectoryItem(id, changes) {
  if (
    !id ||
    !changes ||
    typeof changes !== "object" ||
    Array.isArray(changes)
  ) {
    return null;
  }

  // Prevent changing a provider's identity.
  const { id: ignoredId, ...updates } = changes;

  // FIRST: Check admin-created records.
  const records = getMockDirectoryItems();

  const recordIndex = records.findIndex(
    (item) => item.id === id
  );

  if (recordIndex !== -1) {
    const updated = {
      ...records[recordIndex],
      ...updates,
      id,
      updatedAt: new Date().toISOString(),
    };

    const nextRecords = records.map(
      (item, index) =>
        index === recordIndex ? updated : item
    );

    const saved = writeStorage(
      STORAGE_KEY,
      nextRecords
    );

    return saved ? updated : null;
  }

  // SECOND: Check existing mock providers/facilities.
  const originalProvider = MOCK_PROVIDERS.find(
    (item) => item.id === id
  );

  const originalFacility = MOCK_FACILITIES.find(
    (item) => item.id === id
  );

  const original =
    originalProvider || originalFacility;

  if (!original) return null;

  // Store overrides separately. Do not modify
  // the original records in mock-data.js.
  const overrides = getMockDirectoryOverrides();

  const nextOverride = {
    ...(overrides[id] || {}),
    ...updates,
    id,
    updatedAt: new Date().toISOString(),
  };

  const saved = writeStorage(
    OVERRIDES_KEY,
    {
      ...overrides,
      [id]: nextOverride,
    }
  );

  if (!saved) return null;

  return {
    ...original,
    type: originalProvider
      ? "Healthcare Provider"
      : "Facility",
    ...nextOverride,
    id,
  };
}

// ============================================================
// GET COMPLETE DIRECTORY
// ============================================================

export function getAllMockDirectoryRecords() {
  const overrides = getMockDirectoryOverrides();

  const providers = MOCK_PROVIDERS
    .filter(
      (provider) =>
        !provider.id.startsWith("provider-")
    )
    .map((provider) => ({
      ...provider,
      type: "Healthcare Provider",
      ...(overrides[provider.id] || {}),
    }));

  const facilities = MOCK_FACILITIES.map(
    (facility) => ({
      ...facility,
      type: "Facility",
      ...(overrides[facility.id] || {}),
    })
  );

  const added = getMockDirectoryItems();

  return [
    ...providers,
    ...facilities,
    ...added,
  ];
}

// ============================================================
// REACTIVE HOOK
// ============================================================

export function useMockDirectory() {
  const [items, setItems] = useState([]);
  const [overrides, setOverrides] = useState({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    function refresh() {
      setItems(getMockDirectoryItems());
      setOverrides(getMockDirectoryOverrides());
      setReady(true);
    }

    function handleStorage(event) {
      if (
        event.key === STORAGE_KEY ||
        event.key === OVERRIDES_KEY ||
        event.key === null
      ) {
        refresh();
      }
    }

    refresh();

    window.addEventListener(
      CHANGE_EVENT,
      refresh
    );

    window.addEventListener(
      "storage",
      handleStorage
    );

    return () => {
      window.removeEventListener(
        CHANGE_EVENT,
        refresh
      );

      window.removeEventListener(
        "storage",
        handleStorage
      );
    };
  }, []);

  return {
    items,
    overrides,
    ready,
  };
}
