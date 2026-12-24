
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

const AppointmentContext = createContext(null);

const STORAGE_KEY = "hms_appointments";

const VALID_STATUSES = [
  "Waiting",
  "Checked In",
  "Completed",
  "Cancelled",
];

// Known department codes
const DEPARTMENT_CODES = {
  cardiology: "CAR",
  general: "GEN",
  neurology: "NEU",
  orthopedics: "ORT",
  pediatrics: "PED",
  dermatology: "DER",
  ent: "ENT",
  ophthalmology: "OPH",
  gynecology: "GYN",
  urology: "URO",
  dentistry: "DEN",
  psychiatry: "PSY",
  oncology: "ONC",
  radiology: "RAD",
  laboratory: "LAB",
};

const getToday = () => {
  const now = new Date();

  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
};

// Normalize department names
const normalizeDepartment = (department) => {
  return String(department || "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
};

// Generate department code dynamically
const getDepartmentCode = (department) => {
  const normalized = normalizeDepartment(department);

  if (!normalized) return "OTH";

  if (DEPARTMENT_CODES[normalized]) {
    return DEPARTMENT_CODES[normalized];
  }

  // Unknown departments get their own code.
  // Example: "Dental Care" -> "DEN"
  const words = normalized
    .replace(/[^a-z0-9 ]/g, "")
    .split(" ")
    .filter(Boolean);

  if (words.length > 1) {
    return words
      .map((word) => word[0])
      .join("")
      .slice(0, 3)
      .toUpperCase();
  }

  return words[0].slice(0, 3).toUpperCase();
};

// Read appointment date
const getAppointmentDate = (appointment) => {
  return (
    appointment.appointmentDate ||
    appointment.date ||
    getToday()
  );
};

// Read existing token
const getExistingToken = (appointment) => {
  return (
    appointment.tokenNumber ||
    appointment.token ||
    ""
  );
};

// Load appointments safely
const loadAppointments = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return [];

    const parsed = JSON.parse(saved);

    return Array.isArray(parsed)
      ? parsed.filter(
          (item) =>
            item &&
            typeof item === "object" &&
            !Array.isArray(item)
        )
      : [];
  } catch (error) {
    console.error("Error loading appointments:", error);
    return [];
  }
};

// Generate unique appointment ID
const generateAppointmentId = (appointments) => {
  let id;

  do {
    id = `APT-${Date.now()
      .toString(36)
      .toUpperCase()}-${Math.random()
      .toString(36)
      .slice(2, 7)
      .toUpperCase()}`;
  } while (appointments.some((item) => item.id === id));

  return id;
};

// Generate department-wise and date-wise token
const generateToken = (
  appointments,
  department,
  appointmentDate
) => {
  const departmentCode = getDepartmentCode(department);

  const tokenPattern = new RegExp(
    `^T-${departmentCode}:(\\d+)$`
  );

  let highestNumber = 0;

  appointments.forEach((item) => {
    const sameDepartment =
      getDepartmentCode(item.department) === departmentCode;

    const sameDate =
      getAppointmentDate(item) === appointmentDate;

    if (!sameDepartment || !sameDate) return;

    const existingToken = String(getExistingToken(item));

    const match = existingToken.match(tokenPattern);

    if (match) {
      highestNumber = Math.max(
        highestNumber,
        Number(match[1])
      );
    }
  });

  const nextNumber = highestNumber + 1;

  return `T-${departmentCode}:${String(nextNumber).padStart(3, "0")}`;
};

// Custom hook
export const useAppointments = () => {
  const context = useContext(AppointmentContext);

  if (!context) {
    throw new Error(
      "useAppointments must be used inside AppointmentProvider"
    );
  }

  return context;
};

