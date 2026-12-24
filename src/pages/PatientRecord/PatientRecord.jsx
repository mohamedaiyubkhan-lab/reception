import { useMemo, useState } from "react";
import {
  Users,
  UserRound,
  Search,
  UserCheck,
  CalendarDays,
  Phone,
  Mail,
  MapPin,
  Droplets,
  Stethoscope,
  Eye,
  X,
  Activity,
  ClipboardList,
  Clock3,
  ArrowUpRight,
  RefreshCw,
} from "lucide-react";

import { usePatients } from "../../context/PatientContext";
import { useAppointments } from "../../context/AppointmentContext";
import "./PatientRecord.css";

// Get local date in YYYY-MM-DD format
const getLocalDateKey = (value = new Date()) => {
  if (!value) return "";

  // Keep date-only values unchanged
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

function PatientRecord() {
  const { patients = [] } = usePatients();
  const { appointments = [] } = useAppointments();

  const [search, setSearch] = useState("");
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [activeFilter, setActiveFilter] = useState("All");

  const [selectedDate, setSelectedDate] = useState(() =>
    getLocalDateKey()
  );

  // Patients registered on selected date
  const datePatients = useMemo(() => {
    return patients.filter((patient) => {
      const registrationDate = getLocalDateKey(
        patient.registeredAt
      );

      return registrationDate === selectedDate;
    });
  }, [patients, selectedDate]);

  // Filter patients by date, search and gender
  const filteredPatients = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return datePatients.filter((patient) => {
      const matchesSearch =
        (patient.name || "").toLowerCase().includes(keyword) ||
        (patient.id || "").toLowerCase().includes(keyword) ||
        (patient.phone || "").toLowerCase().includes(keyword) ||
        (patient.email || "").toLowerCase().includes(keyword) ||
        (patient.doctor || "").toLowerCase().includes(keyword) ||
        (patient.department || "").toLowerCase().includes(keyword);

      const matchesGender =
        activeFilter === "All" ||
        (patient.gender || "").toLowerCase() ===
          activeFilter.toLowerCase();

      return matchesSearch && matchesGender;
    });
  }, [datePatients, search, activeFilter]);

  // Statistics for selected date
  const malePatients = datePatients.filter(
    (patient) => patient.gender?.toLowerCase() === "male"
  ).length;

  const femalePatients = datePatients.filter(
    (patient) => patient.gender?.toLowerCase() === "female"
  ).length;

  const selectedDateAppointments = appointments.filter(
    (appointment) =>
      getLocalDateKey(appointment.date) === selectedDate
  ).length;

  // Appointment history for selected patient
  const patientAppointments = useMemo(() => {
    if (!selectedPatient) return [];

    return appointments
      .filter(
        (appointment) =>
          appointment.patientId === selectedPatient.id
      )
      .sort((a, b) => {
        const dateA = `${a.date || ""} ${a.time || ""}`;
        const dateB = `${b.date || ""} ${b.time || ""}`;

        return dateB.localeCompare(dateA);
      });
  }, [appointments, selectedPatient]);

  // Patient initials
  const getInitials = (name) => {
    if (!name) return "PT";

    return name
      .trim()
      .split(/\s+/)
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  // Format date for display
  const formatDate = (value) => {
    if (!value) return "Not available";

    const dateKey = getLocalDateKey(value);

    if (!dateKey) return "Not available";

    const parsed = new Date(`${dateKey}T00:00:00`);

    return parsed.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Selected date label
  const formatSelectedDate = (date) => {
    if (!date) return "No date selected";

    const parsed = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsed.getTime())) {
      return "Invalid date";
    }

    return parsed.toLocaleDateString("en-IN", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  // Reset all filters and return to today
  const resetFilters = () => {
    setSearch("");
    setActiveFilter("All");
    setSelectedDate(getLocalDateKey());
  };

  return (
    <div className="patient-record-page">
      {/* Header */}
      <div className="pr-heading">
        <div>
          <div className="pr-eyebrow">
            <Activity size={15} />
            PATIENT INFORMATION MANAGEMENT
          </div>

          <h1>Patient Records</h1>

          <p>
            View, search and manage registered patient information.
          </p>
        </div>

        <button
          type="button"
          className="pr-reset-btn"
          onClick={resetFilters}
        >
          <RefreshCw size={16} />
          Reset Filters
        </button>
      </div>

      {/* Banner */}
      <div className="pr-banner">
        <div className="pr-banner-left">
          <div className="pr-banner-icon">
            <ClipboardList size={27} />
          </div>

          <div>
            <h2>Patient Record Centre</h2>

            <p>
              Access patient profiles, contact information and
              appointment history in one place.
            </p>
          </div>
        </div>

        <div className="pr-banner-count">
          <span>Patients on Selected Date</span>
          <strong>
            {datePatients.length.toLocaleString("en-IN")}
          </strong>
        </div>
      </div>

      {/* Date Filter */}
      <div className="pr-date-filter">
        <div className="pr-date-filter-label">
          <div className="pr-date-icon">
            <CalendarDays size={22} />
          </div>

          <div>
            <strong>Filter Patients by Registration Date</strong>

            <span>
              Select a date to view patients registered on that day.
            </span>
          </div>
        </div>

        <div className="pr-date-controls">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            aria-label="Select patient registration date"
          />

          <button
            type="button"
            onClick={() => setSelectedDate(getLocalDateKey())}
          >
            <CalendarDays size={16} />
            Today
          </button>
        </div>
      </div>

      {/* Date Summary */}
      <div className="pr-date-summary">
        <div>
          <span>Currently Viewing</span>
          <strong>{formatSelectedDate(selectedDate)}</strong>
        </div>

        <div>
          <span>Registered Patients</span>
          <strong>{datePatients.length}</strong>
        </div>

        <div>
          <span>Filtered Results</span>
          <strong>{filteredPatients.length}</strong>
        </div>
      </div>

      {/* Statistics */}
      <div className="pr-stats-grid">
        <div className="pr-stat-card">
          <div className="pr-stat-top">
            <div className="pr-stat-icon total">
              <Users size={21} />
            </div>

            <span>Patient Database</span>
          </div>

          <h2>{datePatients.length}</h2>
          <p>Patients registered on selected date</p>
        </div>

        <div className="pr-stat-card">
          <div className="pr-stat-top">
            <div className="pr-stat-icon male">
              <UserRound size={21} />
            </div>

            <span>Male Patients</span>
          </div>

          <h2>{malePatients}</h2>
          <p>Registered male patients</p>
        </div>

        <div className="pr-stat-card">
          <div className="pr-stat-top">
            <div className="pr-stat-icon female">
              <UserRound size={21} />
            </div>

            <span>Female Patients</span>
          </div>

          <h2>{femalePatients}</h2>
          <p>Registered female patients</p>
        </div>

        <div className="pr-stat-card">
          <div className="pr-stat-top">
            <div className="pr-stat-icon today">
              <CalendarDays size={21} />
            </div>

            <span>Appointments on Date</span>
          </div>

          <h2>{selectedDateAppointments}</h2>
          <p>Appointments scheduled on selected date</p>
        </div>
      </div>

      {/* Patient Table */}
      <section className="pr-table-card">
        <div className="pr-table-heading">
          <div>
            <h2>Registered Patient List</h2>

            <p>
              Patient information and medical department details.
            </p>
          </div>

          <div className="pr-total-badge">
            <Users size={15} />
            {filteredPatients.length} Patients
          </div>
        </div>

        {/* Search and Gender Filters */}
        <div className="pr-toolbar">
          <div className="pr-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search name, patient ID, phone, doctor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="pr-filter-buttons">
            {["All", "Male", "Female"].map((filter) => (
              <button
                type="button"
                key={filter}
                className={
                  activeFilter === filter ? "active" : ""
                }
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="pr-table-wrapper">
          <table className="pr-table">
            <thead>
              <tr>
                <th>Patient Information</th>
                <th>Patient ID</th>
                <th>Age / Gender</th>
                <th>Contact Details</th>
                <th>Department</th>
                <th>Doctor</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredPatients.length > 0 ? (
                filteredPatients.map((patient) => (
                  <tr key={patient.id}>
                    {/* Patient Information */}
                    <td>
                      <div className="pr-patient-cell">
                        <div className="pr-avatar">
                          {getInitials(patient.name)}
                        </div>

                        <div>
                          <strong>
                            {patient.name || "Unknown"}
                          </strong>

                          <span>
                            {patient.email || "Email not available"}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Patient ID */}
                    <td>
                      <span className="pr-patient-id">
                        {patient.id || "—"}
                      </span>
                    </td>

                    {/* Age and Gender */}
                    <td>
                      <div className="pr-age-gender">
                        <strong>
                          {patient.age || "—"} years
                        </strong>

                        <span>
                          {patient.gender || "Not specified"}
                        </span>
                      </div>
                    </td>

                    {/* Contact */}
                    <td>
                      <div className="pr-contact">
                        <span>
                          <Phone size={13} />
                          {patient.phone || "—"}
                        </span>

                        <span>
                          <Mail size={13} />
                          {patient.email || "—"}
                        </span>
                      </div>
                    </td>

                    {/* Department */}
                    <td>
                      <span className="pr-department">
                        {patient.department || "General"}
                      </span>
                    </td>

                    {/* Doctor */}
                    <td>
                      <div className="pr-doctor">
                        <Stethoscope size={14} />
                        {patient.doctor || "Not assigned"}
                      </div>
                    </td>

                    {/* Action */}
                    <td>
                      <button
                        type="button"
                        className="pr-view-btn"
                        onClick={() => setSelectedPatient(patient)}
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7">
                    <div className="pr-empty">
                      <Users size={30} />

                      <h3>No patient records found</h3>

                      <p>
                        No patients match the selected registration
                        date, search term or gender filter.
                      </p>

                      <button
                        type="button"
                        className="pr-empty-reset"
                        onClick={resetFilters}
                      >
                        <RefreshCw size={15} />
                        Reset Filters
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="pr-table-footer">
          <span>
            Showing <strong>{filteredPatients.length}</strong> of{" "}
            <strong>{datePatients.length}</strong> patients for the
            selected date
          </span>

          <span>Patient information management</span>
        </div>
      </section>

      {/* Patient Details Modal */}
      {selectedPatient && (
        <div
          className="pr-modal-overlay"
          onClick={() => setSelectedPatient(null)}
        >
          <div
            className="pr-modal"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="pr-modal-header">
              <div>
                <span>PATIENT PROFILE</span>
                <h2>Patient Details</h2>
              </div>

              <button
                type="button"
                className="pr-close-btn"
                onClick={() => setSelectedPatient(null)}
                aria-label="Close patient profile"
              >
                <X size={20} />
              </button>
            </div>

            {/* Profile */}
            <div className="pr-profile-section">
              <div className="pr-profile-avatar">
                {getInitials(selectedPatient.name)}
              </div>

              <div>
                <h3>{selectedPatient.name}</h3>

                <p>{selectedPatient.id}</p>

                <span className="pr-profile-active">
                  <UserCheck size={13} />
                  Registered Patient
                </span>
              </div>
            </div>

            {/* Patient Details */}
            <div className="pr-detail-grid">
              <div className="pr-detail-item">
                <span>Age</span>
                <strong>
                  {selectedPatient.age || "—"} years
                </strong>
              </div>

              <div className="pr-detail-item">
                <span>Gender</span>
                <strong>{selectedPatient.gender || "—"}</strong>
              </div>

              <div className="pr-detail-item">
                <span>Phone Number</span>
                <strong>{selectedPatient.phone || "—"}</strong>
              </div>

              <div className="pr-detail-item">
                <span>Email Address</span>
                <strong>{selectedPatient.email || "—"}</strong>
              </div>

              <div className="pr-detail-item">
                <span>Blood Group</span>
                <strong>
                  <Droplets size={14} />
                  {selectedPatient.blood || "Not available"}
                </strong>
              </div>

              <div className="pr-detail-item">
                <span>Department</span>
                <strong>
                  {selectedPatient.department || "—"}
                </strong>
              </div>

              <div className="pr-detail-item">
                <span>Doctor</span>
                <strong>
                  {selectedPatient.doctor || "Not assigned"}
                </strong>
              </div>

              <div className="pr-detail-item">
                <span>Registration Date</span>
                <strong>
                  {formatDate(selectedPatient.registeredAt)}
                </strong>
              </div>

              <div className="pr-detail-item pr-address">
                <span>
                  <MapPin size={13} />
                  Address
                </span>

                <strong>
                  {selectedPatient.address || "Not available"}
                </strong>
              </div>
            </div>

            {/* Appointment History */}
            <div className="pr-history">
              <div className="pr-history-heading">
                <h3>
                  <CalendarDays size={17} />
                  Appointment History
                </h3>

                <span>
                  {patientAppointments.length} Appointments
                </span>
              </div>

              {patientAppointments.length > 0 ? (
                <div className="pr-history-list">
                  {patientAppointments.map((appointment) => (
                    <div
                      className="pr-history-item"
                      key={appointment.id}
                    >
                      <div className="pr-history-icon">
                        <Clock3 size={17} />
                      </div>

                      <div className="pr-history-info">
                        <strong>{appointment.id}</strong>

                        <span>
                          {formatDate(appointment.date)} ·{" "}
                          {appointment.time || "Time not available"}
                        </span>

                        <span>
                          {appointment.doctorName ||
                            "Doctor not assigned"}
                        </span>
                      </div>

                      <span
                        className={`pr-history-status ${(
                          appointment.status || "Waiting"
                        )
                          .toLowerCase()
                          .replaceAll(" ", "-")}`}
                      >
                        {appointment.status || "Waiting"}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="pr-no-history">
                  No appointment history available.
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="pr-modal-footer">
              <button
                type="button"
                className="pr-modal-done"
                onClick={() => setSelectedPatient(null)}
              >
                Close Patient Profile
                <ArrowUpRight size={15} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PatientRecord;