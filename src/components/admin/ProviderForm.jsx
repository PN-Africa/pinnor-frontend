"use client";
import ProviderServicesStep from "./ProviderServicesStep";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, ArrowRight, Baby, Bone, Brain, CalendarDays,
  Check, ChevronDown, Clock3, Cross, Globe, HeartPulse,
  Mail, MapPin, MapPinned, Phone, ScanFace, Search,
  Smile, Upload, Venus, X,
} from "lucide-react";
import { pinnorAdminMutation } from "@/lib/pinnor-admin-api";
import { usePinnorAdminData } from "@/lib/use-pinnor-admin-data";
const STEPS = [
  "Basic Information",
  "Contact & Location",
  "Specialties / Services",
  "Availability",
];
const DAYS = [
  ["Mon", "Monday"],
  ["Tue", "Tuesday"],
  ["Wed", "Wednesday"],
  ["Thu", "Thursday"],
  ["Fri", "Friday"],
  ["Sat", "Saturday"],
  ["Sun", "Sunday"],
];
const TIMES = Array.from({ length: 17 }, (_, index) => {
  const total = 9 * 60 + index * 30;
  const hours = String(Math.floor(total / 60)).padStart(2, "0");
  const minutes = String(total % 60).padStart(2, "0");
  return `${hours}:${minutes}`;
});
const DURATIONS = [15, 30, 45, 60];
const STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi",
  "Bayelsa", "Benue", "Borno", "Cross River", "Delta",
  "Ebonyi", "Edo", "Ekiti", "Enugu",
  "Federal Capital Territory", "Gombe", "Imo", "Jigawa",
  "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi",
  "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun",
  "Ondo", "Osun", "Oyo", "Plateau", "Rivers",
  "Sokoto", "Taraba", "Yobe", "Zamfara",
];
const SPECIALTIES = [
  "General Practitioner",
  "Pediatrician",
  "Cardiologist",
  "Gynecologist",
  "Neurosurgeon",
  "Dermatologist",
  "Orthopedic Specialist",
  "Dentist",
  "Neurologist",
];
const FIELD =
  "h-[54px] w-full rounded-[10px] border border-[#c9c9c9] bg-white px-4 text-[15px] text-[#333] outline-none focus:border-[#0cad4a]";
const INITIAL = {
  name: "",
  type: "Healthcare Provider",
  specialty: "",
  bio: "",
  phone: "",
  email: "",
  website: "",
  streetAddress: "",
  city: "",
  state: "",
  country: "Nigeria",
  mapLocation: "",
  latitude: "",
  longitude: "",
  facilityId: "",
  serviceProviderId: "",
  serviceTemplateId: "",
  serviceName: "",
  serviceDescription: "",
  qualification: "",
  experience: "",
  workingDays: [],
  dateFrom: "",
  dateTo: "",
  timeSlots: [],
  durationMinutes: 30,
  timezone: "Africa/Lagos",
};
function timeToMinutes(value) {
  const [hours, minutes] = String(value).split(":").map(Number);
  return hours * 60 + minutes;
}
function formatSlotTime(value) {
  const [hours, minutes] = value.split(":").map(Number);
  const hour12 = hours % 12 || 12;
  return `${hour12}:${String(minutes).padStart(2, "0")} ${hours < 12 ? "AM" : "PM"}`;
}
function hasSlotConflict(times, duration) {
  const sorted = [...times].map(timeToMinutes).sort((a, b) => a - b);
  return sorted.some(
    (start, index) =>
      index > 0 && start - sorted[index - 1] < Number(duration)
  );
}
function todayISO() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).formatToParts(new Date());
  const part = (type) => parts.find((item) => item.type === type)?.value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}
