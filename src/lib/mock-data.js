

/**
 * PINNOR FRONTEND MOCK DATA
 *
 * Centralized temporary data for the Pinnor MVP.
 * Replace with backend API responses when Kelvin's API is ready.
 */

// ============================================================
// FACILITIES
// ============================================================

export const MOCK_FACILITIES = [
  {
    id: "royal-medical-centre",
    name: "Royal Medical Centre",
    type: "General Hospital",
    location: "Victoria Island, Lagos",
  },
];

// ============================================================
// DEPARTMENTS
// ============================================================

export const MOCK_DEPARTMENTS = [
  {
    id: "general-medicine",
    name: "General Medicine",
  },
  {
    id: "pediatrics",
    name: "Pediatrics",
  },
  {
    id: "cardiology",
    name: "Cardiology",
  },
  {
    id: "gynecology",
    name: "Gynecology",
  },
  {
    id: "dermatology",
    name: "Dermatology",
  },
  {
    id: "orthopedics",
    name: "Orthopedics",
  },
  {
    id: "neurosurgery",
    name: "Neurosurgery",
  },
];

// ============================================================
// SERVICE CATEGORIES — PINNOR FIGMA
// ============================================================

export const MOCK_SERVICE_CATEGORIES = [
  "General Medicine",
  "Cardiology",
  "Pediatrics",
  "Dermatology",
  "Gynecology",
  "Orthopedics",
  "Dental Care",
  "Neurology",
];

// ============================================================
// PROVIDERS / DOCTORS
// ============================================================

