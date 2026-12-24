
import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  CalendarDays,
  UserCheck,
  Clock,
  UserPlus,
  CalendarPlus,
  ArrowUpRight,
  ArrowRight,
  Activity,
  Stethoscope,
  XCircle,
  Clock3,
  TrendingUp,
  MoreHorizontal
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell
} from "recharts";

import { usePatients } from "../../context/PatientContext";
import { useAppointments } from "../../context/AppointmentContext";
import "./Dashboard.css";

// Convert dates to YYYY-MM-DD using local time.
// This avoids UTC timezone shifting date-only appointment values.
const getLocalDateKey = (value) => {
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

// Convert appointment time into a sortable number.
const getTimeSortValue = (time) => {
  if (!time) return 0;

  const match = String(time)
    .trim()
    .match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);

  if (!match) return 0;

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const meridiem = match[3]?.toUpperCase();

  if (meridiem === "PM" && hours !== 12) hours += 12;
  if (meridiem === "AM" && hours === 12) hours = 0;

  return hours * 60 + minutes;
};

function Dashboard() {
  const { patients = [] } = usePatients();
  const { appointments = [] } = useAppointments();

  const patientList = Array.isArray(patients) ? patients : [];
  const appointmentList = Array.isArray(appointments)
    ? appointments
    : [];

  const today = getLocalDateKey(new Date());

  // Today's appointments
  const todayAppointments = useMemo(() => {
    return appointmentList.filter(
      (item) => getLocalDateKey(item.date) === today
    );
  }, [appointmentList, today]);

  // Today's appointment status counts
  const waiting = todayAppointments.filter(
    (item) => item.status === "Waiting"
  ).length;

  const checkedIn = todayAppointments.filter(
    (item) => item.status === "Checked In"
  ).length;

  const cancelled = todayAppointments.filter(
    (item) => item.status === "Cancelled"
  ).length;

  const completed = todayAppointments.filter(
    (item) => item.status === "Completed"
  ).length;

  // Dynamic weekly appointment chart using real appointment data
  const weeklyData = useMemo(() => {
    const days = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - i);

      const dateKey = getLocalDateKey(date);

      const dayAppointments = appointmentList.filter(
        (item) => getLocalDateKey(item.date) === dateKey
      );

      days.push({
        dateKey,
        day: date.toLocaleDateString("en-IN", {
          weekday: "short"
        }),
        appointments: dayAppointments.length,
        completed: dayAppointments.filter(
          (item) => item.status === "Completed"
        ).length
      });
    }

    return days;
  }, [appointmentList]);

  // Appointment status chart
  const statusData = useMemo(
    () => [
      { name: "Waiting", value: waiting, color: "#F59E0B" },
      { name: "Checked In", value: checkedIn, color: "#0D9488" },
      { name: "Completed", value: completed, color: "#3B82F6" },
      { name: "Cancelled", value: cancelled, color: "#EF4444" }
    ],
    [waiting, checkedIn, completed, cancelled]
  );

  // Dashboard statistic cards
  const stats = [
    {
      title: "Today's Appointments",
      value: todayAppointments.length,
      note: "Appointments scheduled today",
      icon: CalendarDays,
      color: "#0D9488",
      bg: "#E5F6F3",
      link: "/appointments"
    },
    {
      title: "Waiting Patients",
      value: waiting,
      note: "Waiting for consultation",
      icon: Clock,
      color: "#D97706",
      bg: "#FFF5DF",
      link: "/queue"
    },
    {
      title: "Checked In",
      value: checkedIn,
      note: "Patients checked in today",
      icon: UserCheck,
      color: "#2563EB",
      bg: "#EAF1FF",
      link: "/queue"
    },
    {
      title: "Cancel Appointments",
      value: cancelled,
      note: "Cancelled appointments today",
      icon: XCircle,
      color: "#E34D59",
      bg: "#FFF0F0",
      link: "/appointments"
    },
    {
      title: "Total Patients",
      value: patientList.length,
      note: "Total registered patients",
      icon: Users,
      color: "#8B5CF6",
      bg: "#F2EBFF",
      link: "/records"
    }
  ];

  // Latest six appointments for today
  const recentAppointments = useMemo(() => {
    return [...todayAppointments]
      .sort(
        (a, b) =>
          getTimeSortValue(b.time) - getTimeSortValue(a.time)
      )
      .slice(0, 6);
  }, [todayAppointments]);

  const formatDate = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  const getStatusClass = (status) => {
    switch (status) {
      case "Waiting":
        return "status-waiting";
      case "Checked In":
        return "status-checked";
      case "Completed":
        return "status-completed";
      case "Cancelled":
        return "status-cancelled";
      default:
        return "status-waiting";
    }
  };

  return (
    <div className="dashboard-page">

      {/* Welcome Banner */}
      <section className="welcome-banner">
        <div className="welcome-content">
          <span className="welcome-tag">
            <Activity size={15} />
            Reception Overview
          </span>

          <h1>Welcome back, Reception Admin! 👋</h1>

          <p>
            Here's what's happening at City Care Hospital today.
            Manage patients and appointments from one place.
          </p>

          <div className="welcome-date">
            <CalendarDays size={17} />
            {formatDate}
          </div>

          <div className="welcome-actions">
            <Link to="/patients" className="welcome-btn primary">
              <UserPlus size={17} />
              Register Patient
            </Link>

            <Link to="/appointments" className="welcome-btn secondary">
              <CalendarPlus size={17} />
              Book Appointment
            </Link>
          </div>
        </div>

        <div className="welcome-decoration">
          <div className="welcome-circle">
            <Stethoscope size={95} strokeWidth={1.2} />
          </div>
        </div>
      </section>

      {/* Dashboard Heading */}
      <div className="dashboard-section-heading">
        <div>
          <h2>Hospital Overview</h2>
          <p>Monitor your hospital activities at a glance.</p>
        </div>

        <Link to="/reports" className="view-report-link">
          View Reports
          <ArrowUpRight size={17} />
        </Link>
      </div>

      {/* Statistics */}
      <section className="dashboard-stats">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              to={item.link}
              className="dashboard-stat-card"
              key={item.title}
            >
              <div className="stat-top">
                <div
                  className="stat-icon"
                  style={{
                    background: item.bg,
                    color: item.color
                  }}
                >
                  <Icon size={23} />
                </div>

                <span className="stat-arrow">
                  <ArrowUpRight size={18} />
                </span>
              </div>

              <div className="stat-number">{item.value}</div>
              <h3>{item.title}</h3>
              <p>{item.note}</p>
            </Link>
          );
        })}
      </section>

      {/* Charts */}
      <section className="dashboard-chart-grid">

        {/* Weekly Appointment Activity */}
        <div className="dashboard-panel appointment-chart-panel">
          <div className="panel-heading">
            <div>
              <h3>Appointment Activity</h3>
              <p>Actual appointment statistics for the last 7 days</p>
            </div>

            <span className="panel-icon">
              <TrendingUp size={20} />
            </span>
          </div>

          <div className="chart-legend">
            <span>
              <i className="legend-dot teal"></i>
              Appointments
            </span>

            <span>
              <i className="legend-dot blue"></i>
              Completed
            </span>
          </div>

          <div className="area-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyData}>
                <defs>
                  <linearGradient
                    id="appointmentGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="#0D9488"
                      stopOpacity={0.25}
                    />
                    <stop
                      offset="95%"
                      stopColor="#0D9488"
                      stopOpacity={0}
                    />
                  </linearGradient>

                  <linearGradient
                    id="completedGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="#3B82F6"
                      stopOpacity={0.18}
                    />
                    <stop
                      offset="95%"
                      stopColor="#3B82F6"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E9EFF0"
                />

                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#8A9A9B", fontSize: 12 }}
                />

                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#8A9A9B", fontSize: 12 }}
                />

                <Tooltip
                  contentStyle={{
                    borderRadius: "10px",
                    border: "1px solid #E5EEEC"
                  }}
                />

                <Area
                  type="monotone"
                  dataKey="appointments"
                  name="Appointments"
                  stroke="#0D9488"
                  strokeWidth={3}
                  fill="url(#appointmentGradient)"
                />

                <Area
                  type="monotone"
                  dataKey="completed"
                  name="Completed"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  fill="url(#completedGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Appointment Status */}
        <div className="dashboard-panel status-chart-panel">
          <div className="panel-heading">
            <div>
              <h3>Appointment Status</h3>
              <p>Today's appointment breakdown</p>
            </div>

            <MoreHorizontal size={22} color="#8A9A9B" />
          </div>

          <div className="status-chart">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={90}
                  paddingAngle={4}
                  stroke="none"
                >
                  {statusData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={entry.color}
                    />
                  ))}
                </Pie>

                <Tooltip />
              </PieChart>
            </ResponsiveContainer>

            <div className="donut-center">
              <strong>{todayAppointments.length}</strong>
              <span>Total</span>
            </div>
          </div>

          <div className="status-legend">
            {statusData.map((item) => (
              <div className="status-legend-item" key={item.name}>
                <span>
                  <i style={{ background: item.color }}></i>
                  {item.name}
                </span>

                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Appointments */}
      <section className="dashboard-panel recent-panel">
        <div className="panel-heading">
          <div>
            <h3>Today's Appointments</h3>
            <p>Latest scheduled patient appointments</p>
          </div>

          <Link to="/appointments" className="panel-view-link">
            View All
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="dashboard-table-wrap">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Appointment ID</th>
                <th>Doctor</th>
                <th>Time</th>
                <th>Priority</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {recentAppointments.length > 0 ? (
                recentAppointments.map((item, index) => (
                  <tr key={item.id || index}>
                    <td>
                      <div className="patient-table-info">
                        <div className="patient-avatar">
                          {(item.patientName || "P")
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <div>
                          <strong>
                            {item.patientName || "Patient"}
                          </strong>
                          <span>
                            {item.patientId || "No ID"}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td>{item.id || "-"}</td>
                    <td>{item.doctorName || "-"}</td>
                    <td>{item.time || "-"}</td>

                    <td>
                      <span
                        className={`priority-label ${
                          item.priority === "Emergency"
                            ? "priority-emergency"
                            : "priority-normal"
                        }`}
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
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="dashboard-empty">
                    No appointments found for today.
                    <Link to="/appointments">
                      Book an appointment
                    </Link>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="quick-actions-section">
        <div className="quick-heading">
          <h2>Quick Actions</h2>
          <p>Frequently used reception services.</p>
        </div>

        <div className="quick-actions-grid">
          <Link to="/patients" className="quick-action-card">
            <div className="quick-action-icon green">
              <UserPlus size={23} />
            </div>

            <div>
              <h3>New Patient</h3>
              <p>Register a patient</p>
            </div>

            <ArrowRight size={18} />
          </Link>

          <Link to="/appointments" className="quick-action-card">
            <div className="quick-action-icon blue">
              <CalendarPlus size={23} />
            </div>

            <div>
              <h3>Book Appointment</h3>
              <p>Schedule consultation</p>
            </div>

            <ArrowRight size={18} />
          </Link>

          <Link to="/queue" className="quick-action-card">
            <div className="quick-action-icon orange">
              <Clock3 size={23} />
            </div>

            <div>
              <h3>Manage Queue</h3>
              <p>Check patient queue</p>
            </div>

            <ArrowRight size={18} />
          </Link>

          <Link to="/records" className="quick-action-card">
            <div className="quick-action-icon purple">
              <Users size={23} />
            </div>

            <div>
              <h3>Patient Records</h3>
              <p>View patient details</p>
            </div>

            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

    </div>
  );
}

export default Dashboard;
