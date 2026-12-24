import { useState, useRef, useEffect } from "react";

import {
  transcribeAudio,
  generateSpeech,
  sendChatMessage,
  generatePatientSummary,
  savePatientSummary,
  scanMedicalDocument,
} from "../services/voiceApi";


const languages = [
  { name: "Hindi", code: "hi-IN" },
  { name: "English", code: "en-IN" },
  { name: "Gujarati", code: "gu-IN" },
  { name: "Marathi", code: "mr-IN" },
  { name: "Bengali", code: "bn-IN" },
  { name: "Tamil", code: "ta-IN" },
  { name: "Telugu", code: "te-IN" },
  { name: "Kannada", code: "kn-IN" },
  { name: "Malayalam", code: "ml-IN" },
  { name: "Punjabi", code: "pa-IN" },
  { name: "Odia", code: "od-IN" },
];


export default function VoiceAgent({
  selectedLanguage = "Hindi",
  historyMode = "general"
}) {
  const [language, setLanguage] = useState(
    languages.find((item) => item.name === selectedLanguage)?.code || "hi-IN"
  );

  const [recording, setRecording] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [transcript, setTranscript] = useState("");
  const [conversation, setConversation] = useState([]);
  const [started, setStarted] = useState(false);

  // Patient summary states
  const [summary, setSummary] = useState(null);
  const [patientConfirmed, setPatientConfirmed] = useState(false);
  const [consentGiven, setConsentGiven] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Document scanning states
  const [scanning, setScanning] = useState(false);
  const [documentText, setDocumentText] = useState("");
  const [documentName, setDocumentName] = useState("");

  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const conversationRef = useRef([]);
  const audioRef = useRef(null);


  useEffect(() => {
    const selected = languages.find(
      (item) => item.name === selectedLanguage
    );

    if (selected) setLanguage(selected.code);
  }, [selectedLanguage]);


  // DOCUMENT UPLOAD AND SCANNING
  async function handleDocumentUpload(event) {

    const file = event.target.files?.[0];

    if (!file) return;

    try {
      setScanning(true);
      setError("");
      setDocumentText("");

      const result = await scanMedicalDocument(file, language);

      setDocumentText(result.extracted_text || "");
      setDocumentName(result.filename || file.name);

    } catch (error) {
      setError(error.message);
    } finally {
      setScanning(false);
      event.target.value = "";
    }
  }


  // TEXT TO SPEECH
  async function speak(text) {

    const audioBase64 = await generateSpeech(text, language);

    const audio = new Audio(`data:audio/wav;base64,${audioBase64}`);

    audioRef.current = audio;

    await audio.play();
  }


  // START CONVERSATION
  async function startConversation() {

    try {
      setError("");
      setLoading(true);

      const languageName =
        languages.find((item) => item.code === language)?.name || "Hindi";

      const modeInstructions =
  historyMode === "ayush"
    ? `You are conducting an AYUSH history-taking conversation.

Collect information for:
1. Prakriti
2. Vikriti
3. Sara
4. Samhanana
5. Pramana
6. Satmya
7. Sattva
8. Ahara Shakti
9. Vyayama Shakti
10. Vaya
11. Ahara (dietary habits)
12. Vihara (daily lifestyle)

Ask only ONE simple question at a time.
Use the patient's selected language.
Explain difficult Ayurvedic terms in simple language.

IMPORTANT:
- Do not clinically determine Prakriti, Vikriti or other assessment parameters.
- Ask whether the patient has already been assessed by an Ayurvedic practitioner.
- If a value is unknown, record it as unknown.
- Do not diagnose or recommend treatment.
- Collect the patient's reported information only.
- Keep the conversation friendly and easy to understand.`
    : `You are conducting a general medical history-taking conversation.

Collect chief complaint, present illness, past medical history,
surgical history, medications, allergies, family history,
personal history and other relevant symptoms.

Ask one simple question at a time.
Do not diagnose or recommend treatment.`;

const initialMessages = [
  {
    role: "user",
    content: `Start a ${historyMode === "ayush" ? "AYUSH" : "general medical"} patient intake conversation in ${languageName} (${language}).

${modeInstructions}

Greet the patient politely and ask only the first question.`
  }
];

      const reply = await sendChatMessage(initialMessages);

      const updated = [
        ...initialMessages,
        { role: "assistant", content: reply },
      ];

      conversationRef.current = updated;

      setConversation(updated);

      setStarted(true);

      await speak(reply);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }


  // PROCESS PATIENT ANSWER
  async function processPatientAnswer(text) {

    if (!text.trim()) return;

    try {
      setLoading(true);
      setError("");

      const updatedMessages = [
        ...conversationRef.current,
        { role: "user", content: text },
      ];

      conversationRef.current = updatedMessages;

      setConversation(updatedMessages);

      const reply = await sendChatMessage(updatedMessages);

      const finalMessages = [
        ...updatedMessages,
        { role: "assistant", content: reply },
      ];

      conversationRef.current = finalMessages;

      setConversation(finalMessages);

      await speak(reply);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }


  // START RECORDING
  async function startRecording() {

    try {
      setError("");

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      const recorder = new MediaRecorder(stream);

      recorderRef.current = recorder;

      chunksRef.current = [];

      recorder.ondataavailable = (event) => {

        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }

      };

      recorder.onstop = async () => {

        const audioBlob = new Blob(chunksRef.current, {
          type: recorder.mimeType,
        });

        stream.getTracks().forEach((track) => track.stop());

        try {
          setLoading(true);

          const result = await transcribeAudio(audioBlob, language);

          const recognizedText = result.transcript || "";

          setTranscript(recognizedText);

          if (recognizedText.trim()) {
            await processPatientAnswer(recognizedText);
          }

        } catch (err) {
          setError(err.message);
        } finally {
          setLoading(false);
        }
      };

      recorder.start();

      setRecording(true);

    } catch {
      setError("Microphone permission is required.");
    }
  }


  // STOP RECORDING
  function stopRecording() {

    if (recorderRef.current?.state === "recording") {

      recorderRef.current.stop();

      setRecording(false);
    }
  }


  // GENERATE PATIENT SUMMARY
  async function generateSummary() {

    try {
      setLoading(true);
      setError("");
      setSummary(null);

      const languageName =
        languages.find((item) => item.code === language)?.name || "Hindi";

      // Include uploaded document text as unverified source material
      const messagesForSummary = [
        ...conversationRef.current.slice(1),

        ...(documentText
          ? [
              {
                role: "user",
                content: `The following text was extracted from an uploaded medical document named ${documentName}. Treat it as unverified source material. Extract only clearly stated facts. Do not guess missing information. The patient must review and confirm all extracted information:\n\n${documentText}`,
              },
            ]
          : []),
      ];

      const result = await generatePatientSummary(
        messagesForSummary,
        languageName,
        historyMode
      );

      setSummary(result);

      setPatientConfirmed(false);
      setConsentGiven(false);
      setSaved(false);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }


  // SAVE CONFIRMED PATIENT SUMMARY
  async function handleSaveSummary() {

    if (!patientConfirmed || !consentGiven) {
      setError("Patient confirmation and consent are required.");
      return;
    }

    if (!summary.patient.name?.trim()) {
      setError("Please enter the patient's name.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const result = await savePatientSummary({
        ...summary,
        patient_confirmed: true,
        consent_given: true,
      });

      setSaved(true);

      alert(result.message);

    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }


  // UPDATE PATIENT INFORMATION
  function updatePatientField(field, value) {

    setSummary((previous) => ({
      ...previous,
      patient: {
        ...previous.patient,
        [field]: value,
      },
    }));
  }


  // UPDATE MEDICAL INFORMATION
  function updateMedicalField(field, value) {

    setSummary((previous) => ({
      ...previous,
      medical_history: {
        ...previous.medical_history,
        [field]: value,
      },
    }));
  }
  function updateAyushField(field, value) {
  setSummary((previous) => ({
    ...previous,
    ayush_history: {
      ...previous.ayush_history,
      [field]: value,
    },
  }));
}


  return (

    <div className="max-w-3xl mx-auto p-6 bg-white rounded-2xl shadow-lg">

      <h2 className="text-2xl font-bold mb-2">
        MediKiosk AI Patient Assistant
      </h2>

      <p className="text-gray-500 mb-6">
        Your multilingual voice-based patient assistant.
      </p>


      {/* LANGUAGE SELECTOR */}

      <label className="block font-semibold mb-2">
        Select Language
      </label>

      <select
        value={language}
        onChange={(e) => setLanguage(e.target.value)}
        disabled={recording || loading || started}
        className="w-full border rounded-xl p-3 mb-6"
      >

        {languages.map((item) => (

          <option key={item.code} value={item.code}>
            {item.name}
          </option>

        ))}

      </select>


      {/* START CONVERSATION */}

      {!started && (

        <button
          onClick={startConversation}
          disabled={loading}
          className="w-full bg-cyan-600 text-white p-4 rounded-xl font-semibold disabled:opacity-50"
        >
          Start AI Patient Conversation
        </button>

      )}


      {/* CONVERSATION */}

      {started && (

        <>

          <div className="bg-gray-50 rounded-xl p-4 mb-6 max-h-96 overflow-y-auto">

            <h3 className="font-bold mb-4">
              Patient Conversation
            </h3>

            {conversation
              .filter((message) => message.role !== "system")
              .map((message, index) => (

                <div
                  key={index}
                  className={`mb-3 p-3 rounded-xl ${
                    message.role === "assistant"
                      ? "bg-cyan-100 mr-8"
                      : "bg-slate-200 ml-8"
                  }`}
                >

                  <p className="text-xs font-bold mb-1">

                    {message.role === "assistant"
                      ? "AI Assistant"
                      : "Patient"}

                  </p>

                  <p>{message.content}</p>

                </div>

              ))}

          </div>


          {/* RECORDING BUTTONS */}

          <div className="flex gap-3 mb-5">

            <button
              onClick={startRecording}
              disabled={recording || loading || summary !== null}
              className="flex-1 bg-cyan-600 text-white p-3 rounded-xl disabled:opacity-50"
            >
              🎙️ Start Recording
            </button>

            <button
              onClick={stopRecording}
              disabled={!recording}
              className="flex-1 bg-red-500 text-white p-3 rounded-xl disabled:opacity-50"
            >
              Stop Recording
            </button>

          </div>


          {/* DOCUMENT SCANNER */}

          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">

            <h3 className="text-lg font-bold text-slate-900">
              📄 Scan Previous Medical Document
            </h3>

            <p className="mt-1 text-sm text-slate-600">
              Upload a prescription or medical report.
            </p>

            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.tiff"
              onChange={handleDocumentUpload}
              disabled={scanning || loading || summary !== null}
              className="mt-4 block w-full text-sm text-slate-700"
            />

            {scanning && (

              <p className="mt-3 text-blue-600">
                Scanning document... Please wait.
              </p>

            )}

            {documentText && (

              <div className="mt-4 rounded-xl bg-slate-50 p-4">

                <h4 className="font-semibold text-slate-900">
                  {documentName}
                </h4>

                <pre className="mt-3 whitespace-pre-wrap text-sm text-slate-800 font-sans">
                  {documentText}
                </pre>

              </div>

            )}

          </div>


          {recording && (

            <p className="text-red-500 mb-4 mt-4">
              ● Recording in progress...
            </p>

          )}


          {transcript && (

            <div className="bg-gray-50 rounded-xl p-4 mb-4 mt-4">

              <h3 className="font-semibold mb-2">
                Last Recognized Answer
              </h3>

              <p>{transcript}</p>

            </div>

          )}


          {/* GENERATE SUMMARY */}

          {!summary && (

            <button
              onClick={generateSummary}
              disabled={loading || recording || scanning || conversation.length < 3}
              className="w-full bg-indigo-600 text-white p-4 rounded-xl font-semibold mt-4 disabled:opacity-50"
            >
              📋 Generate Patient Summary
            </button>

          )}

        </>

      )}


      {/* PATIENT SUMMARY REVIEW */}

      {summary && (

        <div className="mt-8 border border-slate-200 rounded-2xl p-6 bg-white text-slate-900 shadow-sm">

          <h2 className="text-2xl font-bold mb-2 text-slate-900">
            Patient Summary Review
          </h2>

          <p className="text-slate-600 mb-6">
            Please review and correct the information before saving.
          </p>


          {/* PATIENT DETAILS */}

          <h3 className="font-bold text-lg mb-3 text-slate-900">
            Patient Details
          </h3>

          <div className="space-y-3">

            <input
              value={summary.patient.name || ""}
              onChange={(e) =>
                updatePatientField("name", e.target.value)
              }
              placeholder="Patient Name"
              className="w-full border border-slate-300 p-3 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />

            <input
              type="number"
              min="0"
              max="120"
              value={summary.patient.age ?? ""}
              onChange={(e) =>
                updatePatientField(
                  "age",
                  e.target.value === "" ? null : Number(e.target.value)
                )
              }
              placeholder="Age"
              className="w-full border border-slate-300 p-3 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />

            <input
              value={summary.patient.gender || ""}
              onChange={(e) =>
                updatePatientField("gender", e.target.value)
              }
              placeholder="Gender"
              className="w-full border border-slate-300 p-3 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />

          </div>


          {/* MEDICAL HISTORY */}

          <h3 className="font-bold text-lg mt-6 mb-3 text-slate-900">
            Medical History
          </h3>

          <div className="space-y-3">

            <textarea
              value={summary.medical_history.chief_complaint || ""}
              onChange={(e) =>
                updateMedicalField("chief_complaint", e.target.value)
              }
              placeholder="Chief Complaint"
              className="w-full border border-slate-300 p-3 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />

            <textarea
              value={summary.medical_history.present_illness || ""}
              onChange={(e) =>
                updateMedicalField("present_illness", e.target.value)
              }
              placeholder="Present Illness"
              className="w-full border border-slate-300 p-3 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />

            <textarea
              value={summary.medical_history.past_medical_history || ""}
              onChange={(e) =>
                updateMedicalField("past_medical_history", e.target.value)
              }
              placeholder="Past Medical History"
              className="w-full border border-slate-300 p-3 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />

            <textarea
              value={(summary.medical_history.current_medications || []).join(", ")}
              onChange={(e) =>
                updateMedicalField(
                  "current_medications",
                  e.target.value
                    .split(",")
                    .map((item) => item.trim())
                    .filter(Boolean)
                )
              }
              placeholder="Current Medications (comma separated)"
              className="w-full border border-slate-300 p-3 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />

            <textarea
              value={(summary.medical_history.allergies || []).join(", ")}
              onChange={(e) =>
                updateMedicalField(
                  "allergies",
                  e.target.value
                    .split(",")
                    .map((item) => item.trim())
                    .filter(Boolean)
                )
              }
              placeholder="Allergies (comma separated)"
              className="w-full border border-slate-300 p-3 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />

          </div>
          {/* AYUSH HISTORY REVIEW */}

{historyMode === "ayush" && (

  <div className="mt-8 border border-cyan-200 rounded-2xl p-6 bg-cyan-50">

    <h3 className="text-xl font-bold mb-2 text-slate-900">
      AYUSH History Assessment
    </h3>

    <p className="text-sm text-slate-600 mb-5">
      Review the available information. Unknown or unassessed
      values can be left blank. Final clinical assessment
      must be completed by an Ayurvedic practitioner.
    </p>

    <h4 className="font-bold text-lg mb-3 text-slate-800">
      Dashavidha Pariksha
    </h4>

    <div className="space-y-3">

      {[
        ["prakriti", "Prakriti"],
        ["vikriti", "Vikriti"],
        ["sara", "Sara"],
        ["samhanana", "Samhanana"],
        ["pramana", "Pramana"],
        ["satmya", "Satmya"],
        ["sattva", "Sattva"],
        ["ahara_shakti", "Ahara Shakti"],
        ["vyayama_shakti", "Vyayama Shakti"],
        ["vaya", "Vaya"]
      ].map(([field, label]) => (

        <div key={field}>

          <label className="block font-medium text-slate-700 mb-1">
            {label}
          </label>

          <textarea
            value={summary.ayush_history?.[field] || ""}
            onChange={(e) =>
              updateAyushField(field, e.target.value)
            }
            placeholder={`Enter ${label} (if known)`}
            rows="2"
            className="w-full border border-slate-300 p-3 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />

        </div>

      ))}

    </div>

    <h4 className="font-bold text-lg mt-6 mb-3 text-slate-800">
      Ahara and Vihara Assessment
    </h4>

    <div className="space-y-3">

      <textarea
        value={summary.ayush_history?.ahara || ""}
        onChange={(e) =>
          updateAyushField("ahara", e.target.value)
        }
        placeholder="Ahara - Dietary habits and food preferences"
        rows="3"
        className="w-full border border-slate-300 p-3 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
      />

      <textarea
        value={summary.ayush_history?.vihara || ""}
        onChange={(e) =>
          updateAyushField("vihara", e.target.value)
        }
        placeholder="Vihara - Daily lifestyle, activities and routine"
        rows="3"
        className="w-full border border-slate-300 p-3 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
      />

    </div>

    <h4 className="font-bold text-lg mt-6 mb-3 text-slate-800">
      Additional Ayurvedic Information
    </h4>

    <div className="space-y-3">

      {[
        ["agni", "Agni"],
        ["koshtha", "Koshtha"],
        ["nidana", "Nidana"],
        ["samprapti", "Samprapti"]
      ].map(([field, label]) => (

        <div key={field}>

          <label className="block font-medium text-slate-700 mb-1">
            {label}
          </label>

          <textarea
            value={summary.ayush_history?.[field] || ""}
            onChange={(e) =>
              updateAyushField(field, e.target.value)
            }
            placeholder={`${label} (if assessed or known)`}
            rows="2"
            className="w-full border border-slate-300 p-3 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />

        </div>

      ))}

    </div>

  </div>

)}


          {/* CONFIRMATION AND CONSENT */}

          <div className="mt-6 space-y-4">

            <label className="flex gap-3 items-start cursor-pointer">

              <input
                type="checkbox"
                checked={patientConfirmed}
                onChange={(e) =>
                  setPatientConfirmed(e.target.checked)
                }
                className="mt-1 h-4 w-4 accent-cyan-600"
              />

              <span className="text-slate-800 font-medium">
                I have reviewed the information and confirm that it is correct.
              </span>

            </label>


            <label className="flex gap-3 items-start cursor-pointer">

              <input
                type="checkbox"
                checked={consentGiven}
                onChange={(e) =>
                  setConsentGiven(e.target.checked)
                }
                className="mt-1 h-4 w-4 accent-cyan-600"
              />

              <span className="text-slate-800 font-medium">
                I consent to saving and sharing this information with the
                hospital for my care.
              </span>

            </label>

          </div>


          {/* SAVE BUTTON */}

          <button
            onClick={handleSaveSummary}
            disabled={
              !patientConfirmed ||
              !consentGiven ||
              saving ||
              saved
            }
            className="w-full bg-green-600 text-white p-4 rounded-xl font-bold mt-6 disabled:opacity-50"
          >

            {saving
              ? "Saving..."
              : saved
              ? "✓ Patient Case Saved"
              : "Confirm & Save Patient Case"}

          </button>


          {saved && (

            <p className="text-green-700 mt-4 font-semibold">
              Patient case successfully saved!
            </p>

          )}

        </div>

      )}


      {/* LOADING */}

      {loading && (

        <p className="text-cyan-600 mt-4">
          AI is processing...
        </p>

      )}


      {/* ERROR */}

      {error && (

        <p className="text-red-600 mt-4">
          {error}
        </p>

      )}

    </div>

  );
}