export const MOCK_PROVIDERS = [
  // ==========================================================
  // 1. DR. SARAH JOHNSON
  // ==========================================================

  {
    id: "sarah-johnson",
    name: "Dr. Sarah Johnson",
    specialty: "General Practitioner",
    departmentId: "general-medicine",
    facilityId: "royal-medical-centre",
    location: "Victoria Island, Lagos",

    image:
      "/images/providers/sarah-johnson.png",

    experience: "5 years experience",
    qualification: "MBBS",
    licenseNumber: "MD/12345",

    shortBio:
      "Experienced general practitioner providing comprehensive primary and preventive healthcare for adults.",

    about:
      "Dr. Sarah Johnson is a dedicated general practitioner with over 5 years experience in providing quality, compassionate healthcare. She is committed to helping patients achieve better health through preventive care, accurate diagnosis and effective treatment.",

    languages: ["English", "Yoruba"],

    workingHours: [
      "Monday - Friday: 8:00 AM - 5:00 PM",
      "Saturday: 9:00 AM - 2:00 PM",
    ],

    services: [
      {
        id: "general-consultation",
        name: "General Consultation",
        duration: "30 min",
      },
      {
        id: "follow-up-consultation",
        name: "Follow-up Consultation",
        duration: "30 min",
      },
    ],
  },

  // ==========================================================
  // 2. DR. MICHAEL OKAFOR
  // ==========================================================

  {
    // Existing ID retained for compatibility
    // with the current booking routes.
    id: "michael-ade",

    name: "Dr. Michael Okafor",
    specialty: "Gynecologist",
    departmentId: "gynecology",
    facilityId: "royal-medical-centre",
    location: "Victoria Island, Lagos",

    image:
      "/images/providers/michael-okafor.png",

    experience: "8 years experience",
    qualification: "MBBS, FWACP",
    licenseNumber: "MD/23456",

    shortBio:
      "Gynecologist providing consultations, preventive care and support for women's reproductive health.",

    about:
      "Dr. Michael Okafor provides gynecological consultations, reproductive health assessments and preventive healthcare services. His practice focuses on helping patients understand and manage their reproductive health needs.",

    languages: ["English"],

    workingHours: [
      "Monday - Friday: 9:00 AM - 4:00 PM",
      "Saturday: 9:00 AM - 1:00 PM",
    ],

    services: [
      {
        id: "gynecology-consultation",
        name: "Gynecology Consultation",
        duration: "30 min",
      },
      {
        id: "gynecology-follow-up",
        name: "Gynecology Follow-up",
        duration: "30 min",
      },
    ],
  },

  // ==========================================================
  // 3. DR. FUNKE BALOGUN
  // ==========================================================

  {
    id: "funke-balogun",
    name: "Dr. Funke Balogun",
    specialty: "Pediatrician",
    departmentId: "pediatrics",
    facilityId: "royal-medical-centre",
    location: "Victoria Island, Lagos",

    image:
      "/images/providers/funke-balogun.png",

    experience: "9 years experience",
    qualification: "MBBS, FWACP",
    licenseNumber: "MD/34567",

    shortBio:
      "Pediatric specialist providing compassionate healthcare for infants, children and adolescents.",

    about:
      "Dr. Funke Balogun provides pediatric consultations, preventive care and treatment for common childhood illnesses.",

    languages: ["English", "Yoruba"],

    workingHours: [
      "Monday - Friday: 8:00 AM - 4:00 PM",
      "Saturday: 9:00 AM - 2:00 PM",
    ],

    services: [
      {
        id: "pediatric-consultation",
        name: "Pediatric Consultation",
        duration: "30 min",
      },
    ],
  },

  // ==========================================================
  // 4. DR. HASSAN ABUBAKAR
  // ==========================================================

  {
    // Existing ID retained for compatibility
    // with the current booking routes.
    id: "tunde-okafor",

    name: "Dr. Hassan Abubakar",
    specialty: "Cardiologist",
    departmentId: "cardiology",
    facilityId: "royal-medical-centre",
    location: "Victoria Island, Lagos",

    image:
      "/images/providers/hassan-abubakar.png",

    experience: "7 years experience",
    qualification: "MBBS, FMCP",
    licenseNumber: "MD/45678",

    shortBio:
      "Cardiologist providing cardiovascular assessments, preventive heart care and specialist consultations.",

    about:
      "Dr. Hassan Abubakar provides consultations for patients with cardiovascular health concerns. His services include heart health assessments, preventive consultations and ongoing cardiovascular care.",

    languages: ["English", "Yoruba"],

    workingHours: [
      "Monday - Friday: 10:00 AM - 5:00 PM",
    ],

    services: [
      {
        id: "cardiology-consultation",
        name: "Cardiology Consultation",
        duration: "30 min",
      },
      {
        id: "cardiology-follow-up",
        name: "Cardiology Follow-up",
        duration: "30 min",
      },
    ],
  },

  // ==========================================================
  // 5. DR. FRANCIS NWOSU
  // ==========================================================

  {
    // Existing ID retained for compatibility
    // with the current booking routes.
    id: "chioma-nwosu",

    name: "Dr. Francis Nwosu",
    specialty: "Neurosurgeon",
    departmentId: "neurosurgery",
    facilityId: "royal-medical-centre",
    location: "Victoria Island, Lagos",

    image:
      "/images/providers/francis-nwosu.png",

    experience: "11 years experience",
    qualification: "MBBS, FWACS",
    licenseNumber: "MD/56789",

    shortBio:
      "Neurosurgeon providing specialist assessment and consultations for neurological and spinal conditions.",

    about:
      "Dr. Francis Nwosu provides specialist consultations for conditions affecting the brain, spine and nervous system. His clinical interests include neurological assessment, spinal disorders and neurosurgical evaluation.",

    languages: ["English", "Igbo"],

    workingHours: [
      "Monday - Friday: 9:00 AM - 5:00 PM",
    ],

    services: [
      {
        id: "neurosurgery-consultation",
        name: "Neurosurgery Consultation",
        duration: "30 min",
      },
      {
        id: "neurological-assessment",
        name: "Neurological Assessment",
        duration: "30 min",
      },
    ],
  },



  // Legacy providers retained for compatibility

  {
    id: "provider-1",
    name: "Dr. Ada Okafor",
    specialty: "General Practitioner",
    departmentId: "general-medicine",
    facilityId: "pinnor-medical-centre",
    location: "Lagos",
    image: null,
    experience: "8 years experience",
    qualification: "MBBS",
    licenseNumber: "MD/78901",

    shortBio:
      "General practitioner providing primary healthcare and routine medical consultations.",

    about:
      "Dr. Ada Okafor is a general practitioner providing primary healthcare and routine medical consultations.",

    languages: ["English", "Yoruba"],

    workingHours: [
      "Monday - Friday: 8:00 AM - 5:00 PM",
    ],

    services: [
      {
        id: "general-consultation-ada",
        name: "General Consultation",
        duration: "30 min",
      },
    ],
  },

  {
    id: "provider-2",
    name: "Dr. Tunde Adebayo",
    specialty: "Cardiologist",
    departmentId: "cardiology",
    facilityId: "pinnor-specialist-clinic",
    location: "Lagos",
    image: null,
    experience: "10 years experience",
    qualification: "MBBS, FWACP",
    licenseNumber: "MD/89012",

    shortBio:
      "Cardiologist providing specialist cardiovascular consultations and follow-up care.",

    about:
      "Dr. Tunde Adebayo provides specialist cardiovascular consultations and follow-up care.",

    languages: ["English"],

    workingHours: [
      "Monday - Friday: 9:00 AM - 4:00 PM",
    ],

    services: [
      {
        id: "cardiology-consultation-tunde",
        name: "Cardiology Consultation",
        duration: "30 min",
      },
    ],
  },
];

