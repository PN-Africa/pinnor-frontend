"use client";

import { useCallback, useEffect, useState } from "react";

export function usePinnorAdminAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/pinnor/admin/appointments", {
        method: "GET",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || result?.success !== true) {
        throw new Error(
          result?.message || "Failed to load appointments"
        );
      }

      if (!Array.isArray(result.data)) {
        throw new Error("Invalid appointments response");
      }

      setAppointments(result.data);
    } catch (err) {
      setError(err?.message || "Unable to load appointments");
      setAppointments([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { appointments, loading, error, refresh };
}
