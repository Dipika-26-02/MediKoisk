import "./index.css";
import "./App.css";
import VoiceAgent from "./components/VoiceAgent";
import {
  createPatientCase,
  getPatientCases
} from "./services/api";
import { useState, useEffect } from "react";

function App() {
  const [page, setPage] = useState("welcome");

  // Patient information
  const [language, setLanguage] = useState("English");
  const [historyMode, setHistoryMode] = useState("general");
  const [patientName, setPatientName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("Female");
  const [complaint, setComplaint] = useState("");
  const [illness, setIllness] = useState("");
  const [pastHistory, setPastHistory] = useState("");
  const [surgicalHistory, setSurgicalHistory] = useState("");
  const [medications, setMedications] = useState("");
  const [allergies, setAllergies] = useState("");
  const [familyHistory, setFamilyHistory] = useState("");
  const [personalHistory, setPersonalHistory] = useState("");
  const [reviewOfSystems, setReviewOfSystems] = useState("");

  // Submission states
  const [consent, setConsent] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [patientCases, setPatientCases] = useState([]);
  const [loadingCases, setLoadingCases] = useState(false);
  const [casesError, setCasesError] = useState("");
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [doctorNotes, setDoctorNotes] = useState("");
const [reviewStatus, setReviewStatus] = useState("Pending");
  useEffect(() => {
  if (page === "dashboard") {
    loadPatientCases();
  }
}, [page]);

async function loadPatientCases() {
  try {
    setLoadingCases(true);
    setCasesError("");

    const data = await getPatientCases();
    setPatientCases(data || []);
  } catch (error) {
    setCasesError("Unable to load patient cases.");
  } finally {
    setLoadingCases(false);
  }
}

  const buttonStyle =
    "px-6 py-3 rounded-xl font-semibold transition hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed";

  const inputStyle =
    "w-full p-3 rounded-lg bg-slate-800 border border-slate-700 focus:outline-none focus:border-cyan-400";

  // Submit patient case to backend
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!patientName.trim() || !age || !complaint.trim()) {
      setMessage("Please complete all required fields.");
      setMessageType("error");
      return;
    }

    const numericAge = Number(age);

    if (
      !Number.isInteger(numericAge) ||
      numericAge < 0 ||
      numericAge > 120
    ) {
      setMessage("Please enter a valid age between 0 and 120.");
      setMessageType("error");
      return;
    }

    if (!consent) {
      setMessage("Patient consent is required.");
      setMessageType("error");
      return;
    }

    const caseData = {
      patient: {
        name: patientName.trim(),
        age: numericAge,
        gender,
        preferred_language: language,
      },
      medical_history: {
        chief_complaint: complaint.trim(),
        present_illness: illness.trim(),
        past_medical_history: pastHistory.trim(),
        past_surgical_history: surgicalHistory.trim(),
        current_medications: medications
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        allergies: allergies
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        family_history: familyHistory.trim(),
        personal_history: personalHistory.trim(),
        review_of_systems: reviewOfSystems.trim(),
      },
      consent_given: true,
    };

    try {
      setSaving(true);
      setMessage("");

      const result = await createPatientCase(caseData);

      setMessage(
        result.message || "Patient case successfully saved!"
      );
      setMessageType("success");
    } catch (error) {
      setMessage(
        error.message || "Unable to save patient case."
      );
      setMessageType("error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">

      {/* NAVBAR */}
      <nav className="flex justify-between items-center px-8 py-5 border-b border-slate-800">
        <h1 className="text-2xl font-bold text-cyan-400">
          MediKiosk
        </h1>

        <span className="text-slate-400 text-sm">
          AI-Powered Patient Case-Taking System
        </span>
      </nav>

      {/* WELCOME PAGE */}
      {page === "welcome" && (
        <main className="max-w-5xl mx-auto text-center pt-24 px-6">
          <h1 className="text-5xl font-bold mb-5">
            Welcome to{" "}
            <span className="text-cyan-400">MediKiosk</span>
          </h1>

          <p className="text-slate-400 text-lg mb-12">
            Smarter Patient History. Better Clinical Understanding.
          </p>

          <div className="grid md:grid-cols-2 gap-8">

            <div className="bg-slate-900 border border-slate-800 p-10 rounded-2xl">
              <div className="text-5xl mb-5">🏥</div>

              <h2 className="text-2xl font-bold mb-3">
                Hospital Portal
              </h2>

              <p className="text-slate-400 mb-7">
                Access patient cases, medical summaries and doctor review.
              </p>

              <button
                onClick={() => setPage("hospital")}
                className={`${buttonStyle} bg-cyan-500 text-slate-950`}
              >
                Hospital Login
              </button>
            </div>

            <div className="bg-slate-900 border border-slate-800 p-10 rounded-2xl">
              <div className="text-5xl mb-5">🧑‍⚕️</div>

              <h2 className="text-2xl font-bold mb-3">
                Patient Kiosk
              </h2>

              <p className="text-slate-400 mb-7">
                Share your medical history through voice and documents.
              </p>

              <button
                onClick={() => setPage("patient")}
                className={`${buttonStyle} bg-emerald-400 text-slate-950`}
              >
                Start Patient Session
              </button>
            </div>

          </div>
        </main>
      )}

      {/* HOSPITAL PORTAL */}
      {page === "hospital" && (
        <main className="max-w-5xl mx-auto p-8">

          <button
            onClick={() => setPage("welcome")}
            className="text-cyan-400 mb-8"
          >
            ← Back
          </button>

          <h1 className="text-4xl font-bold mb-3">
            Hospital Portal
          </h1>

          <p className="text-slate-400 mb-10">
            Hospital staff access and patient case management.
          </p>

          <div className="bg-slate-900 p-8 rounded-2xl max-w-lg">
            <h2 className="text-2xl font-semibold mb-6">
              Staff Login
            </h2>

            <input
              className={`${inputStyle} mb-4`}
              placeholder="Hospital ID / Email"
            />

            <input
              type="password"
              className={`${inputStyle} mb-5`}
              placeholder="Password"
            />

            <button
              onClick={() => setPage("dashboard")}
              className={`${buttonStyle} w-full bg-cyan-500 text-slate-950`}
            >
              Demo Dashboard
            </button>

            <p className="text-xs text-slate-500 mt-4">
              Demo navigation only. Authentication is not implemented yet.
            </p>
          </div>
        </main>
      )}

      {/* HOSPITAL DASHBOARD */}
      {/* HOSPITAL DASHBOARD */}
{page === "dashboard" && (
  <main className="max-w-6xl mx-auto p-8">

    <button
      onClick={() => setPage("welcome")}
      className="text-cyan-400 mb-8"
    >
      ← Logout
    </button>

    <h1 className="text-4xl font-bold mb-3">
      Hospital Dashboard
    </h1>

    <p className="text-slate-400 mb-8">
      Patient case management and clinical review.
    </p>

    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-8">
      <p className="text-slate-400">Total Patient Cases</p>

      <h2 className="text-4xl font-bold text-cyan-400 mt-2">
        {patientCases.length}
      </h2>
    </div>

    <div className="flex justify-between items-center mb-6">
      <h2 className="text-2xl font-bold">
        Patient Records
      </h2>

      <button
        onClick={loadPatientCases}
        className={`${buttonStyle} bg-cyan-500 text-slate-950`}
      >
        Refresh
      </button>
    </div>

    {loadingCases && (
      <p className="text-cyan-400">
        Loading patient records...
      </p>
    )}

    {casesError && (
      <p className="text-red-400">
        {casesError}
      </p>
    )}

    {!loadingCases && !casesError && patientCases.length === 0 && (
      <p className="text-slate-400">
        No patient records found.
      </p>
    )}

    <div className="space-y-4">

      {patientCases.map((patient) => (

        <div
          key={patient.id}
          className="bg-slate-900 border border-slate-800 rounded-xl p-6"
        >

          <div className="flex justify-between items-center flex-wrap gap-3">

            <div>
              <h3 className="text-xl font-bold text-cyan-400">
                {patient.patient_name}
              </h3>

              <p className="text-slate-400 mt-2">
                Age: {patient.age} | Gender: {patient.gender || "Not specified"}
              </p>

              <p className="text-slate-400">
                Language: {patient.preferred_language}
              </p>

              <p className="text-slate-500 text-sm mt-2">
                Submitted: {
                  patient.created_at
                    ? new Date(patient.created_at).toLocaleString()
                    : "Not available"
                }
              </p>
            </div>

            <button
  onClick={() => {
    setSelectedPatient(patient);
    setPage("review");
  }}
  className={`${buttonStyle} bg-cyan-500 text-slate-950`}
>
  View Case →
</button>

          </div>

          <div className="mt-5 border-t border-slate-700 pt-4">

            <p className="text-slate-400 text-sm">
              Chief Complaint
            </p>

            <p className="mt-1">
              {patient.medical_history?.chief_complaint || "Not available"}
            </p>

          </div>

        </div>

      ))}

    </div>

  </main>
)}

            {/* PATIENT KIOSK */}
      {page === "patient" && (
        <main className="max-w-3xl mx-auto p-8 text-center">

          <button
            onClick={() => setPage("welcome")}
            className="text-cyan-400 mb-10"
          >
            ← Back
          </button>

          <h1 className="text-4xl font-bold mb-4">
            Patient Kiosk
          </h1>

          <p className="text-slate-400 mb-8">
            Select your preferred medical history mode.
          </p>

          {/* HISTORY MODE */}
          <div className="grid md:grid-cols-2 gap-5 mb-10">

            <button
              onClick={() => setHistoryMode("general")}
              className={`p-6 rounded-xl border transition ${
                historyMode === "general"
                  ? "border-cyan-400 bg-cyan-950"
                  : "border-slate-700 bg-slate-900"
              }`}
            >
              <div className="text-4xl mb-3">🏥</div>
              <h2 className="text-xl font-bold mb-2">
                General Medical History
              </h2>
              <p className="text-sm text-slate-400">
                General health information and medical history.
              </p>
            </button>

            <button
              onClick={() => setHistoryMode("ayush")}
              className={`p-6 rounded-xl border transition ${
                historyMode === "ayush"
                  ? "border-emerald-400 bg-emerald-950"
                  : "border-slate-700 bg-slate-900"
              }`}
            >
              <div className="text-4xl mb-3">🌿</div>
              <h2 className="text-xl font-bold mb-2">
                AYUSH History Mode
              </h2>
              <p className="text-sm text-slate-400">
                Dashavidha Pariksha, Ahara and Vihara history.
              </p>
            </button>

          </div>

          <h2 className="text-xl font-semibold mb-5">
            Select Preferred Language
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-10">
            {[
              "English",
              "Hindi",
              "Gujarati",
              "Marathi",
              "Bengali",
              "Tamil",
              "Telugu",
              "Kannada",
              "Malayalam",
              "Punjabi",
              "Odia"
            ].map((lang) => (
              <button
                key={lang}
                onClick={() => setLanguage(lang)}
                className={`p-4 rounded-xl border transition ${
                  language === lang
                    ? "border-cyan-400 bg-cyan-950"
                    : "bg-slate-900 border-slate-700 hover:border-cyan-400"
                }`}
              >
                {lang}
              </button>
            ))}
          </div>

          <button
            onClick={() => {
              setMessage("");
              setPage("voice");
            }}
            className={`${buttonStyle} bg-emerald-400 text-slate-950 w-full`}
          >
            Start {historyMode === "ayush" ? "AYUSH" : "General"} Session →
          </button>

          <p className="text-sm text-slate-500 mt-5">
            Patient information will require review and consent.
          </p>

        </main>
      )}

      {/* VOICE ASSISTANT */}
      {page === "voice" && (
  <div className="min-h-screen bg-slate-100 p-6">
    <VoiceAgent
      selectedLanguage={language}
      historyMode={historyMode}
    />
  </div>
)}

      {/* PATIENT MEDICAL INFORMATION */}
      {page === "documents" && (
        <main className="max-w-3xl mx-auto p-8">

          <button
            onClick={() => setPage("voice")}
            className="text-cyan-400 mb-8"
          >
            ← Back
          </button>

          <h1 className="text-3xl font-bold mb-3">
            Patient Medical Information
          </h1>

          <p className="text-slate-400 mb-8">
            Provide your medical information for clinical review.
          </p>

          <form
            onSubmit={handleSubmit}
            className="bg-slate-900 p-8 rounded-2xl space-y-5"
          >

            <div>
              <label className="block mb-2 text-sm text-slate-300">
                Patient Name *
              </label>

              <input
                required
                className={inputStyle}
                placeholder="Enter patient name"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
              />
            </div>

            <div>
              <label className="block mb-2 text-sm text-slate-300">
                Age *
              </label>

              <input
                required
                type="number"
                min="0"
                max="120"
                className={inputStyle}
                placeholder="Enter age"
                value={age}
                onChange={(e) => setAge(e.target.value)}
              />
            </div>

            <div>
              <label className="block mb-2 text-sm text-slate-300">
                Gender
              </label>

              <select
                className={inputStyle}
                value={gender}
                onChange={(e) => setGender(e.target.value)}
              >
                <option>Female</option>
                <option>Male</option>
                <option>Other</option>
                <option>Prefer not to say</option>
              </select>
            </div>

            <div>
              <label className="block mb-2 text-sm text-slate-300">
                Chief Complaint *
              </label>

              <textarea
                required
                className={inputStyle}
                placeholder="Main health concern"
                value={complaint}
                onChange={(e) => setComplaint(e.target.value)}
              />
            </div>

            <div>
              <label className="block mb-2 text-sm text-slate-300">
                Present Illness
              </label>

              <textarea
                className={inputStyle}
                placeholder="Describe the current health concern"
                value={illness}
                onChange={(e) => setIllness(e.target.value)}
              />
            </div>

            <div>
              <label className="block mb-2 text-sm text-slate-300">
                Past Medical History
              </label>

              <textarea
                className={inputStyle}
                placeholder="Previous medical conditions"
                value={pastHistory}
                onChange={(e) => setPastHistory(e.target.value)}
              />
            </div>

            <div>
              <label className="block mb-2 text-sm text-slate-300">
                Past Surgical History
              </label>

              <textarea
                className={inputStyle}
                placeholder="Previous surgeries or procedures"
                value={surgicalHistory}
                onChange={(e) => setSurgicalHistory(e.target.value)}
              />
            </div>

            <div>
              <label className="block mb-2 text-sm text-slate-300">
                Current Medications
              </label>

              <textarea
                className={inputStyle}
                placeholder="Separate medicines with commas"
                value={medications}
                onChange={(e) => setMedications(e.target.value)}
              />
            </div>

            <div>
              <label className="block mb-2 text-sm text-slate-300">
                Known Allergies
              </label>

              <textarea
                className={inputStyle}
                placeholder="Separate allergies with commas"
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
              />
            </div>

            <div>
              <label className="block mb-2 text-sm text-slate-300">
                Family History
              </label>

              <textarea
                className={inputStyle}
                placeholder="Relevant family medical history"
                value={familyHistory}
                onChange={(e) => setFamilyHistory(e.target.value)}
              />
            </div>

            <div>
              <label className="block mb-2 text-sm text-slate-300">
                Personal History
              </label>

              <textarea
                className={inputStyle}
                placeholder="Relevant personal history"
                value={personalHistory}
                onChange={(e) => setPersonalHistory(e.target.value)}
              />
            </div>

            <div>
              <label className="block mb-2 text-sm text-slate-300">
                Review of Systems
              </label>

              <textarea
                className={inputStyle}
                placeholder="Other symptoms or system-related information"
                value={reviewOfSystems}
                onChange={(e) => setReviewOfSystems(e.target.value)}
              />
            </div>

            {/* PATIENT CONSENT */}
            <div className="bg-slate-800 p-4 rounded-xl">
              <label className="flex gap-3 items-start text-sm text-slate-300">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-1"
                />

                <span>
                  I consent to the collection and processing of this
                  information for my clinical case record. I understand
                  that a healthcare professional must review this information.
                </span>
              </label>
            </div>

            {/* STATUS MESSAGE */}
            {message && (
              <div
                role="status"
                className={`p-4 rounded-lg text-center ${
                  messageType === "success"
                    ? "bg-emerald-950 text-emerald-300 border border-emerald-700"
                    : "bg-red-950 text-red-300 border border-red-700"
                }`}
              >
                {message}
              </div>
            )}

            {/* SUBMIT */}
            <button
              type="submit"
              disabled={saving}
              className={`${buttonStyle} w-full bg-emerald-400 text-slate-950`}
            >
              {saving ? "Saving Patient Case..." : "Submit Patient Case"}
            </button>

            <p className="text-xs text-slate-500 text-center">
              Patient information must be reviewed by a healthcare professional.
              This system does not independently diagnose or prescribe.
            </p>

          </form>
        </main>
      )}

      {/* DOCTOR REVIEW */}
      {/* DOCTOR REVIEW */}
{page === "review" && (
  <main className="max-w-4xl mx-auto p-8">

    <button
      onClick={() => setPage("dashboard")}
      className="text-cyan-400 mb-8"
    >
      ← Back to Dashboard
    </button>

    <h1 className="text-3xl font-bold mb-6">
      Doctor Review
    </h1>

    {!selectedPatient ? (
      <p className="text-slate-400">
        Please select a patient from the dashboard.
      </p>
    ) : (
      <div className="space-y-6">

        {/* PATIENT DETAILS */}
        <div className="bg-slate-900 rounded-2xl p-6">
          <h2 className="text-xl font-bold text-cyan-400 mb-4">
            Patient Information
          </h2>

          <p>Name: {selectedPatient.patient_name}</p>
          <p>Age: {selectedPatient.age}</p>
          <p>Gender: {selectedPatient.gender || "Not specified"}</p>
          <p>Language: {selectedPatient.preferred_language}</p>
        </div>

        {/* MEDICAL HISTORY */}
        <div className="bg-slate-900 rounded-2xl p-6">

          <h2 className="text-xl font-bold text-cyan-400 mb-5">
            Medical History
          </h2>

          {Object.entries(
            selectedPatient.medical_history || {}
          ).map(([key, value]) => (

            <div
              key={key}
              className="border-b border-slate-700 py-3"
            >
              <p className="text-slate-400 text-sm capitalize">
                {key.replaceAll("_", " ")}
              </p>

              <p className="mt-1">
                {Array.isArray(value)
                  ? value.join(", ") || "Not provided"
                  : value || "Not provided"}
              </p>
            </div>

          ))}

        </div>

        {/* DOCTOR NOTES */}
        <div className="bg-slate-900 rounded-2xl p-6">

          <h2 className="text-xl font-bold text-cyan-400 mb-4">
            Doctor Notes
          </h2>

          <textarea
            value={doctorNotes}
            onChange={(e) => setDoctorNotes(e.target.value)}
            placeholder="Enter clinical review notes..."
            className={`${inputStyle} min-h-32`}
          />

          <p className="text-slate-500 text-xs mt-3">
            Notes are currently stored only in the frontend session.
          </p>

        </div>

        {/* REVIEW STATUS */}
        <div className="bg-slate-900 rounded-2xl p-6">

          <h2 className="text-xl font-bold mb-4">
            Review Status
          </h2>

          <p className="text-amber-300 mb-5">
            Status: {reviewStatus}
          </p>

          <button
            onClick={() => setReviewStatus("Verified")}
            className={`${buttonStyle} bg-emerald-400 text-slate-950`}
          >
            Mark as Verified
          </button>

        </div>

      </div>
    )}

  </main>
)}

    </div>
  );
}

export default App;