export function AppointmentProvider({ children }) {
  const [appointments, setAppointments] = useState(loadAppointments);

  // Always keep the latest appointment list available
  const appointmentsRef = useRef(appointments);

  useEffect(() => {
    appointmentsRef.current = appointments;

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(appointments)
      );
    } catch (error) {
      console.error("Error saving appointments:", error);
    }
  }, [appointments]);

  // Add appointment
  const addAppointment = (data) => {
    if (!data || typeof data !== "object") {
      throw new Error("Invalid appointment details.");
    }

    const department = String(data.department || "").trim();

    if (!department) {
      throw new Error(
        "Please select a department before booking."
      );
    }

    const appointmentDate =
      data.appointmentDate ||
      data.date ||
      getToday();

    // Use the latest data, not an outdated state snapshot
    const currentAppointments = appointmentsRef.current;

    const tokenNumber = generateToken(
      currentAppointments,
      department,
      appointmentDate
    );

    const appointmentId = generateAppointmentId(
      currentAppointments
    );

    const newAppointment = {
      ...data,

      id: appointmentId,

      department,

      date: appointmentDate,
      appointmentDate,

      token: tokenNumber,
      tokenNumber,

      status: data.status || "Waiting",

      createdAt: new Date().toISOString(),
    };

    const updatedAppointments = [
      newAppointment,
      ...currentAppointments,
    ];

    // Update ref immediately to prevent duplicate tokens
    appointmentsRef.current = updatedAppointments;

    setAppointments(updatedAppointments);

    console.log("Appointment created:", newAppointment);
    console.log("Generated department token:", tokenNumber);

    return newAppointment;
  };

  // Update appointment status
  const updateStatus = (id, status) => {
    if (!VALID_STATUSES.includes(status)) {
      console.error("Invalid appointment status:", status);
      return false;
    }

    const currentAppointments = appointmentsRef.current;

    const exists = currentAppointments.some(
      (item) => item.id === id
    );

    if (!exists) return false;

    const updatedAppointments = currentAppointments.map(
      (item) =>
        item.id === id
          ? {
              ...item,
              status,
              updatedAt: new Date().toISOString(),
            }
          : item
    );

    appointmentsRef.current = updatedAppointments;
    setAppointments(updatedAppointments);

    return true;
  };

  // Update appointment details without changing its token
  const updateAppointment = (id, changes) => {
    if (
      !changes ||
      typeof changes !== "object" ||
      Array.isArray(changes)
    ) {
      return false;
    }

    if (
      changes.status !== undefined &&
      !VALID_STATUSES.includes(changes.status)
    ) {
      return false;
    }

    const currentAppointments = appointmentsRef.current;

    const existingAppointment = currentAppointments.find(
      (item) => item.id === id
    );

    if (!existingAppointment) return false;

    const updatedAppointments = currentAppointments.map(
      (item) => {
        if (item.id !== id) return item;

        const existingToken = getExistingToken(item);

        const updatedDate =
          changes.appointmentDate ||
          changes.date ||
          item.appointmentDate ||
          item.date;

        return {
          ...item,
          ...changes,

          id: item.id,

          token: existingToken,
          tokenNumber: existingToken,

          date: updatedDate,
          appointmentDate: updatedDate,

          updatedAt: new Date().toISOString(),
        };
      }
    );

    appointmentsRef.current = updatedAppointments;
    setAppointments(updatedAppointments);

    return true;
  };

  // Delete appointment
  const deleteAppointment = (id) => {
    const updatedAppointments =
      appointmentsRef.current.filter(
        (item) => item.id !== id
      );

    appointmentsRef.current = updatedAppointments;
    setAppointments(updatedAppointments);
  };

  // Get appointment by ID
  const getAppointmentById = (id) => {
    return (
      appointments.find((item) => item.id === id) || null
    );
  };

  // Get appointments by date
  const getAppointmentsByDate = (date) => {
    return appointments.filter(
      (item) => getAppointmentDate(item) === date
    );
  };

  // Get appointments by department
  const getAppointmentsByDepartment = (
    department,
    date = null
  ) => {
    const departmentCode = getDepartmentCode(department);

    return appointments.filter((item) => {
      const sameDepartment =
        getDepartmentCode(item.department) === departmentCode;

      const sameDate =
        !date || getAppointmentDate(item) === date;

      return sameDepartment && sameDate;
    });
  };

  // Get today's appointments
  const getTodayAppointments = () => {
    const today = getToday();

    return appointments.filter(
      (item) => getAppointmentDate(item) === today
    );
  };

  // Count appointments by status
  const getStatusCount = (status) => {
    return appointments.filter(
      (item) => item.status === status
    ).length;
  };

  return (
    <AppointmentContext.Provider
      value={{
        appointments,
        addAppointment,
        updateStatus,
        updateAppointment,
        deleteAppointment,
        getAppointmentById,
        getAppointmentsByDate,
        getAppointmentsByDepartment,
        getTodayAppointments,
        getStatusCount,
      }}
    >
      {children}
    </AppointmentContext.Provider>
  );
}