// ============================================================
// APPOINTMENT TIME SLOTS
// ============================================================

// Every appointment lasts 30 minutes.
export const APPOINTMENT_DURATION_MINUTES = 30;

// The same standard appointment start times are offered
// across the Pinnor platform.
//
// A doctor's individual working hours may exclude
// some of these times.

export const MOCK_APPOINTMENT_SLOTS = [
  // Morning
  "08:00 AM",
  "08:30 AM",
  "09:00 AM",
  "09:30 AM",

  // Afternoon
  "12:00 PM",
  "12:30 PM",
  "01:00 PM",
  "01:30 PM",

  // Evening
  "04:00 PM",
  "04:30 PM",
  "05:00 PM",
];

// ============================================================
// WORKING HOURS HELPERS
// ============================================================

const WEEKDAY_NUMBERS = {
  sunday: 0,
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
};

function timeToMinutes(time) {
  const match =
    /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(
      String(time).trim()
    );

  if (!match) return null;

  const hour = Number(match[1]);
  const minute = Number(match[2]);
  const period = match[3].toUpperCase();

  if (
    hour < 1 ||
    hour > 12 ||
    minute > 59
  ) {
    return null;
  }

  return (
    (hour % 12) * 60 +
    minute +
    (period === "PM" ? 720 : 0)
  );
}

function expandWorkingDays(dayText) {
  const normalized = dayText
    .trim()
    .toLowerCase();

  if (normalized.includes(" - ")) {
    const [startName, endName] =
      normalized.split(/\s+-\s+/);

    const start = WEEKDAY_NUMBERS[startName];
    const end = WEEKDAY_NUMBERS[endName];

    if (
      start === undefined ||
      end === undefined
    ) {
      return [];
    }

    const days = [];
    let current = start;

    for (let index = 0; index < 7; index++) {
      days.push(current);

      if (current === end) break;

      current = (current + 1) % 7;
    }

    return days;
  }

  const day = WEEKDAY_NUMBERS[normalized];

  return day === undefined ? [] : [day];
}

function getWorkingHoursByWeekday(provider) {
  const schedule = {};

  for (
    const entry of provider.workingHours || []
  ) {
    const match =
      /^(.+?):\s*(\d{1,2}:\d{2}\s*[AP]M)\s*-\s*(\d{1,2}:\d{2}\s*[AP]M)$/i.exec(
        entry.trim()
      );

    if (!match) continue;

    const days = expandWorkingDays(match[1]);
    const opening = timeToMinutes(match[2]);
    const closing = timeToMinutes(match[3]);

    if (
      opening === null ||
      closing === null ||
      closing <= opening
    ) {
      continue;
    }

    for (const day of days) {
      schedule[day] = {
        opening,
        closing,
      };
    }
  }

  return schedule;
}

