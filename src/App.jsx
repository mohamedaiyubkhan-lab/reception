import { Routes, Route, Navigate } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";

import Dashboard from "./pages/Dashboard/Dashboard";
import PatientRegister from "./pages/PatientRegister/PatientRegister";
import Appointment from "./pages/Appointment/Appointment";
import QueueManagement from "./pages/QueueManagement/QueueManagement";
import PatientRecord from "./pages/PatientRecord/PatientRecord";
import Report from "./pages/Report/Report";
import DoctorAvailability from "./pages/DoctorAvailability/DoctorAvailability";

function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/patients" element={<PatientRegister />} />
        <Route path="/appointments" element={<Appointment />} />
        <Route path="/queue" element={<QueueManagement />} />
        <Route path="/records" element={<PatientRecord />} />
        <Route path="/reports" element={<Report />} />
        <Route path="/doctors" element={<DoctorAvailability />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default App;