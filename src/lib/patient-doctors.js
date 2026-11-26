
"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  MOCK_DEPARTMENTS,
  MOCK_FACILITIES,
} from "@/lib/mock-data";

import { useMockDirectory } from "@/lib/provider-store";

// ============================================================
// CATEGORY MATCHING
// ============================================================

const CATEGORY_ALIASES = {
  generalpractice: "generalmedicine",
  generalpractitioner: "generalmedicine",
  cardiologist: "cardiology",
  pediatrician: "pediatrics",
  paediatrician: "pediatrics",
  paediatrics: "pediatrics",
  gynecologist: "gynecology",
  gynaecologist: "gynecology",
  gynaecology: "gynecology",
  dermatologist: "dermatology",
  orthopedicspecialist: "orthopedics",
  neurosurgeon: "neurosurgery",
  neurologist: "neurology",
  dental: "dentalcare",
};

function normalized(value) {
  const key = String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

  return CATEGORY_ALIASES[key] || key;
}

function isActive(status) {
  return (
    String(status || "")
      .trim()
      .toLowerCase() === "active"
  );
}

// ============================================================
// LIVE SERVICES HOOK
// ============================================================

function useLivePatientServices() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadServices() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "/api/public/services",
          {
            method: "GET",
            cache: "no-store",
            signal: controller.signal,
          }
        );

        const result = await response.json();

        if (
          !response.ok ||
          result?.success !== true ||
          !Array.isArray(result.data)
        ) {
          throw new Error(
            result?.error ||
              "Unable to load live services."
          );
        }

        const activeServices = result.data.filter(
          (service) =>
            service?.id &&
            isActive(service.status)
        );

        setServices(activeServices);
      } catch (err) {
        if (controller.signal.aborted) {
          return;
        }

        console.error(
          "Patient services loading error:",
          err
        );

        // Do not fall back to deleted mock services.
        setServices([]);
        setError(
          err.message ||
            "Unable to load services."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadServices();

    return () => {
      controller.abort();
    };
  }, []);

  return {
    services,
    loading,
    error,
  };
}

// ============================================================
// FACILITY MATCHING
// ============================================================

function matchesFacility(
  doctor,
  facilityId,
  facilityName
) {
  if (facilityId) {
    return (
      String(doctor.facilityId || "") ===
      facilityId
    );
  }

  if (!facilityName) {
    return true;
  }

  const associatedFacility = MOCK_FACILITIES.find(
    (facility) =>
      facility.id === doctor.facilityId
  );

  return (
    normalized(
      doctor.facilityName ||
        associatedFacility?.name
    ) === normalized(facilityName)
  );
}

// ============================================================
// DEPARTMENT MATCHING
// ============================================================

function matchesDepartment(
  doctor,
  departmentId,
  departmentName
) {
  if (!departmentId && !departmentName) {
    return true;
  }

  if (
    departmentId &&
    String(doctor.departmentId || "") ===
      departmentId
  ) {
    return true;
  }

  const department = MOCK_DEPARTMENTS.find(
    (item) => item.id === departmentId
  );

  const wanted = normalized(
    department?.name || departmentName
  );

  if (!wanted) {
    return false;
  }

  const candidates = [
    doctor.specialty,
    doctor.speciality,

    ...(Array.isArray(doctor.serviceCategories)
      ? doctor.serviceCategories
      : []),

    ...(Array.isArray(doctor.services)
      ? doctor.services.map(
          (service) => service?.category
        )
      : []),
  ];

  return candidates.some(
    (value) => normalized(value) === wanted
  );
}

// ============================================================
// ATTACH ONLY VERIFIED LIVE SERVICES
// ============================================================

function withCurrentServices(
  doctor,
  serviceById
) {
  const assignedServices = Array.isArray(
    doctor.services
  )
    ? doctor.services
    : [];

  const currentServices = assignedServices
    .map((item) => {
      // A string alone cannot safely identify
      // a current backend service.
      if (
        !item ||
        typeof item !== "object"
      ) {
        return null;
      }

      const serviceId = String(
        item.id || item.serviceId || ""
      );

      if (!serviceId) {
        return null;
      }

      const latest = serviceById.get(serviceId);

      // Deleted, inactive, or missing service.
      if (!latest || !isActive(latest.status)) {
        return null;
      }

      // Never attach a backend service to a
      // different backend provider.
      if (
        latest.provider_id &&
        String(latest.provider_id) !==
          String(doctor.id)
      ) {
        return null;
      }

      return {
        ...item,
        id: latest.id,
        name: latest.name,
        category:
          latest.category || item.category,
        description:
          latest.description || "",
        durationMinutes:
          latest.duration_minutes ?? null,
        providerId: latest.provider_id,
        status: latest.status,
      };
    })
    .filter(Boolean);

  return {
    ...doctor,
    services: currentServices,
  };
}

// ============================================================
// PATIENT DOCTORS
// ============================================================

export function usePatientDoctors({
  doctors = [],
  facilityName = "",
  departmentName = "",
}) {
  const { items, overrides } =
    useMockDirectory();

  const {
    services: catalogServices,
  } = useLivePatientServices();

  const [selectedIds, setSelectedIds] =
    useState({
      facilityId: "",
      departmentId: "",
    });

  useEffect(() => {
    const params = new URLSearchParams(
      window.location.search
    );

    setSelectedIds({
      facilityId:
        params.get("facility") || "",
      departmentId:
        params.get("department") || "",
    });
  }, []);

  return useMemo(() => {
    const serviceById = new Map(
      catalogServices.map((service) => [
        String(service.id),
        service,
      ])
    );

    const visible = new Map();

    // ========================================================
    // EXISTING FIGMA DOCTORS
    // ========================================================

    for (const doctor of doctors) {
      const updated = {
        ...doctor,
        ...(overrides[doctor.id] || {}),
      };

      if (
        String(
          updated.status || "Active"
        ).toLowerCase() === "inactive"
      ) {
        continue;
      }

      visible.set(
        doctor.id,
        withCurrentServices(
          updated,
          serviceById
        )
      );
    }

    // ========================================================
    // ADMIN-CREATED MOCK DIRECTORY DOCTORS
    // ========================================================

    for (const record of items) {
      if (
        record.facility === true ||
        record.type === "Facility"
      ) {
        continue;
      }

      if (
        String(
          record.status || "Active"
        ).toLowerCase() === "inactive"
      ) {
        continue;
      }

      if (
        !matchesFacility(
          record,
          selectedIds.facilityId,
          facilityName
        )
      ) {
        continue;
      }

      if (
        !matchesDepartment(
          record,
          selectedIds.departmentId,
          departmentName
        )
      ) {
        continue;
      }

      if (!visible.has(record.id)) {
        visible.set(
          record.id,
          withCurrentServices(
            {
              ...record,
              __adminAdded: true,
            },
            serviceById
          )
        );
      }
    }

    return [...visible.values()];
  }, [
    doctors,
    items,
    overrides,
    catalogServices,
    selectedIds.facilityId,
    selectedIds.departmentId,
    facilityName,
    departmentName,
  ]);
}