function getStandardWorkingSlots(
  opening,
  closing,
  duration = APPOINTMENT_DURATION_MINUTES
) {
  // Return only standard times that fit completely
  // within the doctor's shift.
  return MOCK_APPOINTMENT_SLOTS.filter(
    (slot) => {
      const start = timeToMinutes(slot);

      return (
        start !== null &&
        start >= opening &&
        start + duration <= closing
      );
    }
  );
}

// ============================================================
// PROVIDER AVAILABILITY
// ============================================================

// Weekdays:
// 0 = Sunday
// 1 = Monday
// 2 = Tuesday
// 3 = Wednesday
// 4 = Thursday
// 5 = Friday
// 6 = Saturday
//
// These weekday lists are preserved from
// your original mock-data.js.
//
// Working hours and the standard slot list
// further restrict availability.

export const MOCK_PROVIDER_AVAILABILITY = {
  "sarah-johnson": {
    weekdays: [1, 2, 3, 4, 5],
  },

  "michael-ade": {
    weekdays: [1, 3, 5],
  },

  "funke-balogun": {
    weekdays: [2, 3, 4, 6],
  },

  "tunde-okafor": {
    weekdays: [1, 2, 4],
  },

  "chioma-nwosu": {
    weekdays: [1, 3, 4, 5],
  },

  "daniel-eze": {
    weekdays: [2, 4, 5],
  },

  "provider-1": {
    weekdays: [1, 2, 3, 4, 5],
  },

  "provider-2": {
    weekdays: [1, 3, 5],
  },
};

// ============================================================
// HELPER FUNCTIONS
// ============================================================

export function getFacilityById(id) {
  return MOCK_FACILITIES.find(
    (facility) => facility.id === id
  );
}

export function getDepartmentById(id) {
  return MOCK_DEPARTMENTS.find(
    (department) => department.id === id
  );
}

export function getProviderById(id) {
  return MOCK_PROVIDERS.find(
    (provider) => provider.id === id
  );
}

export function getProvidersBySelection(
  facilityId,
  departmentId
) {
  return MOCK_PROVIDERS.filter(
    (provider) =>
      provider.facilityId === facilityId &&
      provider.departmentId === departmentId
  ).map((provider) => {
    const facility = getFacilityById(
      provider.facilityId
    );

    const department = getDepartmentById(
      provider.departmentId
    );

    return {
      ...provider,
      facilityName:
        facility?.name || "Healthcare Facility",
      departmentName:
        department?.name || provider.specialty,
    };
  });
}

// ============================================================
// PROVIDER AVAILABILITY HELPER
// ============================================================

export function getProviderAvailability(providerId) {
  const provider = getProviderById(providerId);

  const availability =
    MOCK_PROVIDER_AVAILABILITY[providerId];

  if (!provider || !availability) {
    return {
      weekdays: [],
      slots: [],
      slotsByWeekday: {},
      unavailableDates: [],
    };
  }

  const workingHours =
    getWorkingHoursByWeekday(provider);

  const slotsByWeekday = {};

  for (
    const day of availability.weekdays || []
  ) {
    const hours = workingHours[day];

    if (!hours) continue;

    slotsByWeekday[day] =
      getStandardWorkingSlots(
        hours.opening,
        hours.closing
      );
  }

  return {
    ...availability,

    // Each weekday has only the standard time
    // slots allowed by this doctor's working hours.
    slotsByWeekday,

    // Avoid offering unrestricted shared slots.
    slots: [],
  };
}

// ============================================================
// ADMIN DASHBOARD MOCK DATA
// ============================================================

