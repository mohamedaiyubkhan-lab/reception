import { createContext, useContext, useEffect, useState } from "react";

const PatientContext = createContext();

export const usePatients = () => useContext(PatientContext);

export function PatientProvider({ children }) {
  const [patients, setPatients] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("hms_patients")) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("hms_patients", JSON.stringify(patients));
  }, [patients]);

  const addPatient = data => {
  const newPatient = {
    ...data,
    id: `PAT-${Date.now().toString().slice(-6)}`,
    registeredAt: data.registeredAt || new Date().toISOString()
  };

  setPatients(previous => [...previous, newPatient]);

  return newPatient;
};

  return (
    <PatientContext.Provider value={{ patients, addPatient }}>
      {children}
    </PatientContext.Provider>
  );
}