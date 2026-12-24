import { useMemo, useState } from "react";
import {
  FileBarChart,
  CalendarDays,
  Users,
  CheckCircle2,
  XCircle,
  Clock3,
  IndianRupee,
  TrendingUp,
  Search,
  Printer,
  RefreshCw,
  Activity,
  Stethoscope,
  Wallet,
  ClipboardList,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
} from "recharts";

import { useAppointments } from "../../context/AppointmentContext";
import { usePatients } from "../../context/PatientContext";
import "./Report.css";

// Local date helper: YYYY-MM-DD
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

function Report() {
  const { appointments = [] } = useAppointments();
  const { patients = [] } = usePatients();

  const [period, setPeriod] = useState("Today");
  const [selectedDate, setSelectedDate] = useState(() =>
    getLocalDateKey()
  );
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const todayString = getLocalDateKey();

  // Get start date for Week and Month
  const getStartDate = (selectedPeriod) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);

    if (selectedPeriod === "Week") {
      date.setDate(date.getDate() - 6);
    }

    if (selectedPeriod === "Month") {
      date.setDate(1);
    }

    return getLocalDateKey(date);
  };

  // Main report appointment data
  const reportAppointments = useMemo(() => {
    let startDate;
    let endDate;

    if (period === "Custom") {
      startDate = selectedDate;
      endDate = selectedDate;
    } else if (period === "Today") {
      startDate = todayString;
      endDate = todayString;
    } else {
      startDate = getStartDate(period);
      endDate = todayString;
    }

    if (!startDate || !endDate) return [];

    return appointments.filter((item) => {
      const appointmentDate = getLocalDateKey(item.date);

      return (
        appointmentDate &&
        appointmentDate >= startDate &&
        appointmentDate <= endDate
      );
    });
  }, [appointments, period, selectedDate, todayString]);

  // Appointment statistics
  const totalAppointments = reportAppointments.length;

  const completed = reportAppointments.filter(
    (item) => item.status === "Completed"
  ).length;

  const cancelled = reportAppointments.filter(
    (item) => item.status === "Cancelled"
  ).length;

  const waiting = reportAppointments.filter(
    (item) => item.status === "Waiting"
  ).length;

  const checkedIn = reportAppointments.filter(
    (item) => item.status === "Checked In"
  ).length;

  // Payment calculation
  const getPayment = (item) => {
    const amount = Number(item.payment) || 0;

    if (item.status === "Cancelled") return 0;

    if (item.paymentStatus === "Paid") {
      return amount;
    }

    if (item.paymentStatus === "Partial") {
      return Math.min(
        amount,
        Number(item.paidAmount) || 0
      );
    }

    return 0;
  };

  // Total collected revenue
  const totalRevenue = reportAppointments.reduce(
    (sum, item) => sum + getPayment(item),
    0
  );

  // Pending payment calculation
  const pendingPayment = reportAppointments.reduce(
    (sum, item) => {
      if (item.status === "Cancelled") return sum;

      const amount = Number(item.payment) || 0;

      return (
        sum + Math.max(0, amount - getPayment(item))
      );
    },
    0
  );

  // Currency formatter
  const formatCurrency = (amount) =>
    `₹${Number(amount).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;

  // Format date for display
  const formatDate = (date) => {
    if (!date) return "—";

    const dateKey = getLocalDateKey(date);

    if (!dateKey) return "—";

    return new Date(`${dateKey}T00:00:00`).toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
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

  // Daily appointment chart
  const chartData = useMemo(() => {
    const days =
      period === "Today" || period === "Custom"
        ? 1
        : period === "Week"
          ? 7
          : 30;

    return Array.from({ length: days }, (_, index) => {
      let date;

      if (period === "Custom") {
        date = new Date(`${selectedDate}T00:00:00`);
      } else {
        date = new Date();
        date.setHours(0, 0, 0, 0);
        date.setDate(date.getDate() - (days - 1 - index));
      }

      const dateKey = getLocalDateKey(date);

      const dayAppointments = appointments.filter(
        (item) => getLocalDateKey(item.date) === dateKey
      );

      return {
        date: dateKey,
        label:
          period === "Today"
            ? "Today"
            : period === "Custom"
              ? "Selected Date"
              : date.toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                }),
        appointments: dayAppointments.length,
        completed: dayAppointments.filter(
          (item) => item.status === "Completed"
        ).length,
      };
    });
  }, [appointments, period, selectedDate]);

  // Department report
  const departmentData = useMemo(() => {
    const departments = {};

    reportAppointments.forEach((item) => {
      const department = item.department || "General";

      departments[department] =
        (departments[department] || 0) + 1;
    });

    return Object.entries(departments)
      .map(([name, count]) => ({
        name,
        patients: count,
      }))
      .sort((a, b) => b.patients - a.patients)
      .slice(0, 6);
  }, [reportAppointments]);

  // Search and status filtering
  const filteredAppointments = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return reportAppointments.filter((item) => {
      const matchesSearch =
        (item.patientName || "")
          .toLowerCase()
          .includes(keyword) ||
        (item.id || "").toLowerCase().includes(keyword) ||
        (item.token || "").toLowerCase().includes(keyword) ||
        (item.doctorName || "")
          .toLowerCase()
          .includes(keyword);

      const matchesStatus =
        statusFilter === "All" ||
        item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [reportAppointments, search, statusFilter]);

  // Select a custom date
  const handleDateChange = (value) => {
    setSelectedDate(value);
    setPeriod("Custom");
  };

  // Period button
  const handlePeriodChange = (value) => {
    setPeriod(value);

    if (value === "Today") {
      setSelectedDate(todayString);
    }
  };

  // Reset all filters
  const resetFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setPeriod("Today");
    setSelectedDate(getLocalDateKey());
  };

  // Print report
  const handlePrint = () => {
    window.print();
  };

  const reportPeriodLabel =
    period === "Custom"
      ? formatSelectedDate(selectedDate)
      : period === "Today"
        ? "Today"
        : period === "Week"
          ? "Last 7 Days"
          : "This Month";

  return (
    <div className="report-page">
      {/* Header */}
      <div className="report-heading">
        <div>
          <div className="report-eyebrow">
            <Activity size={15} />
            HOSPITAL ANALYTICS
          </div>

          <h1>Reports & Analytics</h1>

          <p>
            Monitor hospital appointments, revenue and patient activity.
          </p>
        </div>

        <div className="report-header-actions">
          <button
            type="button"
            className="report-reset-btn"
            onClick={resetFilters}
          >
            <RefreshCw size={16} />
            Reset
          </button>

          <button
            type="button"
            className="report-print-btn"
            onClick={handlePrint}
          >
            <Printer size={16} />
            Print Report
          </button>
        </div>
      </div>

      {/* Banner */}
      <div className="report-banner">
        <div className="report-banner-left">
          <div className="report-banner-icon">
            <FileBarChart size={28} />
          </div>

          <div>
            <h2>Hospital Performance Overview</h2>

            <p>
              Review patient activity, consultation performance and
              financial summaries.
            </p>
          </div>
        </div>

        <div className="report-banner-date">
          <CalendarDays size={17} />

          <span>
            {new Date(`${todayString}T00:00:00`).toLocaleDateString(
              "en-IN",
              {
                day: "2-digit",
                month: "long",
                year: "numeric",
              }
            )}
          </span>
        </div>
      </div>

      {/* Period Filters */}
      <div className="report-period-bar">
        <div>
          <h3>Report Period</h3>
          <p>Select a period or choose a specific date.</p>
        </div>

        <div className="report-period-buttons">
          {["Today", "Week", "Month"].map((item) => (
            <button
              type="button"
              key={item}
              className={period === item ? "active" : ""}
              onClick={() => handlePeriodChange(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Date Filter */}
      <div className="report-date-filter">
        <div className="report-date-filter-label">
          <div className="report-date-icon">
            <CalendarDays size={22} />
          </div>

          <div>
            <strong>Filter Report by Date</strong>
            <span>
              Select a specific date to view its report.
            </span>
          </div>
        </div>

        <div className="report-date-controls">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => handleDateChange(e.target.value)}
            aria-label="Select report date"
          />

          <button
            type="button"
            onClick={() => {
              setSelectedDate(todayString);
              setPeriod("Today");
            }}
          >
            <CalendarDays size={16} />
            Today
          </button>
        </div>
      </div>

      {/* Selected Period Summary */}
      <div className="report-date-summary">
        <div>
          <span>Currently Viewing</span>
          <strong>{reportPeriodLabel}</strong>
        </div>

        <div>
          <span>Total Appointments</span>
          <strong>{totalAppointments}</strong>
        </div>

        <div>
          <span>Report Records</span>
          <strong>{filteredAppointments.length}</strong>
        </div>
      </div>

      {/* Appointment Statistics */}
      <div className="report-stats-grid">
        <div className="report-stat-card">
          <div className="report-stat-top">
            <div className="report-stat-icon appointments">
              <CalendarDays size={21} />
            </div>

            <span>Total Appointments</span>
          </div>

          <h2>{totalAppointments}</h2>
          <p>Appointments in selected period</p>
        </div>

        <div className="report-stat-card">
          <div className="report-stat-top">
            <div className="report-stat-icon completed">
              <CheckCircle2 size={21} />
            </div>

            <span>Completed</span>
          </div>

          <h2>{completed}</h2>
          <p>Completed consultations</p>
        </div>

        <div className="report-stat-card">
          <div className="report-stat-top">
            <div className="report-stat-icon cancelled">
              <XCircle size={21} />
            </div>

            <span>Cancelled</span>
          </div>

          <h2>{cancelled}</h2>
          <p>Cancelled appointments</p>
        </div>

        <div className="report-stat-card">
          <div className="report-stat-top">
            <div className="report-stat-icon waiting">
              <Clock3 size={21} />
            </div>

            <span>Waiting / Checked In</span>
          </div>

          <h2>{waiting + checkedIn}</h2>
          <p>Active queue patients</p>
        </div>
      </div>

      {/* Financial Cards */}
      <div className="report-finance-grid">
        <div className="report-finance-card revenue">
          <div className="report-finance-icon">
            <IndianRupee size={22} />
          </div>

          <div>
            <span>Collected Payments</span>

            <h2>{formatCurrency(totalRevenue)}</h2>

            <p>
              <TrendingUp size={14} />
              Recorded paid amount
            </p>
          </div>
        </div>

        <div className="report-finance-card pending">
          <div className="report-finance-icon">
            <Wallet size={22} />
          </div>

          <div>
            <span>Pending Payments</span>

            <h2>{formatCurrency(pendingPayment)}</h2>

            <p>Outstanding consultation balance</p>
          </div>
        </div>

        <div className="report-finance-card patients">
          <div className="report-finance-icon">
            <Users size={22} />
          </div>

          <div>
            <span>Registered Patients</span>

            <h2>{patients.length}</h2>

            <p>Total patient database</p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="report-charts-grid">
        {/* Appointment Trends */}
        <section className="report-chart-card">
          <div className="report-chart-heading">
            <div>
              <h3>Appointment Trends</h3>

              <p>
                Appointment activity over the selected period
              </p>
            </div>

            <span className="report-chart-badge">
              <TrendingUp size={14} />
              Activity
            </span>
          </div>

          <div className="report-chart-area">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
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
                      stopColor="#0b9688"
                      stopOpacity={0.25}
                    />

                    <stop
                      offset="95%"
                      stopColor="#0b9688"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#edf2f0"
                />

                <XAxis
                  dataKey="label"
                  tick={{ fill: "#91a09b", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />

                <YAxis
                  allowDecimals={false}
                  tick={{ fill: "#91a09b", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />

                <Tooltip
                  contentStyle={{
                    border: "1px solid #e5efeb",
                    borderRadius: "10px",
                    fontSize: "12px",
                  }}
                />

                <Area
                  type="monotone"
                  dataKey="appointments"
                  name="Appointments"
                  stroke="#0b9688"
                  strokeWidth={3}
                  fill="url(#appointmentGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Department Overview */}
        <section className="report-chart-card">
          <div className="report-chart-heading">
            <div>
              <h3>Department Overview</h3>
              <p>Appointments by department</p>
            </div>

            <span className="report-chart-badge">
              <Stethoscope size={14} />
              Departments
            </span>
          </div>

          <div className="report-chart-area">
            {departmentData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={departmentData}
                  layout="vertical"
                  margin={{ left: 10, right: 20 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    horizontal={false}
                    stroke="#edf2f0"
                  />

                  <XAxis
                    type="number"
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#91a09b", fontSize: 10 }}
                  />

                  <YAxis
                    type="category"
                    dataKey="name"
                    width={95}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#71857e", fontSize: 10 }}
                  />

                  <Tooltip
                    contentStyle={{
                      border: "1px solid #e5efeb",
                      borderRadius: "10px",
                      fontSize: "12px",
                    }}
                  />

                  <Bar
                    dataKey="patients"
                    name="Appointments"
                    fill="#159b8b"
                    radius={[0, 6, 6, 0]}
                    barSize={17}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="report-chart-empty">
                <Stethoscope size={28} />
                <p>No department data available</p>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Appointment Report Table */}
      <section className="report-table-card">
        <div className="report-table-heading">
          <div>
            <h2>Appointment Report</h2>

            <p>
              Detailed appointment information for the selected period.
            </p>
          </div>

          <div className="report-table-count">
            <ClipboardList size={15} />
            {filteredAppointments.length} Records
          </div>
        </div>

        {/* Search and Status Filter */}
        <div className="report-toolbar">
          <div className="report-search">
            <Search size={17} />

            <input
              type="text"
              placeholder="Search patient, token, doctor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Waiting">Waiting</option>
            <option value="Checked In">Checked In</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {/* Table */}
        <div className="report-table-wrapper">
          <table className="report-table">
            <thead>
              <tr>
                <th>Appointment ID</th>
                <th>Patient Name</th>
                <th>Token</th>
                <th>Doctor</th>
                <th>Department</th>
                <th>Date</th>
                <th>Payment</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {filteredAppointments.length > 0 ? (
                filteredAppointments.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong className="report-id">
                        {item.id || "—"}
                      </strong>
                    </td>

                    <td>
                      <div className="report-patient">
                        <div>
                          {(item.patientName || "P")
                            .trim()
                            .split(/\s+/)
                            .map((word) => word[0])
                            .join("")
                            .slice(0, 2)
                            .toUpperCase()}
                        </div>

                        <strong>
                          {item.patientName || "Unknown"}
                        </strong>
                      </div>
                    </td>

                    <td>
                      <span className="report-token">
                        {item.token || "—"}
                      </span>
                    </td>

                    <td>{item.doctorName || "Not assigned"}</td>

                    <td>
                      <span className="report-department">
                        {item.department || "General"}
                      </span>
                    </td>

                    <td>{formatDate(item.date)}</td>

                    <td>
                      <strong className="report-amount">
                        {formatCurrency(getPayment(item))}
                      </strong>
                    </td>

                    <td>
                      <span
                        className={`report-status ${(
                          item.status || "Waiting"
                        )
                          .toLowerCase()
                          .replaceAll(" ", "-")}`}
                      >
                        {item.status || "Waiting"}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8">
                    <div className="report-empty">
                      <FileBarChart size={28} />

                      <h3>No report records found</h3>

                      <p>
                        Try changing the date, period or search filters.
                      </p>

                      <button
                        type="button"
                        className="report-empty-reset"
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

        {/* Footer */}
        <div className="report-table-footer">
          Showing {filteredAppointments.length} of{" "}
          {totalAppointments} records
        </div>
      </section>
    </div>
  );
}

export default Report;