export const MOCK_ADMIN_STATS = [
  {
    id: "providers",
    label: "Healthcare Providers",
    value: 12,
    change: "2 new this week",
  },
  {
    id: "services",
    label: "Services",
    value: 8,
    change: "1 new this week",
  },
  {
    id: "slots",
    label: "Available Slots",
    value: 30,
    change: "6 new",
  },
  {
    id: "bookings",
    label: "Total Bookings",
    value: 36,
    change: "8% new",
  },
];

// ============================================================
// ADMIN SERVICES MOCK DATA
// ============================================================

export const MOCK_ADMIN_SERVICES = [
  {
    id: "general-consultation",
    name: "General Consultation",
    category: "General Medicine",
    status: "Active",
  },
  {
    id: "cardiology-consultation",
    name: "Cardiology Consultation",
    category: "Cardiology",
    status: "Active",
  },
  {
    id: "pediatrics-consultation",
    name: "Pediatrics Consultation",
    category: "Pediatrics",
    status: "Active",
  },
  {
    id: "dermatology-consultation",
    name: "Dermatology Consultation",
    category: "Dermatology",
    status: "Active",
  },
  {
    id: "orthopedic-consultation",
    name: "Orthopedic Consultation",
    category: "Orthopedics",
    status: "Active",
  },
  {
    id: "dental-care",
    name: "Dental Care",
    category: "Dental",
    status: "Active",
  },
];

// ============================================================
// ADMIN USERS MOCK DATA
// ============================================================

export const MOCK_ADMIN_USERS = [
  {
    id: "admin-1",
    name: "Admin User",
    email: "admin@pinnor.com",
    role: "Administrator",
    status: "Active",
    image: "/images/testimonial-emmanuel.jpg",
  },
  {
    id: "admin-2",
    name: "Ngozi Patience",
    email: "facility@pinnor.com",
    role: "Facility Manager",
    status: "Active",
    image: "/images/testimonial-daniel.jpg",
  },
  {
    id: "admin-3",
    name: "Dr. Tunde Okafor",
    email: "provider@pinnor.com",
    role: "Provider",
    status: "Active",
    image: "/images/testimonial-ngozi.jpg",
  },
  {
    id: "admin-4",
    name: "Aisha Bello",
    email: "reception@pinnor.com",
    role: "Receptionist",
    status: "Active",
    image: "/images/testimonial-easter.jpg",
  },
];

// ============================================================
// ADMIN BOOKINGS MOCK DATA
// ============================================================

export const MOCK_ADMIN_BOOKINGS = [
  {
    id: "booking-1",
    patient: "Ade James",
    service: "General Consultation",
    provider: "Dr. Sarah Johnson",
    date: "6 Oct 2026",
    time: "10:00 AM",
    status: "Confirmed",
    image: "/images/testimonial-emmanuel.jpg",
  },
  {
    id: "booking-2",
    patient: "Tunde Lawal",
    service: "Cardiology Consultation",
    provider: "Dr. Michael Ade",
    date: "6 Oct 2026",
    time: "11:30 AM",
    status: "Confirmed",
    image: "/images/testimonial-daniel.jpg",
  },
  {
    id: "booking-3",
    patient: "Bisi Adeyemi",
    service: "Pediatric Consultation",
    provider: "Dr. Funke Balogun",
    date: "7 Oct 2026",
    time: "09:00 AM",
    status: "Approved",
    image: "/images/testimonial-ngozi.jpg",
  },
  {
    id: "booking-4",
    patient: "Kemi Adebayo",
    service: "Dermatology Consultation",
    provider: "Dr. Tunde Okafor",
    date: "7 Oct 2026",
    time: "02:00 PM",
    status: "Confirmed",
    image: "/images/testimonial-easter.jpg",
  },
  {
    id: "booking-5",
    patient: "Chinedu Okafor",
    service: "Dental Care",
    provider: "Dr. Chioma Nwosu",
    date: "8 Oct 2026",
    time: "01:00 PM",
    status: "Approved",
    image: "/images/testimonial-daniel.jpg",
  },
];
