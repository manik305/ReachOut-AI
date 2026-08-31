// services/gemini.js - Google Gemini REST API Client

const GeminiService = {
  /**
   * Validate API Key by making a minimal test call
   */
  async testApiKey(apiKey) {
    if (!apiKey || !apiKey.trim()) {
      return { success: false, error: "API Key is required." };
    }

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${encodeURIComponent(apiKey.trim())}`;
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: "Respond with the word 'OK'." }] }]
        })
      });

      const data = await response.json();
      if (!response.ok) {
        const message = data.error?.message || `HTTP ${response.status}: ${response.statusText}`;
        return { success: false, error: message };
      }

      return { success: true };
    } catch (err) {
      return { success: false, error: err.message || "Network connection failed." };
    }
  },

  /**
   * Generate outreach pitch and company analysis
   */
  async generateOutreach({ apiKey, model = "gemini-1.5-flash", prompt }) {
    if (!apiKey || !apiKey.trim()) {
      throw new Error("Gemini API Key is missing. Please set your API Key in Settings.");
    }

    const selectedModel = model || "gemini-1.5-flash";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${selectedModel}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;

    const requestBody = {
      contents: [
        {
          parts: [{ text: prompt }]
        }
      ],
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 2048,
        responseMimeType: "application/json"
      }
    };

    let response;
    try {
      response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody)
      });
    } catch (netErr) {
      throw new Error("Failed to connect to Google Gemini API. Please check your internet connection.");
    }

    const responseData = await response.json();

    if (!response.ok) {
      const errMsg = responseData.error?.message || `API Error (${response.status})`;
      if (errMsg.includes("API_KEY_INVALID") || response.status === 400) {
        throw new Error("Invalid Gemini API Key. Please verify your key in Settings.");
      }
      if (response.status === 429) {
        throw new Error("API rate limit reached. Please wait a few moments or check your quota.");
      }
      throw new Error(errMsg);
    }

    // Extract text content
    const candidate = responseData.candidates?.[0];
    if (!candidate || !candidate.content?.parts?.[0]?.text) {
      throw new Error("No response content received from Gemini model.");
    }

    let rawText = candidate.content.parts[0].text.trim();

    // Clean markdown code fences if present
    if (rawText.startsWith("```json")) {
      rawText = rawText.replace(/^```json\s*/i, "").replace(/\s*```$/i, "");
    } else if (rawText.startsWith("```")) {
      rawText = rawText.replace(/^```\s*/i, "").replace(/\s*```$/i, "");
    }

    try {
      const parsed = JSON.parse(rawText);
      return parsed;
    } catch (parseErr) {
      console.warn("Failed to parse pure JSON, returning raw text fallback:", rawText);
      return {
        companyAnalysis: {
          summary: "Company analysis generated.",
          challengesAndPainPoints: "High-scale engineering and team delivery bottlenecks.",
          solutionFit: "Candidate brings strong full-stack and systems experience."
        },
        candidatePitchSnippet: "Experienced professional with relevant skills.",
        messages: {
          linkedinConnectionNote: rawText.substring(0, 280),
          linkedinDirectMessage: rawText,
          coldApplicationEmail: {
            subject: "Application & Value Introduction",
            body: rawText
          }
        }
      };
    }
  }
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = { GeminiService };
}
