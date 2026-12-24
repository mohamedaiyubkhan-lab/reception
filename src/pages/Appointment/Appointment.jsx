import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  CalendarDays,
  CalendarPlus,
  Clock,
  Users,
  CheckCircle2,
  Search,
  User,
  Stethoscope,
  Phone,
  CreditCard,
  Plus,
  RotateCcw,
  Printer,
  MessageCircle,
  Mail,
  X,
  Eye,
  Activity
} from "lucide-react";

import { usePatients } from "../../context/PatientContext";
import { useAppointments } from "../../context/AppointmentContext";
import "./Appointment.css";

// --------------------------------------------------
// DEPARTMENTS AND THEIR DOCTORS
// --------------------------------------------------

const DEPARTMENT_DOCTORS = {
  Cardiology: ["Dr. Arun Kumar", "Dr. Priya"],
  Neurology: ["Dr. Rajesh", "Dr. Meena"],
  Orthopedics: ["Dr. Kumar", "Dr. Divya"],
  General: ["Dr. Suresh", "Dr. Anitha"],
  Pediatrics: ["Dr. Nisha", "Dr. Karthik"]
};

const DEPARTMENT_NAMES = Object.keys(DEPARTMENT_DOCTORS);

// --------------------------------------------------
// DOCTOR CONSULTATION FEES
// --------------------------------------------------

const DOCTOR_FEES = {
  "Dr. Arun Kumar": 800,
  "Dr. Priya": 700,
  "Dr. Rajesh": 900,
  "Dr. Meena": 850,
  "Dr. Kumar": 700,
  "Dr. Divya": 650,
  "Dr. Suresh": 500,
  "Dr. Anitha": 450,
  "Dr. Nisha": 600,
  "Dr. Karthik": 550
};

const DEFAULT_CONSULTATION_FEE = 500;

const getDoctorFee = (doctorName) => {
  if (!doctorName) return "";

  return DOCTOR_FEES[doctorName] ?? DEFAULT_CONSULTATION_FEE;
};

// --------------------------------------------------
// DATE HELPER
// --------------------------------------------------

