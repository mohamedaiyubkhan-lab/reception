
import React, { useMemo, useState } from "react";
import {
  Search,
  CalendarDays,
  Clock3,
  Users,
  Stethoscope,
  CheckCircle2,
  XCircle,
  Coffee,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Phone,
  Filter,
  Activity,
  UserRound,
} from "lucide-react";
import "./DoctorAvailability.css";

const doctorsData = [
  {
    id: 1,
    name: "Dr. Arun Kumar",
    department: "Cardiology",
    specialization: "Heart Specialist",
    experience: "12 Years",
    room: "Room 101",
    time: "09:00 AM - 02:00 PM",
    fee: 700,
    status: "Available",
    color: "blue",
    initials: "AK",
    days: ["Mon", "Tue", "Wed", "Thu", "Fri"],
  },
  {
    id: 2,
    name: "Dr. Priya Sharma",
    department: "Neurology",
    specialization: "Neurologist",
    experience: "9 Years",
    room: "Room 204",
    time: "10:00 AM - 04:00 PM",
    fee: 800,
    status: "Available",
    color: "purple",
    initials: "PS",
    days: ["Mon", "Tue", "Wed", "Fri", "Sat"],
  },
  {
    id: 3,
    name: "Dr. Rahul Verma",
    department: "Orthopedics",
    specialization: "Bone Specialist",
    experience: "15 Years",
    room: "Room 305",
    time: "09:30 AM - 01:30 PM",
    fee: 600,
    status: "On Break",
    color: "orange",
    initials: "RV",
    days: ["Mon", "Tue", "Thu", "Fri", "Sat"],
  },
  {
    id: 4,
    name: "Dr. Meena Raj",
    department: "Pediatrics",
    specialization: "Child Specialist",
    experience: "8 Years",
    room: "Room 108",
    time: "11:00 AM - 05:00 PM",
    fee: 500,
    status: "Available",
    color: "pink",
    initials: "MR",
    days: ["Mon", "Wed", "Thu", "Fri", "Sat"],
  },
  {
    id: 5,
    name: "Dr. Sanjay Kumar",
    department: "General Medicine",
    specialization: "General Physician",
    experience: "10 Years",
    room: "Room 112",
    time: "09:00 AM - 03:00 PM",
    fee: 400,
    status: "Unavailable",
    color: "green",
    initials: "SK",
    days: ["Mon", "Tue", "Wed", "Thu", "Fri"],
  },
  {
    id: 6,
    name: "Dr. Divya Priya",
    department: "Dermatology",
    specialization: "Skin Specialist",
    experience: "7 Years",
    room: "Room 210",
    time: "12:00 PM - 06:00 PM",
    fee: 650,
    status: "Available",
    color: "teal",
    initials: "DP",
    days: ["Tue", "Wed", "Thu", "Fri", "Sat"],
  },
];

