
"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

const RESOURCES = [
  "providers",
  "services",
  "availability",
];

const EMPTY_DATA = {
  providers: [],
  services: [],
  availability: [],
};

async function fetchResource(
  resource,
  signal,
  includeInactiveProviders = false,
  includeInactiveServices = false
) {
  let endpoint = `/api/pinnor/${resource}`;

  if (resource === "providers" && includeInactiveProviders) {
    endpoint = "/api/pinnor/admin/providers";
  }

  if (resource === "services" && includeInactiveServices) {
    endpoint = "/api/pinnor/admin/services";
  }

  const response = await fetch(endpoint, {
    method: "GET",
    credentials: "same-origin",
    cache: "no-store",
    signal,
  });

  let result;

  try {
    result = await response.json();
  } catch {
    throw new Error(
      `Invalid response while loading ${resource}.`
    );
  }

  if (!response.ok || result?.success !== true) {
    throw new Error(
      result?.message ||
      result?.error ||
      `Unable to load ${resource} (HTTP ${response.status}).`
    );
  }

  if (!Array.isArray(result.data)) {
    throw new Error(
      `Invalid ${resource} data returned by the backend.`
    );
  }

  return result.data;
}

export function usePinnorAdminData({
  includeInactiveProviders = false,
  includeInactiveServices = false,
} = {}) {
  const [data, setData] = useState(EMPTY_DATA);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [revision, setRevision] = useState(0);

  const refresh = useCallback(() => {
    setRevision((current) => current + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setErrors({});

      const results = await Promise.allSettled(
        RESOURCES.map((resource) =>
          fetchResource(
            resource,
            controller.signal,
            includeInactiveProviders,
            includeInactiveServices
          )
        )
      );

      if (controller.signal.aborted) return;

      const successfulData = {};
      const nextErrors = {};

      results.forEach((result, index) => {
        const resource = RESOURCES[index];

        if (result.status === "fulfilled") {
          successfulData[resource] = result.value;
        } else {
          nextErrors[resource] =
            result.reason?.message ||
            `Unable to load ${resource}.`;
        }
      });

      setData((current) => ({
        ...current,
        ...successfulData,
      }));

      setErrors(nextErrors);
      setLoading(false);
    }

    load();

    return () => controller.abort();
  }, [
    revision,
    includeInactiveProviders,
    includeInactiveServices,
  ]);

  return {
    ...data,
    errors,
    error: Object.values(errors).join(" · "),
    loading,
    refresh,
  };
}
