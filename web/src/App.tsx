import { useState } from "react";

type Patient = {
  patient_id: string;
  age: string;
  sex: string;
  bmi: number;
  children: string;
  smoker: string;
  region: string;
  charges: number;
};



function PatientForm() {
  const [item, setItem] = useState<Patient | null>(null)
  const [patientId, setPatientId] = useState("")

  return (
    <>
      <form onSubmit={async (e) => {
        e.preventDefault();
        try {
          const res = await fetch(
            `http://localhost:8080/api/patient/${encodeURIComponent(patientId)}`
          );
          if (!res.ok) {
            setItem(null);
            return;
          }
          const json: Patient = await res.json();
          setItem(json);
        } catch (err) {
          console.log("Failed to fetch", err)
        }
      }}>
        <label>Enter Patient Data: 
            <input type="text" onChange={e => setPatientId(e.target.value)}></input>
            <button type="submit">Submit</button>
        </label>
      </form>
      {item && 
      <>
        <p>Patient ID: {item.patient_id}</p>
        <p>Age: {item.age}</p>
        <p>Sex: {item.sex}</p>
        <p>BMI: {item.bmi}</p>
        <p>Children: {item.children}</p>
        <p>Smoker: {item.smoker}</p>
        <p>Region: {item.region}</p>
        <p>Charges: {item.charges}</p>
      </>
      }
    </> 
  )
}

export default function App() {
  return (
    <>
      <PatientForm />
    </>
  )
}