const getLocalDateKey = (value = new Date()) => {
  if (!value) return "";

  if (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return value;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// --------------------------------------------------
// INITIAL FORM
// --------------------------------------------------

const createInitialForm = () => ({
  patientId: "",
  doctorName: "",
  department: "",
  date: getLocalDateKey(),
  time: "",
  priority: "Normal",
  reason: "",
  payment: "",
  paymentStatus: "Pending"
});

// --------------------------------------------------
// APPOINTMENT COMPONENT
// --------------------------------------------------

function Appointment() {
  const location = useLocation();

  const { patients = [] } = usePatients();

  const {
    appointments = [],
    addAppointment
  } = useAppointments();

  const patientList = Array.isArray(patients) ? patients : [];
  const appointmentList = Array.isArray(appointments)
    ? appointments
    : [];

  const today = getLocalDateKey();

  // --------------------------------------------------
  // STATES
  // --------------------------------------------------

  const [form, setForm] = useState(createInitialForm);
  const [patientSearch, setPatientSearch] = useState("");
  const [showPatientSuggestions, setShowPatientSuggestions] =
    useState(false);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedDate, setSelectedDate] = useState(today);

  const [selectedAppointment, setSelectedAppointment] =
    useState(null);

  const [notification, setNotification] = useState("");

  // --------------------------------------------------
  // SELECTED PATIENT
  // --------------------------------------------------

  const selectedPatient = patientList.find(
    (patient) =>
      String(patient.id) === String(form.patientId)
  );

  // --------------------------------------------------
  // OPEN APPOINTMENT FROM PATIENT REGISTER
  //
  // IMPORTANT:
  // Only patient information is loaded.
  // Previous department and doctor are NOT copied.
  // The receptionist selects the department for
  // this new appointment.
  // --------------------------------------------------

  useEffect(() => {
    const incomingPatient = location.state;

    if (!incomingPatient?.patientId) return;

    const patient = patientList.find(
      (item) =>
        String(item.id) === String(incomingPatient.patientId)
    );

    if (!patient) return;

    setForm((previous) => ({
      ...previous,
      patientId: patient.id,
      department: "",
      doctorName: "",
      payment: ""
    }));

    setPatientSearch(`${patient.name} (${patient.id})`);
    setShowPatientSuggestions(false);
    setNotification("");
  }, [location.state, patientList]);

  // --------------------------------------------------
  // PATIENT SEARCH SUGGESTIONS
  // --------------------------------------------------

  const patientSuggestions = useMemo(() => {
    const query = patientSearch.trim().toLowerCase();

    if (!query) {
      return patientList.slice(0, 10);
    }

    return patientList
      .filter((patient) => {
        const name = String(patient.name || "").toLowerCase();
        const id = String(patient.id || "").toLowerCase();
        const phone = String(patient.phone || "").toLowerCase();

        return (
          name.includes(query) ||
          id.includes(query) ||
          phone.includes(query)
        );
      })
      .slice(0, 10);
  }, [patientList, patientSearch]);

  // --------------------------------------------------
  // PATIENT SEARCH CHANGE
  // --------------------------------------------------

  const handlePatientSearch = (value) => {
    setPatientSearch(value);
    setShowPatientSuggestions(true);
    setNotification("");

    const query = value.trim().toLowerCase();

    const matchedPatient = patientList.find((patient) => {
      const name = String(patient.name || "")
        .trim()
        .toLowerCase();

      const id = String(patient.id || "")
        .trim()
        .toLowerCase();

      const phone = String(patient.phone || "")
        .trim()
        .toLowerCase();

      return (
        name === query ||
        id === query ||
        phone === query ||
        `${name} (${id})` === query
      );
    });

    setForm((previous) => ({
      ...previous,
      patientId: matchedPatient?.id || "",
      department: "",
      doctorName: "",
      payment: ""
    }));
  };

  // --------------------------------------------------
  // SELECT PATIENT
  //
  // Do not copy the patient's previous department.
  // Every new appointment gets its own department.
  // --------------------------------------------------

  const handleSelectPatient = (patient) => {
    setForm((previous) => ({
      ...previous,
      patientId: patient.id,
      department: "",
      doctorName: "",
      payment: ""
    }));

    setPatientSearch(`${patient.name} (${patient.id})`);
    setShowPatientSuggestions(false);
    setNotification("");
  };

  // --------------------------------------------------
  // DOCTOR LIST
  //
  // Start with the department's configured doctors.
  // Also include doctors saved in patient records
  // when their department matches the chosen department.
  // --------------------------------------------------

  const doctors = useMemo(() => {
    const doctorMap = new Map();

    patientList.forEach((patient) => {
      const name = String(
        patient.doctor || patient.doctorName || ""
      ).trim();

      const department = String(
        patient.department || ""
      ).trim();

      if (!name || !department) return;

      const key = `${department.toLowerCase()}-${name.toLowerCase()}`;

      if (!doctorMap.has(key)) {
        doctorMap.set(key, {
          name,
          department
        });
      }
    });

    return Array.from(doctorMap.values());
  }, [patientList]);

  // --------------------------------------------------
  // AVAILABLE DOCTORS
  //
  // IMPORTANT FIX:
  // Filter by form.department, NOT selectedPatient.department.
  // --------------------------------------------------

  const availableDoctors = useMemo(() => {
    if (!form.department) return [];

    const configuredDoctors =
      DEPARTMENT_DOCTORS[form.department] || [];

    const registeredDoctors = doctors
      .filter(
        (doctor) =>
          doctor.department.toLowerCase() ===
          form.department.toLowerCase()
      )
      .map((doctor) => doctor.name);

    const uniqueDoctors = [
      ...new Set([...configuredDoctors, ...registeredDoctors])
    ];

    return uniqueDoctors.map((name) => ({
      name,
      department: form.department
    }));
  }, [form.department, doctors]);

  // --------------------------------------------------
  // CONSULTATION FEE
  // --------------------------------------------------

  const consultationFee = useMemo(() => {
    if (!form.doctorName) return "";

    return getDoctorFee(form.doctorName);
  }, [form.doctorName]);

  // --------------------------------------------------
  // TODAY'S STATISTICS
  // --------------------------------------------------

  const todayAppointments = appointmentList.filter(
    (item) =>
      getLocalDateKey(
        item.appointmentDate || item.date
      ) === today
  );

  const waiting = todayAppointments.filter(
    (item) => item.status === "Waiting"
  ).length;

  const checkedIn = todayAppointments.filter(
    (item) => item.status === "Checked In"
  ).length;

  const completed = todayAppointments.filter(
    (item) => item.status === "Completed"
  ).length;

  const cancelled = todayAppointments.filter(
    (item) => item.status === "Cancelled"
  ).length;

  // --------------------------------------------------
  // GENERAL FORM CHANGE
  // --------------------------------------------------

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // --------------------------------------------------
  // DEPARTMENT CHANGE
  //
  // Clear the old doctor and fee when department changes.
  // --------------------------------------------------

  const handleDepartmentChange = (event) => {
    const department = event.target.value;

    setForm((previous) => ({
      ...previous,
      department,
      doctorName: "",
      payment: ""
    }));

    setNotification("");
  };

  // --------------------------------------------------
  // DOCTOR CHANGE
  // --------------------------------------------------

  const handleDoctorChange = (event) => {
    const doctorName = event.target.value;
    const fee = getDoctorFee(doctorName);

    setForm((previous) => ({
      ...previous,
      doctorName,
      payment: fee === "" ? "" : String(fee)
    }));
  };

  // --------------------------------------------------
  // RESET FORM
  // --------------------------------------------------

  const resetForm = () => {
    setForm(createInitialForm());
    setPatientSearch("");
    setShowPatientSuggestions(false);
    setNotification("");
  };

  // --------------------------------------------------
  // BOOK APPOINTMENT
  // --------------------------------------------------

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!selectedPatient) {
      setNotification("Please select a registered patient.");
      return;
    }

    if (!form.department) {
      setNotification("Please select an appointment department.");
      return;
    }

    if (!form.doctorName) {
      setNotification("Please select a doctor.");
      return;
    }

    if (!form.date || !form.time || !form.reason.trim()) {
      setNotification(
        "Please complete all required appointment fields."
      );
      return;
    }

    if (form.date < today) {
      setNotification("Appointment date cannot be in the past.");
      return;
    }

    if (Number(form.payment || 0) < 0) {
      setNotification("Payment amount cannot be negative.");
      return;
    }

    const appointmentData = {
      patientId: selectedPatient.id,
      patientName: selectedPatient.name,
      phone: selectedPatient.phone || "",
      email: selectedPatient.email || "",

      // Use the NEW appointment department and doctor.
      // Never use selectedPatient.department here.
      doctorName: form.doctorName,
      department: form.department,

      date: form.date,
      appointmentDate: form.date,

      time: form.time,
      appointmentTime: form.time,

      priority: form.priority,
      reason: form.reason.trim(),

      payment: Number(form.payment || 0),
      paymentStatus: form.paymentStatus || "Pending",

      status: "Waiting"
    };

    try {
      if (typeof addAppointment !== "function") {
        throw new Error(
          "Appointment service is not available. Check AppointmentContext."
        );
      }

      const savedAppointment = addAppointment(appointmentData);

      if (
        !savedAppointment ||
        !(
          savedAppointment.tokenNumber ||
          savedAppointment.token
        )
      ) {
        throw new Error(
          "Appointment saved without a token. Check AppointmentContext."
        );
      }

      const savedToken =
        savedAppointment.tokenNumber ||
        savedAppointment.token;

      const bookedDate = form.date;

      setForm(createInitialForm());
      setPatientSearch("");
      setShowPatientSuggestions(false);
      setSelectedDate(bookedDate);

      setNotification(
        `Appointment booked successfully! Token: ${savedToken}`
      );
    } catch (error) {
      console.error("Appointment booking error:", error);

      setNotification(
        error.message ||
          "Unable to book appointment. Please try again."
      );
    }
  };

  // --------------------------------------------------
  // SEARCH + STATUS + DATE FILTERS
  // --------------------------------------------------

  const filteredAppointments = appointmentList.filter((item) => {
    const query = search.trim().toLowerCase();

    const token = String(
      item.tokenNumber || item.token || ""
    ).toLowerCase();

    const matchesSearch =
      String(item.patientName || "")
        .toLowerCase()
        .includes(query) ||
      String(item.id || "")
        .toLowerCase()
        .includes(query) ||
      String(item.patientId || "")
        .toLowerCase()
        .includes(query) ||
      String(item.doctorName || "")
        .toLowerCase()
        .includes(query) ||
      String(item.department || "")
        .toLowerCase()
        .includes(query) ||
      token.includes(query);

    const matchesFilter =
      filter === "All" || item.status === filter;

    const matchesDate =
      getLocalDateKey(
        item.appointmentDate || item.date
      ) === selectedDate;

    return matchesSearch && matchesFilter && matchesDate;
  });

  // --------------------------------------------------
  // STATUS CLASS
  // --------------------------------------------------

  const getStatusClass = (status) => {
    switch (status) {
      case "Waiting":
        return "appointment-waiting";

      case "Checked In":
        return "appointment-checked";

      case "Completed":
        return "appointment-completed";

      case "Cancelled":
        return "appointment-cancelled";

      default:
        return "appointment-waiting";
    }
  };

  // --------------------------------------------------
  // TOKEN HELPER
  // --------------------------------------------------

  const getToken = (appointment) =>
    appointment.tokenNumber ||
    appointment.token ||
    "-";

  // --------------------------------------------------
  // PRINT APPOINTMENT SLIP
  // --------------------------------------------------

  const printSlip = (appointment) => {
    const printWindow = window.open("", "_blank");

    if (!printWindow) {
      alert(
        "Please allow pop-ups to print the appointment slip."
      );
      return;
    }

    const safe = (value) =>
      String(value ?? "-").replace(
        /[&<>"']/g,
        (character) =>
          ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
          })[character]
      );

    printWindow.document.write(`
      <html>
        <head>
          <title>Appointment Slip</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 35px;
              color: #183b3b;
            }

            .slip {
              max-width: 550px;
              margin: auto;
              border: 1px solid #ddd;
              padding: 30px;
              border-radius: 12px;
            }

            h1 {
              color: #087e78;
            }

            p {
              padding: 8px 0;
              border-bottom: 1px solid #eee;
            }
          </style>
        </head>

        <body>
          <div class="slip">
            <h1>City Care Hospital</h1>
            <h2>Appointment Confirmation</h2>

            <p><b>Appointment ID:</b> ${safe(appointment.id)}</p>
            <p><b>Token Number:</b> ${safe(getToken(appointment))}</p>
            <p><b>Patient:</b> ${safe(appointment.patientName)}</p>
            <p><b>Patient ID:</b> ${safe(appointment.patientId)}</p>
            <p><b>Doctor:</b> ${safe(appointment.doctorName)}</p>
            <p><b>Department:</b> ${safe(appointment.department)}</p>
            <p><b>Date:</b> ${safe(appointment.appointmentDate || appointment.date)}</p>
            <p><b>Time:</b> ${safe(appointment.appointmentTime || appointment.time)}</p>
            <p><b>Priority:</b> ${safe(appointment.priority)}</p>
            <p><b>Consultation Fee:</b> ₹${safe(appointment.payment || 0)}</p>
            <p><b>Payment Status:</b> ${safe(appointment.paymentStatus || "Pending")}</p>
            <p><b>Status:</b> ${safe(appointment.status)}</p>
            <p><b>Reason:</b> ${safe(appointment.reason)}</p>
          </div>

          <script>
            window.onload = function() {
              window.print();
            };
          <\/script>
        </body>
      </html>
    `);

    printWindow.document.close();
  };

  // --------------------------------------------------
  // SHARE MESSAGE
  // --------------------------------------------------

  const shareMessage = (appointment) =>
    `City Care Hospital Appointment
Appointment ID: ${appointment.id}
Token: ${getToken(appointment)}
Patient: ${appointment.patientName}
Doctor: ${appointment.doctorName}
Department: ${appointment.department}
Date: ${appointment.appointmentDate || appointment.date}
Time: ${appointment.appointmentTime || appointment.time}
Consultation Fee: Rs. ${appointment.payment || 0}`;

  // --------------------------------------------------
  // WHATSAPP
  // --------------------------------------------------

  const sendWhatsApp = (appointment) => {
    if (!appointment.phone) {
      alert("Patient phone number is not available.");
      return;
    }

    const phone = String(appointment.phone).replace(/\D/g, "");

    window.open(
      `https://wa.me/91${phone}?text=${encodeURIComponent(
        shareMessage(appointment)
      )}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  // --------------------------------------------------
  // SMS
  // --------------------------------------------------

  const sendSMS = (appointment) => {
    if (!appointment.phone) {
      alert("Patient phone number is not available.");
      return;
    }

    window.location.href =
      `sms:${appointment.phone}?body=${encodeURIComponent(
        shareMessage(appointment)
      )}`;
  };

  // --------------------------------------------------
  // EMAIL
  // --------------------------------------------------

  const sendEmail = (appointment) => {
    const patient = patientList.find(
      (item) =>
        String(item.id) === String(appointment.patientId)
    );

    const email = appointment.email || patient?.email;

    if (!email) {
      alert("Patient email address is not available.");
      return;
    }

    window.location.href =
      `mailto:${email}?subject=${encodeURIComponent(
        "Appointment Confirmation"
      )}&body=${encodeURIComponent(
        shareMessage(appointment)
      )}`;
  };

  // --------------------------------------------------
  // JSX
  // --------------------------------------------------

  return (
    <div className="appointment-page">

      {/* BANNER */}

      <section className="appointment-banner">
        <div>
          <span className="appointment-banner-tag">
            <Activity size={15} />
            APPOINTMENT MANAGEMENT
          </span>

          <h1>Appointment Management</h1>

          <p>
            Schedule consultations, manage patient appointments
            and track daily appointment activities.
          </p>

          <div className="appointment-banner-date">
            <CalendarDays size={16} />

            {new Date().toLocaleDateString("en-IN", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric"
            })}
          </div>
        </div>

        <div className="appointment-banner-icon">
          <CalendarPlus size={75} strokeWidth={1.3} />
        </div>
      </section>

      {/* STATISTICS */}

      <section className="appointment-stats">

        <div className="appointment-stat-card">
          <div className="appointment-stat-icon teal">
            <CalendarDays size={23} />
          </div>
          <div>
            <span>Today's Appointments</span>
            <h2>{todayAppointments.length}</h2>
            <small>Scheduled today</small>
          </div>
        </div>

        <div className="appointment-stat-card">
          <div className="appointment-stat-icon orange">
            <Clock size={23} />
          </div>
          <div>
            <span>Waiting</span>
            <h2>{waiting}</h2>
            <small>Awaiting consultation</small>
          </div>
        </div>

        <div className="appointment-stat-card">
          <div className="appointment-stat-icon blue">
            <Users size={23} />
          </div>
          <div>
            <span>Checked In</span>
            <h2>{checkedIn}</h2>
            <small>Patients arrived</small>
          </div>
        </div>

        <div className="appointment-stat-card">
          <div className="appointment-stat-icon green">
            <CheckCircle2 size={23} />
          </div>
          <div>
            <span>Completed</span>
            <h2>{completed}</h2>
            <small>Consultations completed</small>
          </div>
        </div>

        <div className="appointment-stat-card">
          <div className="appointment-stat-icon red">
            <X size={23} />
          </div>
          <div>
            <span>Cancelled</span>
            <h2>{cancelled}</h2>
            <small>Cancelled appointments</small>
          </div>
        </div>

      </section>

      {/* NOTIFICATION */}

      {notification && (
        <div className="appointment-notification">
          <CheckCircle2 size={18} />
          <span>{notification}</span>

          <button
            type="button"
            onClick={() => setNotification("")}
            aria-label="Close notification"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* FORM HEADING */}

      <div className="appointment-section-heading">
        <div>
          <h2>Book New Appointment</h2>
          <p>
            Enter patient and consultation details to schedule an appointment.
          </p>
        </div>

        <button
          type="button"
          className="new-appointment-btn"
          onClick={() => {
            document
              .getElementById("appointment-booking-form")
              ?.scrollIntoView({
                behavior: "smooth",
                block: "start"
              });
          }}
        >
          <Plus size={18} />
          New Appointment
        </button>
      </div>

      {/* BOOKING FORM */}

      <form
        id="appointment-booking-form"
        className="appointment-form-card"
        onSubmit={handleSubmit}
      >

        <div className="appointment-form-heading">
          <div className="appointment-form-heading-icon">
            <CalendarPlus size={23} />
          </div>

          <div>
            <h2>Book New Appointment</h2>
            <p>
              Select a patient, choose a department and doctor, and schedule consultation.
            </p>
          </div>
        </div>

        {/* PATIENT INFORMATION */}

        <div className="appointment-form-section">
          <h3>
            <User size={18} />
            Patient Information
          </h3>

          <div className="appointment-form-grid">

            <div className="appointment-field full">
              <label htmlFor="patientSearch">
                Select Patient *
              </label>

              <div className="appointment-patient-search-wrap">
                <div className="appointment-patient-search">
                  <Search size={18} />

                  <input
                    id="patientSearch"
                    type="text"
                    value={patientSearch}
                    onChange={(event) =>
                      handlePatientSearch(event.target.value)
                    }
                    onFocus={() =>
                      setShowPatientSuggestions(true)
                    }
                    placeholder="Type patient name, ID or phone..."
                    autoComplete="off"
                  />
                </div>

                {showPatientSuggestions && (
                  <div className="appointment-patient-suggestions">
                    {patientSuggestions.length > 0 ? (
                      patientSuggestions.map((patient) => (
                        <button
                          type="button"
                          key={patient.id}
                          onMouseDown={(event) =>
                            event.preventDefault()
                          }
                          onClick={() =>
                            handleSelectPatient(patient)
                          }
                        >
                          <span className="appointment-suggestion-avatar">
                            {(patient.name || "P")
                              .charAt(0)
                              .toUpperCase()}
                          </span>

                          <span className="appointment-suggestion-details">
                            <strong>{patient.name}</strong>
                            <small>
                              ID: {patient.id} | Phone:{" "}
                              {patient.phone || "Not available"}
                            </small>
                          </span>

                          <span className="appointment-suggestion-department">
                            {patient.department || "Registered Patient"}
                          </span>
                        </button>
                      ))
                    ) : (
                      <div className="appointment-no-suggestions">
                        No matching registered patients found.
                      </div>
                    )}
                  </div>
                )}
              </div>

              {patientSearch && !selectedPatient && (
                <small className="appointment-help">
                  Please select a patient from the suggestions.
                </small>
              )}

              {patientList.length === 0 && (
                <small className="appointment-help">
                  No registered patients found. Register a patient first.
                </small>
              )}
            </div>

            {selectedPatient && (
              <div className="appointment-selected-patient full">
                <div className="appointment-selected-avatar">
                  {(selectedPatient.name || "P")
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <div>
                  <strong>{selectedPatient.name}</strong>
                  <span>Patient ID: {selectedPatient.id}</span>
                </div>

                <div>
                  <strong>{selectedPatient.phone || "No phone"}</strong>
                  <span>{selectedPatient.email || "No email"}</span>
                </div>
              </div>
            )}

          </div>
        </div>

        <div className="appointment-form-divider" />

        {/* DEPARTMENT AND DOCTOR SELECTION */}

        <div className="appointment-form-section">
          <h3>
            <Stethoscope size={18} />
            Department & Doctor Selection
          </h3>

          <div className="appointment-form-grid">

            {/* DEPARTMENT SELECT */}

            <div className="appointment-field">
              <label htmlFor="appointmentDepartment">
                Select Department *
              </label>

              <select
                id="appointmentDepartment"
                name="department"
                value={form.department}
                onChange={handleDepartmentChange}
                disabled={!selectedPatient}
                required
              >
                <option value="">
                  {selectedPatient
                    ? "Choose appointment department"
                    : "Select patient first"}
                </option>

                {DEPARTMENT_NAMES.map((department) => (
                  <option key={department} value={department}>
                    {department}
                  </option>
                ))}
              </select>

              <small className="appointment-help">
                Choose the department for this appointment.
                It can be different from the patient's previous department.
              </small>
            </div>

            {/* DOCTOR SELECT */}

            <div className="appointment-field">
              <label htmlFor="doctorName">
                Select Doctor *
              </label>

              <select
                id="doctorName"
                name="doctorName"
                value={form.doctorName}
                onChange={handleDoctorChange}
                disabled={!form.department}
                required
              >
                <option value="">
                  {form.department
                    ? "Choose doctor"
                    : "Select department first"}
                </option>

                {availableDoctors.map((doctor) => (
                  <option
                    key={doctor.name}
                    value={doctor.name}
                  >
                    {doctor.name}
                  </option>
                ))}
              </select>

              {form.department && availableDoctors.length === 0 && (
                <small className="appointment-help">
                  No doctors found for this department.
                </small>
              )}
            </div>

            {/* CONSULTATION FEE */}

            <div className="appointment-field">
              <label>Consultation Fees (₹)</label>

              <div className="appointment-payment-input">
                <CreditCard size={17} />

                <input
                  type="number"
                  value={consultationFee}
                  readOnly
                  placeholder="Select doctor first"
                />
              </div>

              <small className="appointment-help">
                Automatically updated when you select a doctor.
              </small>
            </div>

          </div>
        </div>

        <div className="appointment-form-divider" />

        {/* APPOINTMENT DETAILS */}

        <div className="appointment-form-section">
          <h3>
            <CalendarDays size={18} />
            Appointment Details
          </h3>

          <div className="appointment-form-grid">

            <div className="appointment-field">
              <label htmlFor="appointmentDate">
                Appointment Date *
              </label>

              <input
                id="appointmentDate"
                type="date"
                name="date"
                value={form.date}
                min={today}
                onChange={handleChange}
                required
              />
            </div>

            <div className="appointment-field">
              <label htmlFor="appointmentTime">
                Appointment Time *
              </label>

              <input
                id="appointmentTime"
                type="time"
                name="time"
                value={form.time}
                onChange={handleChange}
                required
              />
            </div>

            <div className="appointment-field">
              <label>Priority *</label>

              <select
                name="priority"
                value={form.priority}
                onChange={handleChange}
              >
                <option value="Normal">Normal</option>
                <option value="Emergency">Emergency</option>
              </select>
            </div>

            <div className="appointment-field">
              <label>Consultation Payment (₹)</label>

              <div className="appointment-payment-input">
                <CreditCard size={17} />

                <input
                  type="number"
                  name="payment"
                  min="0"
                  value={form.payment}
                  readOnly
                  placeholder="Select doctor first"
                />
              </div>

              <small className="appointment-help">
                Fee is automatically taken from the selected doctor.
              </small>
            </div>

            <div className="appointment-field">
              <label>Payment Status</label>

              <select
                name="paymentStatus"
                value={form.paymentStatus}
                onChange={handleChange}
              >
                <option value="Pending">Pending</option>
                <option value="Paid">Paid</option>
              </select>
            </div>

            <div className="appointment-field full">
              <label>Consultation Reason *</label>

              <textarea
                name="reason"
                value={form.reason}
                onChange={handleChange}
                rows="3"
                placeholder="Enter reason for consultation..."
                required
              />
            </div>

          </div>
        </div>

        {/* FORM FOOTER */}

        <div className="appointment-form-footer">
          <p>
            <CheckCircle2 size={16} />
            Appointment ID and department-wise token will be generated automatically.
          </p>

          <div>
            <button
              type="button"
              className="appointment-reset-btn"
              onClick={resetForm}
            >
              <RotateCcw size={16} />
              Reset
            </button>

            <button
              type="submit"
              className="appointment-submit-btn"
              disabled={
                !selectedPatient ||
                !form.department ||
                !form.doctorName
              }
            >
              <CalendarPlus size={17} />
              Book Appointment
            </button>
          </div>
        </div>

      </form>

      {/* APPOINTMENT RECORDS */}

      <section className="appointment-table-card">

        <div className="appointment-table-heading">
          <div>
            <h2>Appointment Records</h2>
            <p>
              View appointments according to the selected date.
            </p>
          </div>

          <span className="appointment-total-label">
            {filteredAppointments.length} Records
          </span>
        </div>

        {/* DATE FILTER */}

        <div className="appointment-date-filter">
          <div className="appointment-date-filter-label">
            <CalendarDays size={22} />

            <div>
              <strong>Appointment Date Filter</strong>
              <span>
                Select a date to view scheduled appointments
              </span>
            </div>
          </div>

          <div className="appointment-date-controls">
            <input
              type="date"
              value={selectedDate}
              onChange={(event) =>
                setSelectedDate(event.target.value)
              }
              aria-label="Filter appointments by date"
            />

            <button
              type="button"
              onClick={() => setSelectedDate(today)}
            >
              <RotateCcw size={15} />
              Today
            </button>
          </div>
        </div>

        {/* DATE SUMMARY */}

        <div className="appointment-filter-summary">
          <div>
            <span>Appointments on selected date</span>
            <strong>{filteredAppointments.length}</strong>
          </div>

          <div>
            <span>Selected date</span>
            <strong>
              {selectedDate
                ? new Date(`${selectedDate}T00:00:00`)
                    .toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric"
                    })
                : "No date selected"}
            </strong>
          </div>
        </div>

        {/* SEARCH AND STATUS FILTER */}

        <div className="appointment-table-toolbar">
          <div className="appointment-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search patient, ID, doctor or token..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <select
            className="appointment-filter"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Waiting">Waiting</option>
            <option value="Checked In">Checked In</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {/* APPOINTMENT TABLE */}

        <div className="appointment-table-wrap">
          <table className="appointment-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Appointment ID</th>
                <th>Token</th>
                <th>Doctor</th>
                <th>Department</th>
                <th>Date & Time</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredAppointments.length > 0 ? (
                filteredAppointments.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="appointment-patient-info">
                        <div className="appointment-patient-avatar">
                          {(item.patientName || "P")
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <div>
                          <strong>
                            {item.patientName || "Patient"}
                          </strong>
                          <span>{item.patientId || "-"}</span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="appointment-id">
                        {item.id || "-"}
                      </span>
                    </td>

                    <td>
                      <span className="appointment-token">
                        {getToken(item)}
                      </span>
                    </td>

                    <td>{item.doctorName || "-"}</td>

                    <td>{item.department || "-"}</td>

                    <td>
                      <strong>
                        {item.appointmentDate || item.date || "-"}
                      </strong>
                      <span className="appointment-time">
                        {item.appointmentTime || item.time || "-"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={
                          item.priority === "Emergency"
                            ? "appointment-priority emergency"
                            : "appointment-priority normal"
                        }
                      >
                        {item.priority || "Normal"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`appointment-status ${getStatusClass(
                          item.status
                        )}`}
                      >
                        {item.status || "Waiting"}
                      </span>
                    </td>

                    <td>
                      <div className="appointment-actions">
                        <button
                          type="button"
                          title="View details"
                          onClick={() =>
                            setSelectedAppointment(item)
                          }
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          type="button"
                          title="Print slip"
                          onClick={() => printSlip(item)}
                        >
                          <Printer size={16} />
                        </button>

                        <button
                          type="button"
                          title="WhatsApp"
                          onClick={() => sendWhatsApp(item)}
                        >
                          <MessageCircle size={16} />
                        </button>

                        <button
                          type="button"
                          title="SMS"
                          onClick={() => sendSMS(item)}
                        >
                          <Phone size={16} />
                        </button>

                        <button
                          type="button"
                          title="Email"
                          onClick={() => sendEmail(item)}
                        >
                          <Mail size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9" className="appointment-empty">
                    <CalendarDays size={32} />
                    <strong>No appointments found</strong>
                    <span>
                      No appointments match the selected date and filters.
                    </span>

                    <button
                      type="button"
                      className="appointment-reset-btn"
                      onClick={() => {
                        setSelectedDate(today);
                        setSearch("");
                        setFilter("All");
                      }}
                    >
                      <RotateCcw size={15} />
                      Reset Filters
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="appointment-table-footer">
          Showing {filteredAppointments.length} of{" "}
          {appointmentList.length} appointments
        </div>

      </section>

      {/* APPOINTMENT DETAILS MODAL */}

      {selectedAppointment && (
        <div
          className="appointment-modal-overlay"
          onClick={() => setSelectedAppointment(null)}
        >
          <div
            className="appointment-details-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="appointment-modal-header">
              <div>
                <h2>Appointment Details</h2>
                <p>Complete appointment information</p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedAppointment(null)}
                aria-label="Close appointment details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="appointment-modal-profile">
              <div className="appointment-patient-avatar large">
                {(selectedAppointment.patientName || "P")
                  .charAt(0)
                  .toUpperCase()}
              </div>

              <div>
                <h3>
                  {selectedAppointment.patientName || "Patient"}
                </h3>
                <span>
                  {selectedAppointment.patientId || "-"}
                </span>
              </div>
            </div>

            <div className="appointment-modal-grid">
              {[
                ["Appointment ID", selectedAppointment.id],
                ["Token Number", getToken(selectedAppointment)],
                ["Doctor", selectedAppointment.doctorName],
                ["Department", selectedAppointment.department],
                [
                  "Date",
                  selectedAppointment.appointmentDate ||
                    selectedAppointment.date
                ],
                [
                  "Time",
                  selectedAppointment.appointmentTime ||
                    selectedAppointment.time
                ],
                ["Priority", selectedAppointment.priority],
                [
                  "Consultation Fee",
                  `₹${selectedAppointment.payment || 0}`
                ],
                [
                  "Payment Status",
                  selectedAppointment.paymentStatus || "Pending"
                ],
                [
                  "Appointment Status",
                  selectedAppointment.status || "Waiting"
                ],
                ["Reason", selectedAppointment.reason]
              ].map(([label, value]) => (
                <div key={label}>
                  <span>{label}</span>
                  <strong>{value || "-"}</strong>
                </div>
              ))}
            </div>

            <button
              type="button"
              className="appointment-modal-close"
              onClick={() => setSelectedAppointment(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default Appointment;