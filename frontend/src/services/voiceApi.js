
const API_URL = import.meta.env.VITE_API_BASE_URL;

// Patient voice → Text
export async function transcribeAudio(audioBlob, languageCode = "unknown") {
  const formData = new FormData();

  formData.append("audio", audioBlob, "patient-audio.webm");
  formData.append("language_code", languageCode);

  const response = await fetch(`${API_URL}/voice/transcribe`, {
    method: "POST",
    body: formData,
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.detail || "Audio transcription failed");
  }

  return result;
}

// AI Text → Voice
export async function generateSpeech(text, languageCode = "en-IN") {
  const response = await fetch(`${API_URL}/voice/speak`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text,
      language_code: languageCode,
    }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.detail || "Speech generation failed");
  }

  return result.audio[0];
}

// AI Patient Conversation
export async function sendChatMessage(messages) {
  const response = await fetch(`${API_URL}/voice/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ messages }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.detail || "AI conversation failed");
  }

  return result.reply;
}

// Generate Patient Summary
export async function generatePatientSummary(
  messages,
  preferredLanguage,
  historyMode = "general"
) {
  const response = await fetch(
    `${API_URL}/patient-cases/summary/preview`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messages,
        preferred_language: preferredLanguage,
        history_mode: historyMode,
      }),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      typeof result.detail === "string"
        ? result.detail
        : "Patient summary generation failed"
    );
  }

  return result.summary;
}

// Save Patient Summary
export async function savePatientSummary(summary) {
  const response = await fetch(
    `${API_URL}/patient-cases/summary`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(summary),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      typeof result.detail === "string"
        ? result.detail
        : "Patient summary could not be saved"
    );
  }

  return result;
}

// Scan Medical Document
export async function scanMedicalDocument(file, languageCode = "hi-IN") {
  const formData = new FormData();

  formData.append("file", file);
  formData.append("language", languageCode);

  const response = await fetch(
    `${API_URL}/documents/scan`,
    {
      method: "POST",
      body: formData,
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.detail || "Document scanning failed");
  }

  return result;
}