const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function DoctorAvailability() {
  const [doctors] = useState(doctorsData);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [selectedDay, setSelectedDay] = useState("Mon");
  const [weekOffset, setWeekOffset] = useState(0);

  const departments = [
    "All",
    ...new Set(doctors.map((doctor) => doctor.department)),
  ];

  const filteredDoctors = useMemo(() => {
    return doctors.filter((doctor) => {
      const matchesSearch =
        doctor.name.toLowerCase().includes(search.toLowerCase()) ||
        doctor.department.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || doctor.status === statusFilter;

      const matchesDepartment =
        departmentFilter === "All" ||
        doctor.department === departmentFilter;

      return matchesSearch && matchesStatus && matchesDepartment;
    });
  }, [doctors, search, statusFilter, departmentFilter]);

  const availableCount = doctors.filter(
    (doctor) => doctor.status === "Available"
  ).length;

  const breakCount = doctors.filter(
    (doctor) => doctor.status === "On Break"
  ).length;

  const unavailableCount = doctors.filter(
    (doctor) => doctor.status === "Unavailable"
  ).length;

  const todayDoctors = doctors.filter((doctor) =>
    doctor.days.includes(selectedDay)
  );

  const getWeekDate = (dayIndex) => {
    const today = new Date();
    const monday = new Date(today);
    const currentDay = today.getDay();
    monday.setDate(today.getDate() - ((currentDay + 6) % 7) + weekOffset * 7);
    monday.setDate(monday.getDate() + dayIndex);

    return monday.getDate();
  };

  return (
    <div className="doctor-availability-page">

      {/* Page Heading */}
      <div className="availability-heading">
        <div>
          <span className="availability-eyebrow">
            HOSPITAL MANAGEMENT / DOCTORS
          </span>
          <h1>Doctor Availability</h1>
          <p>Manage doctor schedules and daily availability.</p>
        </div>

        <div className="availability-date">
          <CalendarDays size={19} />
          <span>
            {new Date().toLocaleDateString("en-IN", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </span>
        </div>
      </div>

      {/* Statistics */}
      <div className="availability-stats">
        <div className="availability-stat-card">
          <div className="availability-stat-icon total">
            <Users size={23} />
          </div>
          <div>
            <p>Total Doctors</p>
            <h2>{doctors.length}</h2>
            <span>Registered doctors</span>
          </div>
        </div>

        <div className="availability-stat-card">
          <div className="availability-stat-icon available">
            <CheckCircle2 size={23} />
          </div>
          <div>
            <p>Available Now</p>
            <h2>{availableCount}</h2>
            <span>Ready for consultation</span>
          </div>
        </div>

        <div className="availability-stat-card">
          <div className="availability-stat-icon break">
            <Coffee size={23} />
          </div>
          <div>
            <p>On Break</p>
            <h2>{breakCount}</h2>
            <span>Temporarily unavailable</span>
          </div>
        </div>

        <div className="availability-stat-card">
          <div className="availability-stat-icon unavailable">
            <XCircle size={23} />
          </div>
          <div>
            <p>Unavailable</p>
            <h2>{unavailableCount}</h2>
            <span>Not accepting patients</span>
          </div>
        </div>
      </div>

      {/* Schedule */}
      <section className="weekly-schedule-card">
        <div className="section-heading">
          <div>
            <h2><CalendarDays size={21} /> Weekly Schedule</h2>
            <p>View doctor availability throughout the week.</p>
          </div>

          <div className="week-navigation">
            <button
              onClick={() => setWeekOffset((old) => old - 1)}
              aria-label="Previous week"
            >
              <ChevronLeft size={18} />
            </button>
            <span>
              {weekOffset === 0
                ? "Current Week"
                : weekOffset > 0
                  ? `${weekOffset} Week(s) Ahead`
                  : `${Math.abs(weekOffset)} Week(s) Ago`}
            </span>
            <button
              onClick={() => setWeekOffset((old) => old + 1)}
              aria-label="Next week"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        <div className="week-days">
          {weekDays.map((day, index) => (
            <button
              key={day}
              className={selectedDay === day ? "active" : ""}
              onClick={() => setSelectedDay(day)}
            >
              <span>{day}</span>
              <strong>{getWeekDate(index)}</strong>
              <small>
                {doctors.filter((doctor) => doctor.days.includes(day)).length}
                {" "}Doctors
              </small>
            </button>
          ))}
        </div>

        <div className="schedule-summary">
          <Activity size={17} />
          <span>
            {todayDoctors.length} doctors have scheduled working hours on{" "}
            <strong>{selectedDay}</strong>.
          </span>
        </div>
      </section>

      {/* Doctor Directory */}
      <section className="doctor-directory">

        <div className="directory-heading">
          <div>
            <h2>Doctor Directory</h2>
            <p>Find doctors and check their consultation schedules.</p>
          </div>

          <span className="doctor-count">
            {filteredDoctors.length} Doctors Found
          </span>
        </div>

        {/* Filters */}
        <div className="doctor-filters">
          <div className="doctor-search">
            <Search size={19} />
            <input
              type="text"
              placeholder="Search doctor or department..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-select">
            <Filter size={17} />
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
            >
              {departments.map((department) => (
                <option key={department}>{department}</option>
              ))}
            </select>
          </div>

          <select
            className="status-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Available">Available</option>
            <option value="On Break">On Break</option>
            <option value="Unavailable">Unavailable</option>
          </select>
        </div>

        {/* Doctor Cards */}
        <div className="doctor-card-grid">
          {filteredDoctors.map((doctor) => (
            <div className="doctor-profile-card" key={doctor.id}>

              <div className="doctor-card-top">
                <div className={`doctor-avatar ${doctor.color}`}>
                  {doctor.initials}
                </div>

                <span
                  className={`doctor-status ${doctor.status
                    .toLowerCase()
                    .replace(" ", "-")}`}
                >
                  <span></span>
                  {doctor.status}
                </span>
              </div>

              <div className="doctor-profile-info">
                <h3>{doctor.name}</h3>
                <p>{doctor.specialization}</p>
                <span className="department-tag">
                  <Stethoscope size={13} />
                  {doctor.department}
                </span>
              </div>

              <div className="doctor-details">
                <div>
                  <UserRound size={16} />
                  <span>Experience</span>
                  <strong>{doctor.experience}</strong>
                </div>

                <div>
                  <MapPin size={16} />
                  <span>Location</span>
                  <strong>{doctor.room}</strong>
                </div>

                <div>
                  <Clock3 size={16} />
                  <span>Timing</span>
                  <strong>{doctor.time}</strong>
                </div>

                <div>
                  <Phone size={16} />
                  <span>Consultation</span>
                  <strong>₹{doctor.fee}</strong>
                </div>
              </div>

              <div className="doctor-working-days">
                <span>Working Days</span>
                <div>
                  {weekDays.map((day) => (
                    <span
                      key={day}
                      className={
                        doctor.days.includes(day) ? "day-active" : ""
                      }
                    >
                      {day.charAt(0)}
                    </span>
                  ))}
                </div>
              </div>

              <div className="doctor-card-footer">
                <span>
                  {doctor.days.includes(selectedDay)
                    ? `Scheduled on ${selectedDay}`
                    : `Not scheduled on ${selectedDay}`}
                </span>
                <span className="schedule-indicator">
                  {doctor.days.includes(selectedDay) ? "●" : "○"}
                </span>
              </div>

            </div>
          ))}
        </div>

        {filteredDoctors.length === 0 && (
          <div className="no-doctors">
            <Search size={35} />
            <h3>No doctors found</h3>
            <p>Try changing your search or filter.</p>
          </div>
        )}
      </section>
    </div>
  );
}

export default DoctorAvailability;
