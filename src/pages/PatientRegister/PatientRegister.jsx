import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  UserPlus,
  Users,
  Search,
  CalendarPlus,
  Eye,
  X,
  User,
  Phone,
  Mail,
  MapPin,
  Stethoscope,
  Droplet,
  CheckCircle2,
  AlertCircle,
  ClipboardList,
} from "lucide-react";

import { usePatients } from "../../context/PatientContext";
import "./PatientRegister.css";

const departmentDoctors = {
  Cardiology: ["Dr. Arun Kumar", "Dr. Priya"],
  Neurology: ["Dr. Rajesh", "Dr. Meena"],
  Orthopedics: ["Dr. Kumar", "Dr. Divya"],
  General: ["Dr. Suresh", "Dr. Anitha"],
  Pediatrics: ["Dr. Nisha", "Dr. Karthik"],
};

const emptyForm = {
  name: "",
  age: "",
  gender: "",
  phone: "",
  email: "",
  blood: "",
  department: "",
  doctor: "",
  address: "",
};

export default function PatientRegister() {
  const navigate = useNavigate();
  const { patients = [], addPatient } = usePatients();

  const [activeTab, setActiveTab] = useState("existing");
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [notification, setNotification] = useState("");
  const [notificationType, setNotificationType] = useState("success");

  const doctors = departmentDoctors[form.department] || [];

  const filteredPatients = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return patients;

    return patients.filter((patient) =>
      [
        patient.id,
        patient.name,
        patient.phone,
        patient.department,
        patient.doctor,
        patient.doctorName,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query))
    );
  }, [patients, search]);

  const showMessage = (message, type = "success") => {
    setNotification(message);
    setNotificationType(type);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "department" ? { doctor: "" } : {}),
    }));
  };

  const openAppointment = (patient) => {
    if (!patient?.id) {
      showMessage("Patient ID is missing. Please check the patient record.", "error");
      return;
    }

    navigate("/appointments", {
      state: {
        openBooking: true,
        patientId: patient.id,
      },
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (
      !form.name.trim() ||
      !form.age ||
      !form.gender ||
      !form.phone.trim() ||
      !form.department ||
      !form.doctor
    ) {
      showMessage("Please fill in all required fields.", "error");
      return;
    }

    if (!/^\d{10}$/.test(form.phone.trim())) {
      showMessage("Please enter a valid 10-digit phone number.", "error");
      return;
    }

    const age = Number(form.age);

    if (!Number.isInteger(age) || age < 0 || age > 120) {
      showMessage("Please enter a valid age between 0 and 120.", "error");
      return;
    }

    if (
      form.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      showMessage("Please enter a valid email address.", "error");
      return;
    }

    try {
      const patientData = {
        ...form,
        name: form.name.trim(),
        age,
        phone: form.phone.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        registeredAt: new Date().toISOString(),
      };

      // addPatient must return the newly created patient.
      const savedPatient = addPatient(patientData);

      if (!savedPatient?.id) {
        showMessage(
          "Patient could not be saved. Please check PatientContext.jsx.",
          "error"
        );
        return;
      }

      setForm(emptyForm);
      setNotification("");

      // Open Appointment page with the newly registered patient.
      openAppointment(savedPatient);
    } catch (error) {
      console.error("Patient registration error:", error);
      showMessage("Something went wrong while registering the patient.", "error");
    }
  };

  const startNewRegistration = () => {
    setForm(emptyForm);
    setNotification("");
    setActiveTab("new");
  };

  return (
    <div className="patient-register-page">
      <div className="patient-page-heading">
        <div>
          <span className="patient-page-eyebrow">PATIENT MANAGEMENT</span>
          <h1>Patient Registration</h1>
          <p>Register patients, manage patient details and book appointments.</p>
        </div>

        <button className="patient-primary-btn" onClick={startNewRegistration}>
          <UserPlus size={18} />
          New Patient
        </button>
      </div>

      <div className="patient-summary-grid">
        <div className="patient-summary-card">
          <div className="patient-summary-icon blue">
            <Users size={22} />
          </div>
          <div>
            <span>Total Patients</span>
            <strong>{patients.length}</strong>
            <small>Registered patient records</small>
          </div>
        </div>

        <div className="patient-summary-card">
          <div className="patient-summary-icon green">
            <UserPlus size={22} />
          </div>
          <div>
            <span>New Registration</span>
            <strong>{patients.filter((p) => {
              if (!p.registeredAt) return false;
              return (
                new Date(p.registeredAt).toDateString() ===
                new Date().toDateString()
              );
            }).length}</strong>
            <small>Registered today</small>
          </div>
        </div>

        <div className="patient-summary-card">
          <div className="patient-summary-icon purple">
            <ClipboardList size={22} />
          </div>
          <div>
            <span>Departments</span>
            <strong>{new Set(patients.map((p) => p.department).filter(Boolean)).size}</strong>
            <small>Departments represented</small>
          </div>
        </div>
      </div>

      {notification && (
        <div className={`patient-notification ${notificationType}`}>
          {notificationType === "success" ? (
            <CheckCircle2 size={18} />
          ) : (
            <AlertCircle size={18} />
          )}
          {notification}
          <button onClick={() => setNotification("")} aria-label="Close notification">
            <X size={17} />
          </button>
        </div>
      )}

      <div className="patient-tabs">
        <button
          className={activeTab === "existing" ? "active" : ""}
          onClick={() => setActiveTab("existing")}
        >
          <Users size={17} /> Existing Patients
        </button>

        <button
          className={activeTab === "new" ? "active" : ""}
          onClick={() => {
            setNotification("");
            setActiveTab("new");
          }}
        >
          <UserPlus size={17} /> New Patient
        </button>
      </div>

      {activeTab === "new" ? (
        <section className="patient-form-card">
          <div className="patient-section-heading">
            <div>
              <h2>Register New Patient</h2>
              <p>Enter the patient's information below.</p>
            </div>
            <span className="patient-form-badge">New Registration</span>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="patient-form-grid">
              <label>
                Patient Name <span>*</span>
                <div className="patient-input-wrap">
                  <User size={17} />
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter patient name"
                  />
                </div>
              </label>

              <label>
                Age <span>*</span>
                <input
                  type="number"
                  name="age"
                  min="0"
                  max="120"
                  value={form.age}
                  onChange={handleChange}
                  placeholder="Enter age"
                />
              </label>

              <label>
                Gender <span>*</span>
                <select name="gender" value={form.gender} onChange={handleChange}>
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </label>

              <label>
                Phone Number <span>*</span>
                <div className="patient-input-wrap">
                  <Phone size={17} />
                  <input
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    maxLength={10}
                    inputMode="numeric"
                    placeholder="10-digit phone number"
                  />
                </div>
              </label>

              <label>
                Email Address
                <div className="patient-input-wrap">
                  <Mail size={17} />
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="patient@example.com"
                  />
                </div>
              </label>

              <label>
                Blood Group
                <div className="patient-input-wrap">
                  <Droplet size={17} />
                  <select name="blood" value={form.blood} onChange={handleChange}>
                    <option value="">Select blood group</option>
                    {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
                      (blood) => (
                        <option key={blood} value={blood}>{blood}</option>
                      )
                    )}
                  </select>
                </div>
              </label>

              <label>
                Department <span>*</span>
                <select
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                >
                  <option value="">Select department</option>
                  {Object.keys(departmentDoctors).map((department) => (
                    <option key={department} value={department}>
                      {department}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Doctor Name <span>*</span>
                <div className="patient-input-wrap">
                  <Stethoscope size={17} />
                  <select
                    name="doctor"
                    value={form.doctor}
                    onChange={handleChange}
                    disabled={!form.department}
                  >
                    <option value="">
                      {form.department ? "Select doctor" : "Select department first"}
                    </option>
                    {doctors.map((doctor) => (
                      <option key={doctor} value={doctor}>{doctor}</option>
                    ))}
                  </select>
                </div>
              </label>

              <label className="patient-full-width">
                Address
                <div className="patient-input-wrap">
                  <MapPin size={17} />
                  <input
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="Enter patient address"
                  />
                </div>
              </label>
            </div>

            <div className="patient-form-actions">
              <button
                type="button"
                className="patient-secondary-btn"
                onClick={() => {
                  setForm(emptyForm);
                  setNotification("");
                }}
              >
                Clear Form
              </button>

              <button type="submit" className="patient-primary-btn">
                <CalendarPlus size={18} />
                Register & Book Appointment
              </button>
            </div>
          </form>
        </section>
      ) : (
        <section className="patient-table-card">
          <div className="patient-section-heading">
            <div>
              <h2>Registered Patients</h2>
              <p>View patient information or book an appointment.</p>
            </div>
            <div className="patient-search-box">
              <Search size={18} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name, ID or phone..."
              />
            </div>
          </div>

          <div className="patient-table-scroll">
            <table className="patient-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Patient ID</th>
                  <th>Age / Gender</th>
                  <th>Phone</th>
                  <th>Department</th>
                  <th>Doctor</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredPatients.length > 0 ? (
                  filteredPatients.map((patient) => (
                    <tr key={patient.id}>
                      <td>
                        <div className="patient-name-cell">
                          <div className="patient-avatar">
                            {patient.name?.charAt(0)?.toUpperCase() || "P"}
                          </div>
                          <strong>{patient.name}</strong>
                        </div>
                      </td>
                      <td><span className="patient-id">{patient.id}</span></td>
                      <td>{patient.age} / {patient.gender}</td>
                      <td>{patient.phone}</td>
                      <td>{patient.department || "—"}</td>
                      <td>{patient.doctor || patient.doctorName || "—"}</td>
                      <td>
                        <div className="patient-action-buttons">
                          <button
                            className="patient-view-btn"
                            title="View patient"
                            onClick={() => setSelectedPatient(patient)}
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            className="patient-book-btn"
                            onClick={() => openAppointment(patient)}
                          >
                            <CalendarPlus size={15} />
                            Appointment
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="patient-empty-state">
                      <Users size={30} />
                      <strong>No patients found</strong>
                      <span>Try another search or register a new patient.</span>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {selectedPatient && (
        <div className="patient-modal-overlay" onClick={() => setSelectedPatient(null)}>
          <div className="patient-details-modal" onClick={(e) => e.stopPropagation()}>
            <div className="patient-modal-header">
              <div>
                <span>Patient Information</span>
                <h2>{selectedPatient.name}</h2>
              </div>
              <button onClick={() => setSelectedPatient(null)} aria-label="Close">
                <X size={20} />
              </button>
            </div>

            <div className="patient-modal-body">
              {[
                ["Patient ID", selectedPatient.id],
                ["Age", selectedPatient.age],
                ["Gender", selectedPatient.gender],
                ["Phone", selectedPatient.phone],
                ["Email", selectedPatient.email || "—"],
                ["Blood Group", selectedPatient.blood || "—"],
                ["Department", selectedPatient.department || "—"],
                ["Doctor", selectedPatient.doctor || selectedPatient.doctorName || "—"],
                ["Address", selectedPatient.address || "—"],
              ].map(([label, value]) => (
                <div className="patient-detail-item" key={label}>
                  <span>{label}</span>
                  <strong>{value}</strong>
                </div>
              ))}
            </div>

            <div className="patient-modal-actions">
              <button className="patient-secondary-btn" onClick={() => setSelectedPatient(null)}>
                Close
              </button>
              <button
                className="patient-primary-btn"
                onClick={() => openAppointment(selectedPatient)}
              >
                <CalendarPlus size={17} />
                Book Appointment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}