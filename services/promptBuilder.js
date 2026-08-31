// services/promptBuilder.js - Specialized AI Prompt Templates & Builders

const PromptBuilder = {
  /**
   * Determine persona category based on target headline and role
   */
  categorizePersona(headline = "", targetRole = "") {
    const combined = (headline + " " + targetRole).toLowerCase();
    if (
      combined.includes("recruit") || // catches recruiter, recruiting
      combined.includes("talent") ||
      combined.includes("hr") ||
      combined.includes("human resource") ||
      combined.includes("hiring") ||
      combined.includes("people partner") ||
      combined.includes("sourcer") ||
      combined.includes("cpo") ||
      combined.includes("people officer")
    ) {
      return "RECRUITER";
    }
    if (
      combined.includes("ceo") ||
      combined.includes("founder") ||
      combined.includes("president") ||
      combined.includes("managing director") ||
      combined.includes("owner") ||
      combined.includes("co-founder")
    ) {
      return "EXECUTIVE_CEO";
    }
    if (
      combined.includes("cto") ||
      combined.includes("vp") ||
      combined.includes("head of engineering") ||
      combined.includes("tech lead") ||
      combined.includes("architect") ||
      combined.includes("director of engineering") ||
      combined.includes("vp of technology")
    ) {
      return "TECH_LEADER";
    }
    return "GENERAL_DIRECTOR";
  },

  /**
   * Build the master prompt for Gemini to analyze company + generate 3 outreach formats
   */
  buildOutreachPrompt({ targetData, userProfile, customInstructions = "", tone = "executive" }) {
    const persona = this.categorizePersona(targetData.headline, targetData.role);

    return `
You are an elite Executive Outbound Career Strategist and Professional Pitch Architect.
Your task is to:
1. Deeply analyze the target company and the target executive's role.
2. Uncover likely business/technical challenges, scaling bottlenecks, or key solutions they are building.
3. Bridge the target's needs with the Candidate's exact profile, technical skills, and current work experience.
4. Craft 3 high-converting outreach message drafts (LinkedIn Note, LinkedIn InMail, Cold Job Application Email).

=== TARGET DETAILS ===
Name: ${targetData.name || "Hiring Leader"}
Headline/Role: ${targetData.headline || targetData.role || "Leader"}
Company: ${targetData.currentCompany || targetData.companyName || "Your Company"}
Location: ${targetData.location || "Remote/Global"}
Target About/Bio: ${targetData.about || "N/A"}
Target Experience Highlights: ${JSON.stringify(targetData.experiences || [])}
Target Persona Type: ${persona}

=== CANDIDATE PROFILE (ME) ===
Full Name: ${userProfile.fullName || "Candidate"}
Current Organization: ${userProfile.currentCompany || "Leading Tech Firm"}
Current Role/Title: ${userProfile.currentRole || "Software Engineer / Professional"}
Years of Experience: ${userProfile.yearsExperience || "Experienced"}
Core Responsibilities: ${userProfile.coreResponsibilities || "Leading feature development, scalable systems, and technical execution"}
Key Technologies & Tools: ${userProfile.techStack || "Full Stack & Modern Engineering"}
Major Achievements: ${userProfile.keyAchievements || "Delivering high-impact business solutions"}
Target Desired Role: ${userProfile.targetRole || "Engineering / Strategic Role"}
Portfolio/Links: ${userProfile.portfolioUrl || ""} ${userProfile.linkedinUrl || ""}

=== STRATEGIC INSTRUCTIONS ===
1. TONE: ${tone.toUpperCase()} (Professional, respectful, solution-oriented, authoritative yet humble).
2. PERSONA-SPECIFIC FOCUS:
   ${persona === "RECRUITER" 
     ? "- Focus on role alignment, core tech stack match, current organization pedigree, fast onboarding, and open job requirements." 
     : persona === "EXECUTIVE_CEO"
     ? "- Focus on business outcomes, speed to market, solving scaling/product bottlenecks, and high ROI of hiring top talent."
     : "- Focus on engineering excellence, architecture, domain-specific problem solving, and reducing tech debt/accelerating delivery."}
3. STRICT CONSTRAINT FOR LINKEDIN NOTE:
   - Must be UNDER 280 CHARACTERS (LinkedIn hard limit is 300 characters including spaces).
   - Polite greeting, company context/solution hook, brief skill mention, and polite connection request.
4. CUSTOM USER INSTRUCTION: ${customInstructions || "None provided."}

=== OUTPUT FORMAT ===
Please provide the response in valid, strict JSON format with exactly the following structure (no markdown formatting around the JSON if possible, or clean parseable JSON):

{
  "companyAnalysis": {
    "summary": "Brief 2-3 sentence overview of what the company does and its market focus.",
    "challengesAndPainPoints": "2-3 likely technical or operational bottlenecks they face (e.g. scaling, modernization, AI adoption, velocity).",
    "solutionFit": "How the candidate's specific background and tech stack directly solves these challenges."
  },
  "candidatePitchSnippet": "A short, crisp 2-sentence summary of the candidate's current organization, role, and core technical strengths.",
  "messages": {
    "linkedinConnectionNote": "The complete LinkedIn connection note text (STRICTLY UNDER 280 CHARACTERS).",
    "linkedinDirectMessage": "A concise InMail / Direct Message (80-120 words), greeting them politely, highlighting their company challenge, candidate's background/tech stack, and asking for a short chat.",
    "coldApplicationEmail": {
      "subject": "Catchy, professional cold email subject line",
      "body": "A polished cold email with greeting, company observation, candidate's current role & achievements, how candidate adds immediate value, and a polite call-to-action."
    }
  }
}
`;
  }
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = { PromptBuilder };
}
