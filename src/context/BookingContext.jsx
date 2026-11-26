
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

// ============================================================
// CONTEXT
// ============================================================

const BookingContext = createContext(null);

// ============================================================
// STORAGE
// ============================================================

const BOOKING_STORAGE_KEY = "pinnor-booking";
const APPOINTMENTS_STORAGE_KEY = "pinnor-appointments";

const EMPTY_BOOKING = {
  provider: null,
  date: "",
  time: "",
  slotId: "",
  service: null,
  patient: null,
  bookingMode: null,
  reference: "",
  status: "draft",
  backendConfirmed: false,
  backendReference: "",
  backendAppointmentId: "",
  emailStatus: "not_enabled",
  createdAt: "",
};

const EDITABLE_FIELDS = [
  "provider",
  "date",
  "time",
  "slotId",
  "service",
  "patient",
  "bookingMode",
];

const ALLOWED_STATUSES = [
  "confirmed",
  "cancelled",
  "completed",
];

const EMAIL_STATUSES = [
  "accepted",
  "failed",
  "not_configured",
  "not_enabled",
];

function cleanString(value) {
  return typeof value === "string"
    ? value.trim()
    : "";
}

function createEmptyBooking() {
  return { ...EMPTY_BOOKING };
}

// ============================================================
// VALIDATION
// ============================================================

function isValidBooking(booking) {
  return Boolean(
    booking &&
      typeof booking === "object" &&
      !Array.isArray(booking) &&
      cleanString(booking.provider?.id) &&
      cleanString(booking.service?.id) &&
      cleanString(booking.slotId) &&
      cleanString(booking.date) &&
      cleanString(booking.time) &&
      cleanString(booking.patient?.fullName) &&
      cleanString(booking.reference)
  );
}

function isConfirmedBooking(booking) {
  return Boolean(
    isValidBooking(booking) &&
      booking.status === "confirmed" &&
      booking.backendConfirmed === true &&
      cleanString(booking.backendReference)
  );
}

function isSavedAppointment(booking) {
  return Boolean(
    isValidBooking(booking) &&
      booking.backendConfirmed === true &&
      cleanString(booking.backendReference) &&
      ALLOWED_STATUSES.includes(booking.status)
  );
}

// ============================================================
// NORMALIZATION
// ============================================================

function normalizeBooking(value) {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value)
  ) {
    return createEmptyBooking();
  }

  const normalized = {
    ...createEmptyBooking(),
    ...value,
    slotId: cleanString(value.slotId),
    reference: cleanString(value.reference),
    backendConfirmed:
      value.backendConfirmed === true,
    backendReference:
      cleanString(value.backendReference),
    backendAppointmentId:
      cleanString(value.backendAppointmentId),
    emailStatus: EMAIL_STATUSES.includes(
      value.emailStatus
    )
      ? value.emailStatus
      : "not_enabled",
    status: ALLOWED_STATUSES.includes(value.status)
      ? value.status
      : "draft",
  };

  // Never treat old frontend-only appointments
  // as backend-confirmed records.
  if (
    normalized.status !== "draft" &&
    !isSavedAppointment(normalized)
  ) {
    return {
      ...normalized,
      reference: "",
      status: "draft",
      backendConfirmed: false,
      backendReference: "",
      backendAppointmentId: "",
      emailStatus: "not_enabled",
    };
  }

  return normalized;
}

// ============================================================
// APPOINTMENT HISTORY
// ============================================================

function saveAppointment(list, appointment) {
  if (!isSavedAppointment(appointment)) {
    return list;
  }

  const index = list.findIndex(
    (item) =>
      item.backendReference ===
      appointment.backendReference
  );

  if (index === -1) {
    return [...list, { ...appointment }];
  }

  return list.map((item, itemIndex) =>
    itemIndex === index
      ? { ...appointment }
      : item
  );
}

function normalizeAppointments(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map(normalizeBooking)
    .filter(isSavedAppointment);
}

function mergeAppointments(primary, additional) {
  let result = [...primary];

  for (const appointment of additional) {
    result = saveAppointment(
      result,
      appointment
    );
  }

  return result;
}

// ============================================================
// SAFE STORAGE
// ============================================================

