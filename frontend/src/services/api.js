const API_URL = import.meta.env.VITE_API_BASE_URL;

export async function createPatientCase(caseData) {
  try {
    const response = await fetch(`${API_URL}/patient-cases`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(caseData),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.detail || result.error || "Failed to save patient case");
    }

    return result;
  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
}

export async function getPatientCases() {
  try {
    const response = await fetch(`${API_URL}/patient-cases`);

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.detail || "Failed to fetch patient cases");
    }

    return result.data;
  } catch (error) {
    console.error("Fetch Patient Cases Error:", error);
    throw error;
  }
}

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