function dateAfter89Days(start) {
  if (!start) return "";
  const date = new Date(`${start}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 89);
  return date.toISOString().slice(0, 10);
}
function getDates(from, to, weekdays) {
  if (
    !from ||
    !to ||
    !weekdays.length ||
    to < from ||
    to > dateAfter89Days(from)
  ) {
    return [];
  }
  const names = [
    "Sunday", "Monday", "Tuesday", "Wednesday",
    "Thursday", "Friday", "Saturday",
  ];
  const cursor = new Date(`${from}T00:00:00Z`);
  const end = new Date(`${to}T00:00:00Z`);
  const dates = [];
  for (let count = 0; cursor <= end && count < 90; count++) {
    if (weekdays.includes(names[cursor.getUTCDay()])) {
      dates.push(cursor.toISOString().slice(0, 10));
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return dates;
}
function displayDate(date) {
  if (!date) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(new Date(`${date}T12:00:00Z`));
}
function endTimeForSlot(start, duration) {
  const total = timeToMinutes(start) + Number(duration);
  const hours = String(Math.floor(total / 60)).padStart(2, "0");
  const minutes = String(total % 60).padStart(2, "0");
  return `${hours}:${minutes}`;
}
function normalizeWebsite(value) {
  const trimmed = String(value || "").trim();
  if (!trimmed) return null;
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function coordinatesFromForm(form) {
  const latitude = String(form.latitude ?? "").trim();
  const longitude = String(form.longitude ?? "").trim();
  return {
    latitude: latitude === "" ? null : Number(latitude),
    longitude: longitude === "" ? null : Number(longitude),
  };
}

function getCreatedId(result) {
  return (
    result?.data?.id ||
    result?.data?.provider?.id ||
    result?.data?.service?.id ||
    result?.provider?.id ||
    result?.service?.id ||
    result?.id ||
    ""
  );
}
function Label({ children, required = false }) {
  return (
    <label className="mb-2 block text-[15px] font-semibold text-[#333]">
      {children}
      {required && <span className="ml-1 text-[#0cad4a]">*</span>}
    </label>
  );
}
function Input({ label, icon: Icon, required = false, ...props }) {
  return (
    <div>
      <Label required={required}>{label}</Label>
      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#777]" />
        )}
        <input
          {...props}
          required={required}
          className={`${FIELD} ${Icon ? "pl-10" : ""}`}
        />
      </div>
    </div>
  );
}
export default function ProviderForm() {
  const router = useRouter();
  const fileInputRef = useRef(null);
  const [step, setStep] = useState(1);
  const [serviceMode, setServiceMode] = useState(false);
  const [availabilityMode, setAvailabilityMode] = useState(false);
  const [form, setForm] = useState(INITIAL);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [imageFile, setImageFile] = useState(null);
  // Tracks the actual File object successfully uploaded for this provider.
  // A retry must not recreate the provider or re-upload the same picture.
  const uploadedImageRef = useRef(null);
  const [mapSearch, setMapSearch] = useState("");
  const [mapPreview, setMapPreview] = useState("");
  const [showDates, setShowDates] = useState(false);
  // Keep successful backend stages so retrying does not create duplicates.
  const [createdProviderId, setCreatedProviderId] = useState("");
  const [createdServiceId, setCreatedServiceId] = useState("");
  const [completedAvailability, setCompletedAvailability] = useState([]);
  const completedAvailabilityRef = useRef(new Set());
  // A successful create must never be repeated just because publishing fails.
  const createdAvailabilityIdsRef = useRef(new Map());
  const publishedAvailabilityRef = useRef(new Set());
  const [publishImmediately, setPublishImmediately] = useState(false);
  const [unsupportedMode, setUnsupportedMode] = useState("");
  const {
    providers: liveProviders = [],
    services: liveServices = [],
    loading: directoryLoading,
    errors: directoryErrors = {},
  } = usePinnorAdminData();

  const activeProviders = useMemo(
    () => liveProviders.filter((provider) =>
      provider?.id && String(provider.status || "active").toLowerCase() === "active"
    ),
    [liveProviders]
  );

  const providerServices = useMemo(() => {
    const providerId = String(form.serviceProviderId || "");
    return liveServices.filter((service) => {
      const ownerId = service.providerId || service.provider_id || service.provider?.id;
      return providerId && String(ownerId || "") === providerId &&
        String(service.status || "active").toLowerCase() === "active";
    });
  }, [liveServices, form.serviceProviderId]);

  const selectedAvailabilityService = providerServices.find(
    (service) => String(service.id) === String(form.serviceTemplateId)
  );

  const availableDates = useMemo(
    () => getDates(form.dateFrom, form.dateTo, form.workingDays),
    [form.dateFrom, form.dateTo, form.workingDays]
  );
  const totalAvailabilitySlots =
    availableDates.length * form.timeSlots.length;
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedMode = params.get("mode");
    if (requestedMode === "service") {
  setServiceMode(true);
  setStep(3);
} else if (requestedMode === "availability") {
  setAvailabilityMode(true);
  setStep(4);
}
    setLoading(false);
  }, []);
  useEffect(() => {
    return () => {
      if (imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);
  const isFacility = false;
  const specialties = SPECIALTIES;
  const address = [
    form.streetAddress,
    form.city,
    form.state,
    form.country,
  ].filter(Boolean).join(", ");
  const mapQuery =
    form.latitude.trim() && form.longitude.trim()
      ? `${form.latitude.trim()},${form.longitude.trim()}`
      : mapPreview || address || "Victoria Island, Lagos, Nigeria";
  const mapUrl =
    `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`;
  function change(event) {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: value,
      ...(
        ["streetAddress", "city", "state", "country"].includes(name)
          ? { mapLocation: "" }
          : {}
      ),
    }));
    setError("");
  }
  function pickImage(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (
      !["image/jpeg", "image/png"].includes(file.type) ||
      file.size > 2 * 1024 * 1024
    ) {
      setError("Choose a JPG or PNG image no larger than 2 MB.");
      event.target.value = "";
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setError("");
  }
  function findMap() {
    const query = mapSearch.trim() || address;
    if (query.length < 5) {
      setError("Enter a complete address first.");
      return;
    }
    setMapPreview(query);
    setMapSearch(query);
    setForm((current) => ({
      ...current,
      mapLocation: query,
    }));
    setError("");
  }
  function toggleDay(day) {
    setForm((current) => ({
      ...current,
      workingDays: current.workingDays.includes(day)
        ? current.workingDays.filter((item) => item !== day)
        : [...current.workingDays, day],
    }));
    setError("");
  }
  function toggleTime(time) {
    if (form.timeSlots.includes(time)) {
      setForm((current) => ({
        ...current,
        timeSlots: current.timeSlots.filter((item) => item !== time),
      }));
      setError("");
      return;
    }
    const duration = Number(form.durationMinutes);
    const overlaps = form.timeSlots.some(
      (selected) =>
        Math.abs(timeToMinutes(selected) - timeToMinutes(time)) < duration
    );
    if (overlaps) {
      setError(
        `This time overlaps another appointment. The current duration is ${duration} minutes.`
      );
      return;
    }
    setForm((current) => ({
      ...current,
      timeSlots: [...current.timeSlots, time].sort(),
    }));
    setError("");
  }
  function changeStart(date) {
    const max = dateAfter89Days(date);
    setForm((current) => ({
      ...current,
      dateFrom: date,
      dateTo:
        current.dateTo &&
        current.dateTo >= date &&
        current.dateTo <= max
          ? current.dateTo
          : "",
    }));
    setError("");
  }
  function validate() {
    if (step === 1) {
      if (
        !form.name.trim() ||
        !form.specialty.trim()
      ) {
        return "Enter the provider's name and select a specialty.";
      }
    }
    if (step === 2) {
      if (!/^\+?[\d\s()-]{7,20}$/.test(form.phone.trim())) {
        return "Enter a valid phone number.";
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
        return "Enter a valid email address.";
      }
      if (
        !form.streetAddress.trim() ||
        !form.city.trim() ||
        !form.state ||
        !form.country
      ) {
        return "Complete the address fields.";
      }
      if (!form.mapLocation.trim()) {
        return "Search your location on the map.";
      }
      const website = normalizeWebsite(form.website);
      if (website) {
        try {
          const parsed = new URL(website);
          if (!parsed.hostname || !["http:", "https:"].includes(parsed.protocol)) {
            return "Enter a valid website URL.";
          }
        } catch {
          return "Enter a valid website URL.";
        }
      }
      const latText = form.latitude.trim();
      const lonText = form.longitude.trim();
      if (Boolean(latText) !== Boolean(lonText)) {
        return "Enter both latitude and longitude, or leave both blank.";
      }
      const { latitude, longitude } = coordinatesFromForm(form);
      if (latText && (!Number.isFinite(latitude) || latitude < -90 || latitude > 90)) {
        return "Latitude must be a number between -90 and 90.";
      }
      if (lonText && (!Number.isFinite(longitude) || longitude < -180 || longitude > 180)) {
        return "Longitude must be a number between -180 and 180.";
      }
    }
    if (step === 3) {
  if (!form.serviceName.trim()) {
    return "Enter a service name.";
  }
  if (!DURATIONS.includes(Number(form.durationMinutes))) {
    return "Choose a valid appointment duration.";
  }
}
    if (step === 4) {
      if (availabilityMode) {
        if (!form.serviceProviderId) return "Please select an existing provider.";
        if (!form.serviceTemplateId || !selectedAvailabilityService) {
          return "Please select an active service belonging to this provider.";
        }
        const selectedDuration = Number(
          selectedAvailabilityService.durationMinutes ??
          selectedAvailabilityService.duration_minutes
        );
        if (!DURATIONS.includes(selectedDuration)) {
          return "The selected service uses an unsupported appointment duration.";
        }
      }

      if (!form.workingDays.length) {
        return "Select at least one available weekday.";
      }
      if (!form.dateFrom || !form.dateTo) {
        return "Select an appointment date range.";
      }
      if (form.dateFrom < todayISO()) {
        return "The start date cannot be in the past.";
      }
      if (
        form.dateTo < form.dateFrom ||
        form.dateTo > dateAfter89Days(form.dateFrom)
      ) {
        return "Choose a valid date range of 90 days or less.";
      }
      if (!availableDates.length) {
        return "None of the selected weekdays fall within that date range.";
      }
      if (!form.timeSlots.length) {
        return "Select at least one appointment time.";
      }
      if (hasSlotConflict(form.timeSlots, form.durationMinutes)) {
        return "Some appointment times overlap. Remove conflicting times or reduce the appointment duration.";
      }
      if (!DURATIONS.includes(Number(form.durationMinutes))) {
        return "Choose a valid appointment duration.";
      }
      if (totalAvailabilitySlots > 100) {
        return "You can create a maximum of 100 availability slots in one submission. Reduce the date range or number of selected times.";
      }
    }
    return "";
  }
  function back() {
    if (availabilityMode) {
      router.push("/admin/availability");
      return;
    }
    if (serviceMode) {
      router.push("/admin/services");
      return;
    }

    if (step === 1) {
      router.push("/admin/providers");
      return;
    }
    setStep((current) => current - 1);
    setError("");
  }
async function createProvider(userId) {
  if (createdProviderId) return createdProviderId;
  const result = await pinnorAdminMutation({
    resource: "providers",
    method: "POST",
    data: {
      userId,
      name: form.name.trim(),
      specialty: form.specialty.trim(),
      bio: form.bio.trim() || null,
      email: form.email.trim(),
      phone: form.phone.trim(),
      address,
      description: form.bio.trim() || null,
      website: normalizeWebsite(form.website),
      ...coordinatesFromForm(form),
      // The image is uploaded separately via multipart/form-data after
      // the backend returns the newly created provider ID.
    },
  });
  const providerId = getCreatedId(result);
  console.log("CREATED PROVIDER ID:", providerId);
  if (!providerId) {
    throw new Error(
      "The provider was created, but the API response did not include a provider ID. Please check the Providers page before retrying."
    );
  }
  setCreatedProviderId(providerId);
  return providerId;
}
  async function uploadProviderImage(providerId) {
    if (!imageFile || uploadedImageRef.current === imageFile) return;

    const uploadData = new FormData();
    uploadData.append("image", imageFile, imageFile.name);

    const response = await fetch(
      `/api/pinnor/admin/providers/${encodeURIComponent(providerId)}/image`,
      {
        method: "POST",
        credentials: "same-origin",
        body: uploadData,
        cache: "no-store",
      }
    );

    const result = await response.json().catch(() => null);
    if (!response.ok || result?.success !== true) {
      throw new Error(
        result?.message ||
        result?.error ||
        `Profile picture upload failed (HTTP ${response.status}).`
      );
    }

    uploadedImageRef.current = imageFile;
  }

  async function createService(providerId) {
    if (createdServiceId) return createdServiceId;
    const result = await pinnorAdminMutation({
      resource: "services",
      method: "POST",
      data: {
        providerId,
        name: form.serviceName.trim(),
        durationMinutes: Number(form.durationMinutes),
      },
    });
    const serviceId = getCreatedId(result);
    if (!serviceId) {
      throw new Error(
        "The service request completed, but the API response did not include a service ID. Check the Services page before retrying."
      );
    }
    setCreatedServiceId(serviceId);
    return serviceId;
  }
  async function createAvailability(providerId, serviceId) {
    const today = todayISO();
    if (!form.dateFrom || !form.dateTo || form.dateFrom < today) {
      throw new Error(
        "The selected appointment dates are no longer valid. Please choose a start date from today onward."
      );
    }

    const pendingSlots = [];
    for (const date of availableDates) {
      for (const time of [...form.timeSlots].sort()) {
        const slotKey = `${providerId}_${serviceId}_${date}_${time}`;
        if (completedAvailabilityRef.current.has(slotKey) &&
            (!publishImmediately || publishedAvailabilityRef.current.has(slotKey))) {
          continue;
        }
        pendingSlots.push({ date, time, slotKey });
      }
    }

    for (const slot of pendingSlots) {
      const startTime = new Date(
        `${slot.date}T${slot.time}:00+01:00`
      ).toISOString();
      const endTime = new Date(
        `${slot.date}T${endTimeForSlot(slot.time, form.durationMinutes)}:00+01:00`
      ).toISOString();

      if (new Date(startTime).getTime() <= Date.now()) {
        throw new Error(
          `Appointment ${slot.date} at ${slot.time} is in the past. Choose a future time.`
        );
      }

      // Only create once per slot in the current browser session.
      if (!completedAvailabilityRef.current.has(slot.slotKey)) {
        let result;
        try {
          result = await pinnorAdminMutation({
            resource: "availability",
            method: "POST",
            data: { providerId, serviceId, startTime, endTime },
          });
        } catch (error) {
          throw new Error(
            `Could not create availability for ${slot.date} at ${slot.time}. ` +
            `Backend response: ${error?.message || "Unknown error."}`
          );
        }

        const availabilityId = getCreatedId(result);
        if (availabilityId) {
          createdAvailabilityIdsRef.current.set(slot.slotKey, availabilityId);
        }
        completedAvailabilityRef.current.add(slot.slotKey);
        setCompletedAvailability([...completedAvailabilityRef.current]);
      }

      if (publishImmediately && !publishedAvailabilityRef.current.has(slot.slotKey)) {
        const availabilityId = createdAvailabilityIdsRef.current.get(slot.slotKey);
        if (!availabilityId) {
          throw new Error(
            `Availability for ${slot.date} at ${slot.time} was created, but ` +
            "the API response did not include its slot ID. Do not recreate it. " +
            "Publishing requires the saved availability ID."
          );
        }

        try {
          await pinnorAdminMutation({
            resource: "availability",
            method: "PATCH",
            id: availabilityId,
            action: "publish",
          });
          publishedAvailabilityRef.current.add(slot.slotKey);
        } catch (error) {
          throw new Error(
            `Availability for ${slot.date} at ${slot.time} was created but not published. ` +
            `Publishing failed: ${error?.message || "Unknown error."} ` +
            "Retry on this page to publish the existing slot without recreating it."
          );
        }
      }
    }
  }

async function save() {
  if (saving) return;
  setSaving(true);
  setError("");
  let currentStage = "session";
  let providerId = createdProviderId || "";
  let serviceId = createdServiceId || "";
  try {
    // ADD AVAILABILITY TO AN EXISTING PROVIDER / SERVICE.
    // Do not create another provider or service.
    if (availabilityMode) {
      currentStage = "availability";
      const existingProviderId = form.serviceProviderId?.trim();
      const existingServiceId = form.serviceTemplateId?.trim();
      if (!existingProviderId || !existingServiceId || !selectedAvailabilityService) {
        throw new Error("Select an existing provider and its active service.");
      }
      const validationError = validate();
      if (validationError) throw new Error(validationError);
      await createAvailability(existingProviderId, existingServiceId);
      router.push("/admin/availability");
      router.refresh();
      return;
    }

    // ADD SERVICE TO AN EXISTING PROVIDER
    if (serviceMode) {
      const providerId = form.serviceProviderId?.trim();
      if (!providerId) {
        throw new Error(
          "Please select a healthcare provider."
        );
      }
      if (!form.serviceName.trim()) {
        throw new Error("Please enter a service name.");
      }
      currentStage = "service";
      await createService(providerId);
      router.push("/admin/services");
      router.refresh();
      return;
    }
    // =====================================================
    // STEP 1: VERIFY AUTHENTICATED USER
    // =====================================================
    const sessionResponse = await fetch("/api/auth/me", {
      method: "GET",
      credentials: "same-origin",
      cache: "no-store",
    });
    const session = await sessionResponse
      .json()
      .catch(() => null);
    if (
      !sessionResponse.ok ||
      session?.authenticated !== true ||
      !session?.user?.id
    ) {
      throw new Error(
        session?.error ||
          "Your session has expired. Please log in again."
      );
    }
    // =====================================================
    // STEP 2: CREATE OR REUSE PROVIDER
    // =====================================================
    currentStage = "provider";
    providerId = await createProvider(session.user.id);
    if (!providerId) {
      throw new Error(
        "The backend did not return a provider ID."
      );
    }
    // =====================================================
    // STEP 3: UPLOAD THE CHOSEN PROFILE PICTURE (IF ANY)
    // The provider ID is reused on retry; no duplicate is created.
    // =====================================================
    currentStage = "image";
    await uploadProviderImage(providerId);
    // =====================================================
    // STEP 4: CREATE OR REUSE SERVICE
    // =====================================================
    currentStage = "service";
    serviceId = await createService(providerId);
    if (!serviceId) {
      throw new Error(
        "The backend did not return a service ID."
      );
    }
    // =====================================================
    // STEP 4: CREATE AVAILABILITY
    // =====================================================
    currentStage = "availability";
    await createAvailability(providerId, serviceId);
    // =====================================================
    // STEP 5: COMPLETE
    // =====================================================
    router.push("/admin/providers");
    router.refresh();
  } catch (err) {
    const reason =
      err?.message ||
      "An unexpected error occurred.";
    if (availabilityMode) {
      setError(`Unable to add availability: ${reason}. No provider or service was recreated.`);
    } else if (serviceMode) {
      setError(`Unable to create service: ${reason}. Check Services before retrying.`);
    } else if (currentStage === "session") {
      setError(
        `Session verification failed: ${reason}`
      );
    } else if (currentStage === "provider") {
      setError(
        `Provider creation failed: ${reason}. ` +
          "Check the Providers list before retrying."
      );
    } else if (currentStage === "image") {
      setError(
        `Provider saved successfully, but profile picture upload failed: ${reason}. ` +
          "Retry Save on this page to upload the picture without creating another provider."
      );
    } else if (currentStage === "service") {
      setError(
        `Provider saved successfully, but service creation failed: ${reason}. ` +
          "Do not create another provider. You can retry the save on this page."
      );
    } else if (currentStage === "availability") {
      setError(
        `Provider and service saved successfully, but appointment availability failed: ${reason}. ` +
          "Do not create another provider. You can retry the save on this page."
      );
    } else {
      setError(reason);
    }
    console.error(
      `[Pinnor ProviderForm] Failed at ${currentStage}:`,
      err
    );
  } finally {
    setSaving(false);
  }
}
  function submit(event) {
    event.preventDefault();
    if (saving || loading) return;
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }
if (serviceMode) {
  if (!form.serviceProviderId?.trim()) {
    setError("Please select a healthcare provider.");
    return;
  }
  save();
  return;
}
if (step < 4) {
  setStep((current) => current + 1);
  setError("");
  return;
}
save();
  }
  if (loading) {
    return (
      <div className="p-10 text-[#666]">
        Loading provider form...
      </div>
    );
  }
  if (unsupportedMode) {
    return (
      <div className="mx-auto max-w-[800px] p-8">
        <h1 className="text-2xl font-bold text-[#111]">
          {unsupportedMode === "service"
            ? "Provider service editing"
            : "Provider availability editing"}
        </h1>
        <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          This operation is not enabled yet because the backend update
          contract for this operation has not been confirmed. No changes
          have been made.
        </p>
        <button
          type="button"
          onClick={() => router.push("/admin/providers")}
          className="mt-6 rounded-full bg-[#0cad4a] px-6 py-3 font-semibold text-white"
        >
          Back to Providers
        </button>
      </div>
    );
  }
  const buttonLabel = saving
  ? "Saving..."
  : availabilityMode
    ? "Create Availability"
    : serviceMode
      ? "Create Service"
    : step === 4
      ? "Create Provider"
      : "Next";
  return (
    <div className="mx-auto min-h-screen w-full max-w-[1440px] bg-white">
      <header className="flex min-h-[90px] items-center justify-between border-b border-[#d0d0d0] px-5 py-5 sm:px-[38px]">
        <h1 className="text-[26px] font-bold text-black sm:text-[34px]">
          {availabilityMode ? "Add Appointment Availability" : serviceMode ? "Add Healthcare Service" : "Add Healthcare Provider"}
        </h1>
        <button
          type="button"
          aria-label="Close form"
          onClick={() => router.push("/admin/providers")}
          className="rounded-lg p-2 text-[#f05247] hover:bg-red-50"
        >
          <X className="size-6" />
        </button>
      </header>
      <div className="grid gap-8 px-5 pb-12 pt-9 sm:px-[35px] lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-6">
        <aside className="relative">
          <div className="relative space-y-8">
            <div className="absolute bottom-0 left-[25px] top-9 w-px bg-[#888]" />
            {STEPS.map((label, index) => {
              const number = index + 1;
              const active = step === number;
              return (
                <div
                  key={number}
                  className={`relative flex min-h-[52px] items-center rounded-[10px] border bg-white px-2 ${
                    active ? "border-[#0cad4a]" : "border-[#c3c3c3]"
                  }`}
                >
                  <div
                    className={`flex size-[34px] shrink-0 items-center justify-center rounded-full border text-[15px] ${
                      active
                        ? "border-[#0cad4a] bg-[#0cad4a] font-bold text-white"
                        : number < step
                          ? "border-[#0cad4a] bg-[#e5f8eb] text-[#0cad4a]"
                          : "border-[#999] text-[#555]"
                    }`}
                  >
                    {number < step ? <Check className="size-4" /> : number}
                  </div>
                  <span
                    className={`ml-3 text-[13px] ${
                      active ? "font-bold" : "font-medium text-[#444]"
                    }`}
                  >
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        </aside>
        <section className="min-w-0">
          <h2 className="text-[29px] font-bold text-[#111]">
            {STEPS[step - 1]}
          </h2>
          <p className="mt-1 text-[15px] text-[#555]">
            {step === 1
              ? "Enter the essential details about the healthcare provider."
              : step === 2
                ? "Provide the contact details and location."
                : step === 3
                  ? "Create a service for this provider or choose an existing service as a template."
                  : "Set appointment dates and times for this provider."}
          </p>
          <form onSubmit={submit} noValidate className="mt-7">
            {step === 1 && (
              <div className="grid gap-8 md:grid-cols-2">
                <div className="space-y-7">
                  <Input
                    label="Name"
                    name="name"
                    required
                    value={form.name}
                    onChange={change}
                    placeholder="Enter provider name"
                  />
                  <div>
                    <Label>Profile Picture</Label>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".jpg,.jpeg,.png"
                      className="hidden"
                      onChange={pickImage}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="relative flex h-[260px] w-full flex-col items-center justify-center overflow-hidden rounded-lg border border-dashed border-[#aaa] bg-[#eaf8ef]"
                    >
                      {imagePreview ? (
                        <>
                          <img
                            src={imagePreview}
                            alt="Selected photo"
                            className="absolute inset-0 size-full object-cover"
                          />
                          <span className="relative rounded-full bg-white px-4 py-2 text-[#0cad4a]">
                            Change photo
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="font-semibold text-[#777]">
                            Upload photo
                          </span>
                          <Upload className="my-5 size-12 text-[#0cad4a]" />
                          <span className="text-[13px] text-[#777]">
                            JPG, PNG (Max 2MB)
                          </span>
                        </>
                      )}
                    </button>
                    <p className="mt-2 text-[12px] text-[#888]">
                      {imageFile
                        ? "This picture will be uploaded after the provider is created."
                        : "Optional. JPG or PNG, maximum 2 MB."}
                    </p>
                  </div>
                </div>
                <div className="space-y-7">
                  <div>
                    <Label required>Type</Label>
                    <select
                      value="Healthcare Provider"
                      disabled
                      className={`${FIELD} bg-[#fafafa]`}
                    >
                      <option value="Healthcare Provider">
                        Healthcare Provider
                      </option>
                    </select>
                  </div>
                  <div>
                    <Label required>Specialty / Service</Label>
                    <select
                      name="specialty"
                      value={form.specialty}
                      onChange={change}
                      className={FIELD}
                    >
                      <option value="">Select specialty</option>
                      {specialties.map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <Label>Bio / Description</Label>
                    <textarea
                      name="bio"
                      value={form.bio}
                      onChange={change}
                      placeholder="Add a short description"
                      className="h-[145px] w-full resize-none rounded-[10px] border border-[#ccc] p-4 outline-none focus:border-[#0cad4a]"
                    />
                    <p className="mt-1 text-[12px] text-[#888]">
                    </p>
                  </div>
                </div>
              </div>
            )}
            {step === 2 && (
              <div className="space-y-5">
                <Input
                  label="Phone Number"
                  icon={Phone}
                  name="phone"
                  type="tel"
                  required
                  value={form.phone}
                  onChange={change}
                  placeholder="+234 700 123 4567"
                />
                <Input
                  label="Email Address"
                  icon={Mail}
                  name="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={change}
                  placeholder="info@example.com"
                />
                <Input
                  label="Website (Optional)"
                  icon={Globe}
                  name="website"
                  value={form.website}
                  onChange={change}
                  placeholder="www.example.com"
                />
                <Input
                  label="Street Address"
                  icon={MapPin}
                  name="streetAddress"
                  required
                  value={form.streetAddress}
                  onChange={change}
                  placeholder="13, Gbenga Odeyemi Street"
                />
                <div className="grid gap-5 sm:grid-cols-2">
                  <Input
                    label="City"
                    icon={MapPin}
                    name="city"
                    required
                    value={form.city}
                    onChange={change}
                    placeholder="Victoria Island"
                  />
                  <div>
                    <Label required>State</Label>
                    <div className="relative">
                      <select
                        name="state"
                        value={form.state}
                        onChange={change}
                        className={`${FIELD} appearance-none pr-10`}
                      >
                        <option value="">Select state</option>
                        {STATES.map((state) => (
                          <option key={state} value={state}>
                            {state}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#777]" />
                    </div>
                  </div>
                </div>
                <div>
                  <Label required>Country</Label>
                  <select
                    name="country"
                    value={form.country}
                    onChange={change}
                    className={FIELD}
                  >
                    <option value="Nigeria">Nigeria</option>
                  </select>
                </div>
                <div>
                  <Label required>Location on Map</Label>
                  <p className="mb-3 text-[13px] text-[#777]">
                    Search for the address.
                  </p>
                  <div className="relative h-[340px] overflow-hidden rounded-[11px] border border-[#ccc] bg-[#edf2ed] sm:h-[370px]">
                    <iframe
                      title="Provider location preview"
                      src={mapUrl}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="absolute inset-0 size-full border-0"
                    />
                    <div className="absolute inset-x-4 bottom-4 flex items-center gap-2 rounded-lg border bg-white p-2 shadow-lg sm:inset-x-10">
                      <Search className="ml-2 size-4 text-[#777]" />
                      <input
                        type="search"
                        value={mapSearch}
                        onChange={(event) => setMapSearch(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") {
                            event.preventDefault();
                            findMap();
                          }
                        }}
                        placeholder="Search location..."
                        className="h-9 min-w-0 flex-1 text-[13px] outline-none"
                      />
                      <button
                        type="button"
                        onClick={findMap}
                        className="rounded-lg bg-[#0cad4a] px-4 py-2 text-[13px] font-semibold text-white"
                      >
                        Search
                      </button>
                    </div>
                  </div>
                  {form.mapLocation && (
                    <p className="mt-3 flex gap-2 text-[13px] text-[#0cad4a]">
                      <MapPinned className="size-4" />
                      Map search: {form.mapLocation}
                    </p>
                  )}
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-block text-[12px] text-[#0cad4a] hover:underline"
                  >
                    Open in Google Maps
                  </a>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Latitude (Optional)"
                      name="latitude"
                      type="number"
                      step="any"
                      min="-90"
                      max="90"
                      value={form.latitude}
                      onChange={change}
                      placeholder="e.g. 6.4550"
                    />
                    <Input
                      label="Longitude (Optional)"
                      name="longitude"
                      type="number"
                      step="any"
                      min="-180"
                      max="180"
                      value={form.longitude}
                      onChange={change}
                      placeholder="e.g. 3.3841"
                    />
                  </div>
                  <p className="mt-2 text-[12px] text-[#777]">
                    Map search previews the address; it does not determine exact
                    coordinates. Enter latitude and longitude together if known.
                    These coordinates are saved to the provider record.
                  </p>
                </div>
              </div>
            )}
            {step === 3 && (
              <ProviderServicesStep
                formData={form}
                setFormData={setForm}
                serviceMode={serviceMode}
              />
            )}
            {step === 4 && (
              <div className="space-y-7">

                {availabilityMode && (
                  <div className="space-y-5 rounded-xl border border-[#d2eadb] bg-[#f7fcf9] p-5">
                    <div>
                      <h3 className="text-[18px] font-bold text-[#222]">Existing provider and service</h3>
                      <p className="mt-1 text-[13px] text-[#666]">
                        Add slots without creating another provider or service.
                      </p>
                    </div>
                    <div>
                      <Label required>Healthcare Provider</Label>
                      <select
                        className={FIELD}
                        value={form.serviceProviderId}
                        disabled={saving || directoryLoading}
                        onChange={(event) => {
                          setForm((current) => ({
                            ...current,
                            serviceProviderId: event.target.value,
                            serviceTemplateId: "",
                            durationMinutes: 30,
                            timeSlots: [],
                          }));
                          completedAvailabilityRef.current.clear();
                          createdAvailabilityIdsRef.current.clear();
                          publishedAvailabilityRef.current.clear();
                          setCompletedAvailability([]);
                          setError("");
                        }}
                      >
                        <option value="">Select provider</option>
                        {activeProviders.map((provider) => (
                          <option key={provider.id} value={provider.id}>{provider.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <Label required>Existing Service</Label>
                      <select
                        className={FIELD}
                        value={form.serviceTemplateId}
                        disabled={saving || directoryLoading || !form.serviceProviderId}
                        onChange={(event) => {
                          const service = providerServices.find(
                            (item) => String(item.id) === event.target.value
                          );
                          const duration = Number(
                            service?.durationMinutes ?? service?.duration_minutes
                          );
                          setForm((current) => ({
                            ...current,
                            serviceTemplateId: event.target.value,
                            durationMinutes: Number.isFinite(duration) ? duration : 30,
                            timeSlots: [],
                          }));
                          completedAvailabilityRef.current.clear();
                          createdAvailabilityIdsRef.current.clear();
                          publishedAvailabilityRef.current.clear();
                          setCompletedAvailability([]);
                          setError("");
                        }}
                      >
                        <option value="">Select service</option>
                        {providerServices.map((service) => (
                          <option key={service.id} value={service.id}>{service.name}</option>
                        ))}
                      </select>
                      {form.serviceProviderId && providerServices.length === 0 && !directoryLoading && (
                        <p className="mt-2 text-[12px] text-amber-700">
                          No active services were returned for this provider. Create a service first.
                        </p>
                      )}
                    </div>
                    {directoryLoading && <p className="text-[12px] text-[#666]">Loading providers and services...</p>}
                    {(directoryErrors.providers || directoryErrors.services) && (
                      <p role="alert" className="text-[12px] text-red-600">
                        Unable to load providers or services. Refresh and retry.
                      </p>
                    )}
                  </div>
                )}
                <div>
                  <Label required>Days Available</Label>
                  <p className="mb-3 text-[14px] text-[#777]">
                    Select the days this provider is available.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {DAYS.map(([short, name]) => {
                      const chosen = form.workingDays.includes(name);
                      return (
                        <button
                          key={name}
                          type="button"
                          aria-pressed={chosen}
                          onClick={() => toggleDay(name)}
                          className={`h-10 min-w-[65px] rounded-[15px] px-4 text-[14px] font-semibold ${
                            chosen
                              ? "bg-[#0cad4a] text-white"
                              : "bg-[#eceaea] text-[#777]"
                          }`}
                        >
                          {short}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <Label required>Select Date Range</Label>
                  <p className="mb-3 text-[14px] text-[#777]">
                    Choose the date range for available appointments.
                  </p>
                  <div className="relative">
                    <button
                      type="button"
                      aria-expanded={showDates}
                      onClick={() => setShowDates((value) => !value)}
                      className={`${FIELD} flex items-center gap-3 text-left`}
                    >
                      <CalendarDays className="size-5 text-[#777]" />
                      <span className="flex-1 text-[#666]">
                        {form.dateFrom && form.dateTo
                          ? `${displayDate(form.dateFrom)} - ${displayDate(form.dateTo)}`
                          : "Select date range"}
                      </span>
                      <ChevronDown className="size-4 text-[#666]" />
                    </button>
                    {showDates && (
                      <div className="absolute left-0 right-0 top-[62px] z-30 rounded-xl border bg-white p-4 shadow-xl">
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <Label>Start Date</Label>
                            <input
                              className={FIELD}
                              type="date"
                              min={todayISO()}
                              value={form.dateFrom}
                              onChange={(event) => changeStart(event.target.value)}
                            />
                          </div>
                          <div>
                            <Label>End Date</Label>
                            <input
                              className={FIELD}
                              type="date"
                              min={form.dateFrom || todayISO()}
                              max={
                                form.dateFrom
                                  ? dateAfter89Days(form.dateFrom)
                                  : undefined
                              }
                              value={form.dateTo}
                              onChange={(event) => {
                                setForm((current) => ({
                                  ...current,
                                  dateTo: event.target.value,
                                }));
                                setError("");
                              }}
                            />
                          </div>
                        </div>
                        <div className="mt-4 flex items-center justify-between">
                          <span className="text-[12px] text-[#777]">
                            Maximum: 90 days
                          </span>
                          <button
                            type="button"
                            onClick={() => setShowDates(false)}
                            className="rounded-full bg-[#0cad4a] px-5 py-2 text-[13px] text-white"
                          >
                            Done
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                  {form.dateFrom && form.dateTo && (
                    <p className="mt-2 text-[12px] text-[#0cad4a]">
                      {availableDates.length} matching appointment dates
                    </p>
                  )}
                </div>
                <div>
                  <Label required>Time Slots</Label>
                  <p className="mb-3 text-[14px] text-[#777]">
                    Select the available appointment times.
                  </p>
                  <div className="grid max-w-[560px] grid-cols-3 gap-3 sm:grid-cols-4">
                    {TIMES.map((time) => {
                      const chosen = form.timeSlots.includes(time);
                      return (
                        <button
                          type="button"
                          key={time}
                          aria-pressed={chosen}
                          onClick={() => toggleTime(time)}
                          className={`h-[43px] rounded-[11px] border px-2 text-[14px] font-semibold ${
                            chosen
                              ? "border-[#78cba0] bg-[#e7faf0] text-[#555]"
                              : "border-[#bfbfbf] bg-white text-[#666]"
                          }`}
                        >
                          {formatSlotTime(time)}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <Label required>Appointment Duration</Label>
                  <div className="relative">
                    <Clock3 className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-[#777]" />
                    <select
                      value={form.durationMinutes}
                      disabled={availabilityMode}
                      onChange={(event) => {
                        setForm((current) => ({
                          ...current,
                          durationMinutes: Number(event.target.value),
                        }));
                        setError("");
                      }}
                      className={`${FIELD} appearance-none pl-11 pr-10`}
                    >
                      {DURATIONS.map((duration) => (
                        <option key={duration} value={duration}>
                          {duration} minutes
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-[#666]" />
                  </div>
                </div>
                <div>
                  <Label>Timezone</Label>
                  <div className="relative">
                    <Globe className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#777]" />
                    <input
                      value="Africa/Lagos"
                      readOnly
                      className={`${FIELD} bg-[#fafafa] pl-11 text-[#777]`}
                    />
                  </div>
                </div>
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[#d2eadb] bg-[#f7fcf9] p-4">
                  <input
                    type="checkbox"
                    checked={publishImmediately}
                    disabled={saving}
                    onChange={(event) => {
                      setPublishImmediately(event.target.checked);
                      setError("");
                    }}
                    className="mt-1 size-4 accent-[#0cad4a]"
                  />
                  <span>
                    <span className="block text-[14px] font-semibold text-[#333]">
                      Publish appointment slots immediately
                    </span>
                    <span className="mt-1 block text-[12px] leading-5 text-[#666]">
                      Optional and off by default. Published slots may become visible
                      to patients. Leave unchecked to save them as unpublished.
                    </span>
                  </span>
                </label>
                {availableDates.length > 0 && form.timeSlots.length > 0 && (
                  <div className="rounded-xl border border-[#d2eadb] bg-[#f7fcf9] p-4 text-[13px] text-[#666]">
                    <p className="font-bold text-[#333]">
                      Availability Summary
                    </p>
                    <p className="mt-2">
                      {availableDates.length} dates ·{" "}
                      {form.timeSlots.length} slots each day ·{" "}
                      {form.durationMinutes} minutes per appointment
                    </p>
                    <p className="mt-1">
                      Total slots to create: {totalAvailabilitySlots}
                    </p>
                    <p className="mt-1 text-[12px] text-[#777]">
                    </p>
                    {totalAvailabilitySlots > 100 && (
                      <p className="mt-2 font-semibold text-red-600">
                        Maximum 100 slots per submission. Reduce your
                        date range or selected times.
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
            {error && (
              <p
                role="alert"
                className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-[14px] text-red-600"
              >
                {error}
              </p>
            )}
            {completedAvailability.length > 0 && (
              <p className="mt-3 text-[12px] text-[#777]">
                {completedAvailability.length} availability slots
                successfully created so far. If a later request fails,
                retrying will reuse those completed slots. If publishing was selected,
                unpublished slots with known IDs will be retried without recreation.
              </p>
            )}
            <div className="mt-12 flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={back}
                disabled={saving}
                className="inline-flex h-10 items-center gap-2 rounded-full border border-[#9bdec0] px-6 text-[14px] font-semibold text-[#0cad4a] disabled:opacity-50"
              >
                <ArrowLeft className="size-4" />
                Back
              </button>
              <div className="ml-auto flex items-center gap-4">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => router.push("/admin/providers")}
                  className="h-10 rounded-full border border-[#f08075] px-6 text-[14px] font-semibold text-[#f05247] disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-[#0cad4a] px-6 text-[14px] font-semibold text-white disabled:opacity-50"
                >
                  {buttonLabel}
                  {step === 4 ? (
                    <Check className="size-4" />
                  ) : (
                    <ArrowRight className="size-4" />
                  )}
                </button>
              </div>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