function readJSON(storage, key, fallback) {
  try {
    const saved = storage.getItem(key);

    return saved
      ? JSON.parse(saved)
      : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(storage, key, value) {
  try {
    storage.setItem(
      key,
      JSON.stringify(value)
    );
  } catch {
    // State still works if storage is unavailable.
  }
}

function readCurrentBooking() {
  return normalizeBooking(
    readJSON(
      sessionStorage,
      BOOKING_STORAGE_KEY,
      null
    )
  );
}

function writeCurrentBooking(booking) {
  writeJSON(
    sessionStorage,
    BOOKING_STORAGE_KEY,
    booking
  );
}

function readAppointmentHistory() {
  return normalizeAppointments(
    readJSON(
      localStorage,
      APPOINTMENTS_STORAGE_KEY,
      []
    )
  );
}

function writeAppointmentHistory(appointments) {
  writeJSON(
    localStorage,
    APPOINTMENTS_STORAGE_KEY,
    appointments
  );
}

// ============================================================
// INITIAL STATE
// ============================================================

const INITIAL_STATE = {
  booking: createEmptyBooking(),
  appointments: [],
};

// ============================================================
// PROVIDER
// ============================================================

export function BookingProvider({ children }) {
  const [state, setState] = useState(
    INITIAL_STATE
  );

  const [ready, setReady] = useState(false);

  const { booking, appointments } = state;

  // ==========================================================
  // RESTORE BOOKING AND HISTORY
  // ==========================================================

  useEffect(() => {
    const savedBooking = readCurrentBooking();

    const localAppointments =
      readAppointmentHistory();

    const legacyAppointments =
      normalizeAppointments(
        readJSON(
          sessionStorage,
          APPOINTMENTS_STORAGE_KEY,
          []
        )
      );

    let restoredAppointments =
      mergeAppointments(
        localAppointments,
        legacyAppointments
      );

    if (isSavedAppointment(savedBooking)) {
      restoredAppointments =
        saveAppointment(
          restoredAppointments,
          savedBooking
        );
    }

    writeAppointmentHistory(
      restoredAppointments
    );

    setState({
      booking: savedBooking,
      appointments: restoredAppointments,
    });

    setReady(true);
  }, []);

  // ==========================================================
  // PERSIST CURRENT BOOKING
  // ==========================================================

  useEffect(() => {
    if (!ready) return;

    writeCurrentBooking(booking);
  }, [booking, ready]);

  // ==========================================================
  // PERSIST APPOINTMENT HISTORY
  // ==========================================================

  useEffect(() => {
    if (!ready) return;

    writeAppointmentHistory(appointments);
  }, [appointments, ready]);

  // ==========================================================
  // SYNC HISTORY ACROSS TABS
  // ==========================================================

  useEffect(() => {
    function handleStorageChange(event) {
      if (
        event.key !== APPOINTMENTS_STORAGE_KEY ||
        event.storageArea !== localStorage
      ) {
        return;
      }

      let updatedAppointments = [];

      try {
        updatedAppointments =
          normalizeAppointments(
            event.newValue
              ? JSON.parse(event.newValue)
              : []
          );
      } catch {
        updatedAppointments = [];
      }

      setState((current) => {
        const matching =
          updatedAppointments.find(
            (item) =>
              item.backendReference ===
              current.booking.backendReference
          );

        return {
          booking: matching
            ? {
                ...current.booking,
                ...matching,
              }
            : current.booking,
          appointments:
            updatedAppointments,
        };
      });
    }

    window.addEventListener(
      "storage",
      handleStorageChange
    );

    return () => {
      window.removeEventListener(
        "storage",
        handleStorageChange
      );
    };
  }, []);

  // ==========================================================
  // UPDATE BOOKING
  // ==========================================================

  const updateBooking = useCallback(
    (data = {}) => {
      if (
        !data ||
        typeof data !== "object" ||
        Array.isArray(data)
      ) {
        return;
      }

      // Only booking selection and patient data
      // can be edited through this function.
      const editableData =
        Object.fromEntries(
          Object.entries(data).filter(
            ([key]) =>
              EDITABLE_FIELDS.includes(key)
          )
        );

      if (
        Object.keys(editableData).length === 0
      ) {
        return;
      }

      setState((current) => {
        const previous = current.booking;

        const bookingChanged =
          EDITABLE_FIELDS.some(
            (field) =>
              Object.prototype.hasOwnProperty.call(
                editableData,
                field
              ) &&
              JSON.stringify(previous[field]) !==
                JSON.stringify(editableData[field])
          );

        if (!bookingChanged) {
          return current;
        }

        const selectionChanged = [
          "provider",
          "date",
          "time",
          "service",
        ].some(
          (field) =>
            Object.prototype.hasOwnProperty.call(
              editableData,
              field
            ) &&
            JSON.stringify(previous[field]) !==
              JSON.stringify(editableData[field])
        );

        const base =
          isSavedAppointment(previous)
            ? createEmptyBooking()
            : previous;

        let nextBooking = {
          ...base,
          ...editableData,
        };

        if (
          selectionChanged &&
          !Object.prototype.hasOwnProperty.call(
            editableData,
            "slotId"
          )
        ) {
          nextBooking.slotId = "";
        }

        // Any edit invalidates the confirmation
        // for the current booking draft.
        nextBooking = {
          ...nextBooking,
          reference: "",
          status: "draft",
          backendConfirmed: false,
          backendReference: "",
          backendAppointmentId: "",
          emailStatus: "not_enabled",
          createdAt: "",
        };

        return {
          booking: nextBooking,
          appointments: current.appointments,
        };
      });
    },
    []
  );

  // ==========================================================
  // START NEW BOOKING
  // ==========================================================

  const startNewBooking = useCallback(
    (initialData = {}) => {
      const editableData =
        Object.fromEntries(
          Object.entries(initialData).filter(
            ([key]) =>
              EDITABLE_FIELDS.includes(key)
          )
        );

      setState((current) => ({
        ...current,
        booking: {
          ...createEmptyBooking(),
          ...editableData,
        },
      }));
    },
    []
  );

  // ==========================================================
  // CONFIRM BACKEND BOOKING
  // ==========================================================

  const confirmBooking = useCallback(
    (reference, receipt) => {
      const backendReference =
        cleanString(reference);

      // The submission helper must provide
      // confirmedByBackend only after receiving
      // a successful booking response from Kelvin
      // with a genuine reference.
      if (
        !backendReference ||
        receipt?.confirmedByBackend !== true ||
        cleanString(receipt?.backendReference) !==
          backendReference
      ) {
        return {
          success: false,
          message:
            "A verified backend booking response is required.",
        };
      }

      const backendAppointmentId =
        cleanString(
          receipt?.backendAppointmentId
        );

      const emailStatus =
        EMAIL_STATUSES.includes(
          receipt?.emailStatus
        )
          ? receipt.emailStatus
          : "not_enabled";

      const createdAt =
        new Date().toISOString();

      setState((current) => {
        const previous = current.booking;

        const nextBooking = {
          ...previous,
          reference: backendReference,
          status: "confirmed",
          backendConfirmed: true,
          backendReference,
          backendAppointmentId,
          emailStatus,
          createdAt:
            previous.createdAt || createdAt,
        };

        if (!isConfirmedBooking(nextBooking)) {
          return current;
        }

        return {
          booking: nextBooking,
          appointments: saveAppointment(
            current.appointments,
            nextBooking
          ),
        };
      });

      return { success: true };
    },
    []
  );

  // ==========================================================
  // LOCAL APPOINTMENT STATUS
  // ==========================================================

  // This changes local presentation only.
  // It does NOT cancel or complete an
  // appointment in Kelvin's backend.
  const updateAppointmentStatus = useCallback(
    (reference, status) => {
      if (
        !cleanString(reference) ||
        !ALLOWED_STATUSES.includes(status)
      ) {
        return;
      }

      setState((current) => ({
        booking:
          current.booking.reference ===
            reference &&
          current.booking.backendConfirmed
            ? {
                ...current.booking,
                status,
              }
            : current.booking,

        appointments:
          current.appointments.map(
            (appointment) =>
              appointment.reference ===
                reference &&
              appointment.backendConfirmed
                ? {
                    ...appointment,
                    status,
                  }
                : appointment
          ),
      }));
    },
    []
  );

  // ==========================================================
  // CLEAR CURRENT BOOKING
  // ==========================================================

  const clearBooking = useCallback(() => {
    setState((current) => ({
      ...current,
      booking: createEmptyBooking(),
    }));
  }, []);

  // ==========================================================
  // GET APPOINTMENT FROM LOCAL HISTORY
  // ==========================================================

  const getAppointmentByReference =
    useCallback(
      (reference) => {
        const value = cleanString(
          reference
        ).toUpperCase();

        if (!value) return null;

        return (
          appointments.find(
            (appointment) =>
              appointment.reference.toUpperCase() ===
              value
          ) || null
        );
      },
      [appointments]
    );

  // ==========================================================
  // CONTEXT VALUE
  // ==========================================================

  return (
    <BookingContext.Provider
      value={{
        booking,
        appointments,
        updateBooking,
        startNewBooking,
        confirmBooking,
        updateAppointmentStatus,
        getAppointmentByReference,
        clearBooking,
        ready,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

// ============================================================
// HOOK
// ============================================================

export function useBooking() {
  const context = useContext(BookingContext);

  if (!context) {
    throw new Error(
      "useBooking must be used inside BookingProvider"
    );
  }

  return context;
}
