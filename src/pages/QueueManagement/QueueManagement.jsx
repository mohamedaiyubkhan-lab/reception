import { useMemo, useState } from "react";
import {
  Activity,
  Clock3,
  CheckCircle2,
  XCircle,
  Users,
  Search,
  RefreshCw,
  UserCheck,
  Check,
  X,
  CalendarDays,
  Stethoscope,
  Hash,
  AlertTriangle,
  ListFilter,
} from "lucide-react";
import { useAppointments } from "../../context/AppointmentContext";
import "./QueueManagement.css";

// Get date in local YYYY-MM-DD format
const getLocalDateKey = (value = new Date()) => {
  if (!value) return "";

  // Keep date-only strings unchanged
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

function QueueManagement() {
  const { appointments = [], updateStatus } = useAppointments();

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedDate, setSelectedDate] = useState(() =>
    getLocalDateKey()
  );
  const [notification, setNotification] = useState("");

  const statusFilters = [
    "All",
    "Waiting",
    "Checked In",
    "Completed",
    "Cancelled",
  ];

  // Appointments for the selected date
  const dateAppointments = useMemo(() => {
    return appointments.filter(
      (item) => getLocalDateKey(item.date) === selectedDate
    );
  }, [appointments, selectedDate]);

  // Statistics for the selected date
  const waiting = dateAppointments.filter(
    (item) => item.status === "Waiting"
  ).length;

  const checkedIn = dateAppointments.filter(
    (item) => item.status === "Checked In"
  ).length;

  const completed = dateAppointments.filter(
    (item) => item.status === "Completed"
  ).length;

  const cancelled = dateAppointments.filter(
    (item) => item.status === "Cancelled"
  ).length;

  // Search + status + date filtering
  const filteredAppointments = useMemo(() => {
    const searchText = search.toLowerCase().trim();

    return appointments
      .filter((item) => {
        const matchesDate =
          getLocalDateKey(item.date) === selectedDate;

        const matchesSearch =
          (item.patientName || "")
            .toLowerCase()
            .includes(searchText) ||
          (item.patientId || "")
            .toLowerCase()
            .includes(searchText) ||
          (item.id || "")
            .toLowerCase()
            .includes(searchText) ||
          (item.token || "")
            .toLowerCase()
            .includes(searchText) ||
          (item.doctorName || "")
            .toLowerCase()
            .includes(searchText);

        const matchesFilter =
          activeFilter === "All" ||
          (item.status || "Waiting") === activeFilter;

        return matchesDate && matchesSearch && matchesFilter;
      })
      .sort((a, b) => {
        // Emergency appointments first
        if (
          a.priority === "Emergency" &&
          b.priority !== "Emergency"
        ) {
          return -1;
        }

        if (
          b.priority === "Emergency" &&
          a.priority !== "Emergency"
        ) {
          return 1;
        }

        // Then sort by appointment time
        return (a.time || "").localeCompare(b.time || "");
      });
  }, [appointments, search, activeFilter, selectedDate]);

  // Reset filters and return to today
  const resetView = () => {
    setSearch("");
    setActiveFilter("All");
    setSelectedDate(getLocalDateKey());
  };

  // Update appointment status
  const handleStatusChange = (id, status) => {
    updateStatus(id, status);

    setNotification(
      `Appointment successfully marked as ${status}.`
    );

    // Clear previous notification timer safely
    window.clearTimeout(handleStatusChange.timer);

    handleStatusChange.timer = window.setTimeout(() => {
      setNotification("");
    }, 3000);
  };

  // Format date for table display
  const formatDate = (date) => {
    if (!date) return "—";

    const dateKey = getLocalDateKey(date);

    if (!dateKey) return "—";

    const parsedDate = new Date(`${dateKey}T00:00:00`);

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Format selected date for summary
  const formatSelectedDate = (date) => {
    if (!date) return "No date selected";

    const parsedDate = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Invalid date";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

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

  return (
    <div className="queue-page">
      {/* Page heading */}
      <div className="queue-heading">
        <div>
          <div className="queue-eyebrow">
            <Activity size={15} />
            RECEPTION MANAGEMENT
          </div>

          <h1>Queue Management</h1>

          <p>
            Monitor patient flow and manage appointments for your
            selected date.
          </p>
        </div>

        <button
          className="queue-refresh-btn"
          onClick={resetView}
          type="button"
        >
          <RefreshCw size={17} />
          Reset View
        </button>
      </div>

      {/* Highlight banner */}
      <div className="queue-banner">
        <div className="queue-banner-content">
          <div className="queue-banner-icon">
            <Users size={25} />
          </div>

          <div>
            <h2>Patient Queue Overview</h2>

            <p>
              Keep track of patient visits, waiting time and
              consultation progress from one place.
            </p>
          </div>
        </div>

        <div className="queue-banner-total">
          <span>Appointments on Selected Date</span>
          <strong>{dateAppointments.length}</strong>
        </div>
      </div>

      {/* Date filter */}
      <div className="queue-date-filter">
        <div className="queue-date-filter-label">
          <div className="queue-date-icon">
            <CalendarDays size={22} />
          </div>

          <div>
            <strong>Filter Queue by Date</strong>
            <span>
              Select a date to view its appointments and statistics.
            </span>
          </div>
        </div>

        <div className="queue-date-controls">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            aria-label="Select appointment date"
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

      {/* Selected date summary */}
      <div className="queue-date-summary">
        <div>
          <span>Currently Viewing</span>
          <strong>{formatSelectedDate(selectedDate)}</strong>
        </div>

        <div>
          <span>Total Appointments</span>
          <strong>{dateAppointments.length}</strong>
        </div>

        <div>
          <span>Filtered Results</span>
          <strong>{filteredAppointments.length}</strong>
        </div>
      </div>

      {/* Statistics */}
      <div className="queue-stats-grid">
        <div className="queue-stat-card">
          <div className="queue-stat-top">
            <span className="queue-stat-icon waiting-icon">
              <Clock3 size={21} />
            </span>

            <span className="queue-stat-label">Waiting</span>
          </div>

          <h2>{waiting}</h2>
          <p>Patients in the queue</p>
        </div>

        <div className="queue-stat-card">
          <div className="queue-stat-top">
            <span className="queue-stat-icon checked-icon">
              <UserCheck size={21} />
            </span>

            <span className="queue-stat-label">Checked In</span>
          </div>

          <h2>{checkedIn}</h2>
          <p>In Consultation</p>
        </div>

        <div className="queue-stat-card">
          <div className="queue-stat-top">
            <span className="queue-stat-icon completed-icon">
              <CheckCircle2 size={21} />
            </span>

            <span className="queue-stat-label">Completed</span>
          </div>

          <h2>{completed}</h2>
          <p>Consultations finished</p>
        </div>

        <div className="queue-stat-card">
          <div className="queue-stat-top">
            <span className="queue-stat-icon cancelled-icon">
              <XCircle size={21} />
            </span>

            <span className="queue-stat-label">Cancelled</span>
          </div>

          <h2>{cancelled}</h2>
          <p>Cancelled appointments</p>
        </div>
      </div>

      {/* Queue table */}
      <section className="queue-table-card">
        <div className="queue-table-heading">
          <div>
            <h2>Patient Queue</h2>

            <p>
              Manage patient appointments and consultation status.
            </p>
          </div>

          <div className="queue-live-indicator">
            <span />
            Queue Overview
          </div>
        </div>

        {/* Search and status filters */}
        <div className="queue-toolbar">
          <div className="queue-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search patient, token, ID or doctor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="queue-filter-label">
            <ListFilter size={17} />
            Filter:
          </div>

          <div className="queue-filter-buttons">
            {statusFilters.map((filter) => (
              <button
                key={filter}
                type="button"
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
        <div className="queue-table-wrapper">
          <table className="queue-table">
            <thead>
              <tr>
                <th>Patient Details</th>
                <th>Token / Appointment</th>
                <th>Doctor & Department</th>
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
                    {/* Patient details */}
                    <td>
                      <div className="queue-patient-cell">
                        <div className="queue-avatar">
                          {getInitials(item.patientName)}
                        </div>

                        <div>
                          <strong>
                            {item.patientName || "Unknown Patient"}
                          </strong>

                          <span>
                            {item.patientId ||
                              "Patient ID not available"}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Token */}
                    <td>
                      <div className="queue-token">
                        <strong>
                          <Hash size={13} />
                          {item.token || "—"}
                        </strong>

                        <span>{item.id || "—"}</span>
                      </div>
                    </td>

                    {/* Doctor */}
                    <td>
                      <div className="queue-doctor-cell">
                        <strong>
                          <Stethoscope size={14} />
                          {item.doctorName || "Not assigned"}
                        </strong>

                        <span>
                          {item.department || "General"}
                        </span>
                      </div>
                    </td>

                    {/* Date and time */}
                    <td>
                      <div className="queue-date-cell">
                        <strong>
                          <CalendarDays size={14} />
                          {formatDate(item.date)}
                        </strong>

                        <span>
                          <Clock3 size={13} />
                          {item.time || "—"}
                        </span>
                      </div>
                    </td>

                    {/* Priority */}
                    <td>
                      <span
                        className={`queue-priority ${
                          item.priority === "Emergency"
                            ? "emergency"
                            : "normal"
                        }`}
                      >
                        {item.priority === "Emergency" && (
                          <AlertTriangle size={13} />
                        )}

                        {item.priority || "Normal"}
                      </span>
                    </td>

                    {/* Status */}
                    <td>
                      <span
                        className={`queue-status ${(
                          item.status || "Waiting"
                        )
                          .toLowerCase()
                          .replaceAll(" ", "-")}`}
                      >
                        <span />
                        {item.status || "Waiting"}
                      </span>
                    </td>

                    {/* Actions */}
                    <td>
                      <div className="queue-actions">
                        {(item.status || "Waiting") === "Waiting" && (
                          <button
                            type="button"
                            className="queue-action check-in"
                            title="Check In"
                            onClick={() =>
                              handleStatusChange(
                                item.id,
                                "Checked In"
                              )
                            }
                          >
                            <UserCheck size={15} />
                            Check In
                          </button>
                        )}

                        {item.status === "Checked In" && (
                          <button
                            type="button"
                            className="queue-action complete"
                            title="Complete"
                            onClick={() =>
                              handleStatusChange(
                                item.id,
                                "Completed"
                              )
                            }
                          >
                            <Check size={15} />
                            Complete
                          </button>
                        )}

                        {(item.status === "Waiting" ||
                          item.status === "Checked In" ||
                          !item.status) && (
                          <button
                            type="button"
                            className="queue-action cancel"
                            title="Cancel"
                            onClick={() => {
                              const confirmed = window.confirm(
                                "Are you sure you want to cancel this appointment?"
                              );

                              if (confirmed) {
                                handleStatusChange(
                                  item.id,
                                  "Cancelled"
                                );
                              }
                            }}
                          >
                            <X size={15} />
                          </button>
                        )}

                        {(item.status === "Completed" ||
                          item.status === "Cancelled") && (
                          <span className="queue-no-action">
                            No action
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7">
                    <div className="queue-empty">
                      <div>
                        <Users size={28} />
                      </div>

                      <h3>No appointments found</h3>

                      <p>
                        No appointments match the selected date,
                        search term or status filter.
                      </p>

                      <button
                        type="button"
                        className="queue-empty-reset"
                        onClick={resetView}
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

        {/* Table footer */}
        <div className="queue-table-footer">
          <span>
            Showing <strong>{filteredAppointments.length}</strong>{" "}
            of <strong>{dateAppointments.length}</strong> appointments
            for the selected date
          </span>

          <span>Patient queue management</span>
        </div>
      </section>

      {/* Notification */}
      {notification && (
        <div className="queue-notification">
          <CheckCircle2 size={19} />
          {notification}
        </div>
      )}
    </div>
  );
}

export default QueueManagement;