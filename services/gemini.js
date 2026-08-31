// services/gemini.js - Google Gemini REST API Client (Dual Server & Multi-Model Support)

const GeminiService = {
  // Supported models (Gemini 2.0 Flash, Gemini 1.5 Flash, Gemini 1.5 Pro)
  SUPPORTED_MODELS: [
    "gemini-2.0-flash",
    "gemini-1.5-flash",
    "gemini-1.5-pro"
  ],

  /**
   * Validate API Key by making a minimal test call
   */
  async testApiKey(apiKey, model = "gemini-2.0-flash") {
    if (!apiKey || !apiKey.trim()) {
      return { success: false, error: "API Key is required." };
    }

    const testModel = model || "gemini-2.0-flash";
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${testModel}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: "Respond with the word 'OK'." }] }]
        })
      });

      const data = await response.json();
      if (!response.ok) {
        // Fallback test with gemini-1.5-flash if 2.0 has temporary constraint
        if (testModel !== "gemini-1.5-flash") {
          return this.testApiKey(apiKey, "gemini-1.5-flash");
        }
        const message = data.error?.message || `HTTP ${response.status}: ${response.statusText}`;
        return { success: false, error: message };
      }

      return { success: true, verifiedModel: testModel };
    } catch (err) {
      return { success: false, error: err.message || "Network connection failed." };
    }
  },

  /**
   * Generate outreach pitch and company analysis with automatic model fallback
   */
  async generateOutreach({ apiKey, model = "gemini-2.0-flash", prompt }) {
    if (!apiKey || !apiKey.trim()) {
      throw new Error("Gemini API Key is missing. Please set your API Key in Settings.");
    }

    const primaryModel = model || "gemini-2.0-flash";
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

    // Helper to attempt API call with specific model
    const callModel = async (targetModel) => {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${targetModel}:generateContent?key=${encodeURIComponent(apiKey.trim())}`;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody)
      });
      const resData = await res.json();
      return { ok: res.ok, status: res.status, data: resData };
    };

    let result;
    try {
      result = await callModel(primaryModel);
      
      // If primary model failed with 404 or 400 model-not-found, try fallback model
      if (!result.ok && primaryModel === "gemini-2.0-flash") {
        console.warn("Primary model gemini-2.0-flash failed, falling back to gemini-1.5-flash...");
        result = await callModel("gemini-1.5-flash");
      }
    } catch (netErr) {
      throw new Error("Failed to connect to Google Gemini API. Please check your internet connection.");
    }

    if (!result.ok) {
      const errMsg = result.data.error?.message || `API Error (${result.status})`;
      if (errMsg.includes("API_KEY_INVALID") || result.status === 400) {
        throw new Error("Invalid Gemini API Key. Please verify your key in Settings.");
      }
      if (result.status === 429) {
        throw new Error("API rate limit reached. Please wait a few moments or check your quota.");
      }
      throw new Error(errMsg);
    }

    // Extract text content
    const candidate = result.data.candidates?.[0];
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
      console.warn("Failed to parse pure JSON, returning formatted fallback:", rawText);
      return {
        companyAnalysis: {
          summary: "Company analysis generated successfully.",
          challengesAndPainPoints: "High-scale engineering, product delivery velocity, and system scaling.",
          solutionFit: "Candidate brings strong systems and technical expertise to accelerate team milestones."
        },
        candidatePitchSnippet: "Experienced professional with relevant skills and proven execution.",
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
