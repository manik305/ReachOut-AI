// sidepanel.js - Main Controller for ReachOut AI SidePanel

document.addEventListener("DOMContentLoaded", async () => {
  // State variables
  let currentTargetData = {
    name: "",
    headline: "",
    currentCompany: "",
    location: "",
    about: "",
    experiences: [],
    url: ""
  };
  let currentPersona = "executive"; // 'executive' | 'recruiter'
  let currentUserProfile = {};
  let currentSettings = {};

  // DOM Elements
  const tabButtons = document.querySelectorAll(".tab-btn");
  const tabPanes = document.querySelectorAll(".tab-pane");
  const openOptionsBtn = document.getElementById("open-options-btn");
  const quickModelSelect = document.getElementById("quick-model-select");
  const extractBtn = document.getElementById("extract-active-tab-btn");
  const toggleManualBtn = document.getElementById("toggle-manual-input");
  const manualForm = document.getElementById("manual-input-form");
  const generatePitchBtn = document.getElementById("generate-pitch-btn");
  const personaCards = document.querySelectorAll(".persona-card");
  const customPitchInstruction = document.getElementById("custom-pitch-instruction");

  // Target preview elements
  const previewName = document.getElementById("preview-name");
  const previewHeadline = document.getElementById("preview-headline");
  const previewCompany = document.getElementById("preview-company");
  const previewLocation = document.getElementById("preview-location");

  // Manual inputs
  const inputName = document.getElementById("target-name");
  const inputCompany = document.getElementById("target-company");
  const inputHeadline = document.getElementById("target-headline");
  const inputAbout = document.getElementById("target-about");

  // Output containers
  const loadingContainer = document.getElementById("loading-container");
  const loadingText = document.getElementById("loading-text");
  const resultsContainer = document.getElementById("results-container");
  const noteOutputText = document.getElementById("note-output-text");
  const inmailOutputText = document.getElementById("inmail-output-text");
  const emailSubjectText = document.getElementById("email-subject-text");
  const emailBodyOutputText = document.getElementById("email-body-output-text");
  const noteCharCounter = document.getElementById("note-char-counter");
  const copyFullEmailBtn = document.getElementById("copy-full-email-btn");

  // Intel elements
  const intelOverview = document.getElementById("intel-overview");
  const intelChallenges = document.getElementById("intel-challenges");
  const intelSolution = document.getElementById("intel-solution");

  // Profile form elements
  const profileForm = document.getElementById("profile-form");
  const profFullName = document.getElementById("prof-fullName");
  const profYearsExp = document.getElementById("prof-yearsExp");
  const profCurrentRole = document.getElementById("prof-currentRole");
  const profCurrentCompany = document.getElementById("prof-currentCompany");
  const profCoreResponsibilities = document.getElementById("prof-coreResponsibilities");
  const profTechStack = document.getElementById("prof-techStack");
  const profKeyAchievements = document.getElementById("prof-keyAchievements");
  const profTargetRole = document.getElementById("prof-targetRole");
  const profLinkedinUrl = document.getElementById("prof-linkedinUrl");
  const profPortfolioUrl = document.getElementById("prof-portfolioUrl");

  // History elements
  const historyListContainer = document.getElementById("history-list-container");
  const clearHistoryBtn = document.getElementById("clear-history-btn");

  // Toast
  const toast = document.getElementById("toast");
  const toastMessage = document.getElementById("toast-message");

  function showToast(msg, duration = 2500) {
    toastMessage.textContent = msg;
    toast.classList.add("show");
    setTimeout(() => {
      toast.classList.remove("show");
    }, duration);
  }

  // 1. Initial Load of Profile & Settings
  async function loadInitialData() {
    currentUserProfile = await StorageService.getUserProfile();
    currentSettings = await StorageService.getSettings();

    // Populate profile form fields
    profFullName.value = currentUserProfile.fullName || "";
    profYearsExp.value = currentUserProfile.yearsExperience || "";
    profCurrentRole.value = currentUserProfile.currentRole || "";
    profCurrentCompany.value = currentUserProfile.currentCompany || "";
    profCoreResponsibilities.value = currentUserProfile.coreResponsibilities || "";
    profTechStack.value = currentUserProfile.techStack || "";
    profKeyAchievements.value = currentUserProfile.keyAchievements || "";
    profTargetRole.value = currentUserProfile.targetRole || "";
    profLinkedinUrl.value = currentUserProfile.linkedinUrl || "";
    profPortfolioUrl.value = currentUserProfile.portfolioUrl || "";

    // Sync quick model selector
    if (currentSettings.model && quickModelSelect) {
      quickModelSelect.value = currentSettings.model;
    }

    // Set default persona if configured
    if (currentSettings.defaultTone) {
      setPersona(currentSettings.defaultTone === "recruiter" ? "recruiter" : "executive");
    }

    renderHistory();
  }

  await loadInitialData();

  // Model switch change listener
  if (quickModelSelect) {
    quickModelSelect.addEventListener("change", async () => {
      currentSettings.model = quickModelSelect.value;
      await StorageService.saveSettings(currentSettings);
      showToast(`Model switched to ${quickModelSelect.options[quickModelSelect.selectedIndex].text}`);
    });
  }

  // 2. Tab Navigation
  tabButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      const targetTab = btn.getAttribute("data-tab");
      tabButtons.forEach(b => b.classList.remove("active"));
      tabPanes.forEach(p => p.classList.remove("active"));

      btn.classList.add("active");
      const targetPane = document.getElementById(targetTab);
      if (targetPane) targetPane.classList.add("active");
    });
  });

  // 3. Persona Selector
  function setPersona(persona) {
    currentPersona = persona;
    personaCards.forEach(card => {
      const isSelected = card.getAttribute("data-persona") === persona;
      card.classList.toggle("active", isSelected);
      card.setAttribute("aria-checked", isSelected ? "true" : "false");
    });
  }

  personaCards.forEach(card => {
    card.addEventListener("click", () => {
      setPersona(card.getAttribute("data-persona"));
    });
    card.addEventListener("keydown", (e) => {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        setPersona(card.getAttribute("data-persona"));
      }
    });
  });

  // 4. Options / Settings Open
  openOptionsBtn.addEventListener("click", () => {
    if (chrome.runtime.openOptionsPage) {
      chrome.runtime.openOptionsPage();
    } else {
      window.open(chrome.runtime.getURL("options.html"));
    }
  });

  // 5. Toggle Manual Input Form
  toggleManualBtn.addEventListener("click", () => {
    const isHidden = manualForm.style.display === "none";
    manualForm.style.display = isHidden ? "block" : "none";
    toggleManualBtn.textContent = isHidden ? "Hide Form" : "Edit Details";
    toggleManualBtn.setAttribute("aria-expanded", isHidden ? "true" : "false");
  });

  // Sync manual inputs to target preview
  function updateTargetPreview(data) {
    currentTargetData = { ...currentTargetData, ...data };
    previewName.textContent = currentTargetData.name || "No Profile Extracted";
    previewHeadline.textContent = currentTargetData.headline || "Enter or extract details.";
    previewCompany.textContent = `🏢 Company: ${currentTargetData.currentCompany || "-"}`;
    previewLocation.textContent = `📍 ${currentTargetData.location || "Global"}`;

    inputName.value = currentTargetData.name || "";
    inputCompany.value = currentTargetData.currentCompany || "";
    inputHeadline.value = currentTargetData.headline || "";
    inputAbout.value = currentTargetData.about || "";

    // Auto-detect persona based on headline
    if (currentTargetData.headline) {
      const detected = PromptBuilder.categorizePersona(currentTargetData.headline, "");
      if (detected === "RECRUITER") {
        setPersona("recruiter");
      } else {
        setPersona("executive");
      }
    }
  }

  [inputName, inputCompany, inputHeadline, inputAbout].forEach(input => {
    input.addEventListener("input", () => {
      updateTargetPreview({
        name: inputName.value.trim(),
        currentCompany: inputCompany.value.trim(),
        headline: inputHeadline.value.trim(),
        about: inputAbout.value.trim()
      });
    });
  });

  // 6. Extraction from Active Tab
  extractBtn.addEventListener("click", async () => {
    extractBtn.disabled = true;
    extractBtn.innerHTML = `<span>Extracting...</span>`;

    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab) {
        throw new Error("No active tab found.");
      }

      if (!tab.url || !tab.url.includes("linkedin.com")) {
        showToast("⚠️ Open a LinkedIn profile or company page first!");
        manualForm.style.display = "block";
        toggleManualBtn.textContent = "Hide Form";
        toggleManualBtn.setAttribute("aria-expanded", "true");
        return;
      }

      // Execute extraction
      chrome.tabs.sendMessage(tab.id, { action: "EXTRACT_PROFILE_FROM_PAGE" }, (response) => {
        if (chrome.runtime.lastError || !response || !response.success) {
          // If script was not injected or failed, attempt manual injection
          chrome.scripting.executeScript({
            target: { tabId: tab.id },
            files: ["content.js"]
          }).then(() => {
            setTimeout(() => {
              chrome.tabs.sendMessage(tab.id, { action: "EXTRACT_PROFILE_FROM_PAGE" }, (retryResponse) => {
                if (retryResponse && retryResponse.success) {
                  updateTargetPreview(retryResponse);
                  showToast("✅ Profile extracted from LinkedIn!");
                } else {
                  showToast("⚠️ Could not read page DOM. Use manual edit.");
                  manualForm.style.display = "block";
                }
              });
            }, 300);
          }).catch(err => {
            showToast("⚠️ LinkedIn tab restricted. Please fill manually.");
            manualForm.style.display = "block";
          });
        } else {
          updateTargetPreview(response);
          showToast("✅ Profile extracted successfully!");
        }
      });
    } catch (err) {
      showToast(`Error: ${err.message}`);
    } finally {
      extractBtn.disabled = false;
      extractBtn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
          <polyline points="7 10 12 15 17 10"></polyline>
          <line x1="12" y1="15" x2="12" y2="3"></line>
        </svg>
        Extract from Active LinkedIn Tab
      `;
    }
  });

  // Listen for broadcasted extracted profile from content script floating widget
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.action === "UPDATE_EXTRACTED_PROFILE" && msg.data) {
      updateTargetPreview(msg.data);
      showToast("✅ Profile received from LinkedIn page!");
    }
  });

  // 7. Character Counter for LinkedIn Connection Note
  function updateNoteCharCounter() {
    const len = noteOutputText.value.length;
    noteCharCounter.textContent = `${len} / 300 chars`;
    if (len <= 300) {
      noteCharCounter.className = "char-counter valid";
    } else {
      noteCharCounter.className = "char-counter exceeded";
    }
  }

  noteOutputText.addEventListener("input", updateNoteCharCounter);

  // 8. Generate Pitch & Analysis
  generatePitchBtn.addEventListener("click", async () => {
    currentSettings = await StorageService.getSettings();
    currentUserProfile = await StorageService.getUserProfile();

    if (!currentSettings.geminiApiKey) {
      showToast("⚠️ Please enter your Gemini API Key in Settings!");
      setTimeout(() => {
        if (chrome.runtime.openOptionsPage) chrome.runtime.openOptionsPage();
      }, 1000);
      return;
    }

    if (!currentTargetData.name && !currentTargetData.currentCompany) {
      showToast("⚠️ Please extract a profile or enter target company/name.");
      manualForm.style.display = "block";
      return;
    }

    // Show loading state
    loadingContainer.style.display = "flex";
    resultsContainer.style.display = "none";
    generatePitchBtn.disabled = true;

    try {
      const prompt = PromptBuilder.buildOutreachPrompt({
        targetData: currentTargetData,
        userProfile: currentUserProfile,
        customInstructions: customPitchInstruction.value.trim(),
        tone: currentPersona
      });

      const selectedModel = quickModelSelect ? quickModelSelect.value : (currentSettings.model || "gemini-2.0-flash");

      const response = await GeminiService.generateOutreach({
        apiKey: currentSettings.geminiApiKey,
        model: selectedModel,
        prompt: prompt
      });

      // Populate Outputs
      noteOutputText.value = response.messages?.linkedinConnectionNote || "";
      inmailOutputText.value = response.messages?.linkedinDirectMessage || "";
      emailSubjectText.value = response.messages?.coldApplicationEmail?.subject || "Introduction & Potential Solution";
      emailBodyOutputText.value = response.messages?.coldApplicationEmail?.body || "";

      updateNoteCharCounter();

      // Populate Company Intelligence Tab
      if (response.companyAnalysis) {
        intelOverview.textContent = response.companyAnalysis.summary || "N/A";
        intelChallenges.textContent = response.companyAnalysis.challengesAndPainPoints || "N/A";
        intelSolution.textContent = response.companyAnalysis.solutionFit || "N/A";
      }

      // Save to History
      await StorageService.addHistoryItem({
        targetName: currentTargetData.name || "Target Contact",
        company: currentTargetData.currentCompany || "Company",
        headline: currentTargetData.headline || "",
        persona: currentPersona,
        note: noteOutputText.value,
        inmail: inmailOutputText.value,
        emailSubject: emailSubjectText.value,
        emailBody: emailBodyOutputText.value
      });

      renderHistory();
      resultsContainer.style.display = "block";
      showToast("🚀 Tailored pitches generated!");

    } catch (error) {
      console.error(error);
      showToast(`Error: ${error.message}`, 4000);
    } finally {
      loadingContainer.style.display = "none";
      generatePitchBtn.disabled = false;
    }
  });

  // 9. Copy Buttons
  document.querySelectorAll(".copy-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-target");
      const targetElement = document.getElementById(targetId);
      if (targetElement && targetElement.value) {
        navigator.clipboard.writeText(targetElement.value);
        showToast("📋 Copied to clipboard!");
      }
    });
  });

  copyFullEmailBtn.addEventListener("click", () => {
    const subject = emailSubjectText.value;
    const body = emailBodyOutputText.value;
    const fullEmail = `Subject: ${subject}\n\n${body}`;
    navigator.clipboard.writeText(fullEmail);
    showToast("📋 Full email copied!");
  });

  // 10. Save User Profile Form
  profileForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const updatedProfile = {
      fullName: profFullName.value.trim(),
      yearsExperience: profYearsExp.value.trim(),
      currentRole: profCurrentRole.value.trim(),
      currentCompany: profCurrentCompany.value.trim(),
      coreResponsibilities: profCoreResponsibilities.value.trim(),
      techStack: profTechStack.value.trim(),
      keyAchievements: profKeyAchievements.value.trim(),
      targetRole: profTargetRole.value.trim(),
      linkedinUrl: profLinkedinUrl.value.trim(),
      portfolioUrl: profPortfolioUrl.value.trim()
    };

    await StorageService.saveUserProfile(updatedProfile);
    currentUserProfile = updatedProfile;
    showToast("💾 Profile saved successfully!");
  });

  // 11. History List Management
  async function renderHistory() {
    const history = await StorageService.getHistory();
    if (!history || history.length === 0) {
      historyListContainer.innerHTML = `<p style="font-size: 11px; color: var(--text-muted); text-align: center; padding: 20px 0;">No outreach notes generated yet.</p>`;
      return;
    }

    historyListContainer.innerHTML = history.map((item, index) => `
      <div class="history-card">
        <div class="history-meta">
          <strong>${item.targetName} (${item.company})</strong>
          <span>${new Date(item.timestamp).toLocaleDateString()}</span>
        </div>
        <div style="font-size: 11px; color: var(--text-secondary); margin-bottom: 6px;">
          Persona: <span class="badge badge-blue">${item.persona}</span>
        </div>
        <p style="font-size: 12px; color: #cbd5e1; white-space: pre-wrap; max-height: 80px; overflow: hidden; margin-bottom: 8px;">
          ${item.note || item.inmail || ""}
        </p>
        <div style="display: flex; gap: 6px; justify-content: flex-end;">
          <button class="btn btn-secondary btn-sm restore-history-btn" data-index="${index}">Load to Pitch</button>
        </div>
      </div>
    `).join("");

    // Attach restore handlers
    document.querySelectorAll(".restore-history-btn").forEach(b => {
      b.addEventListener("click", () => {
        const idx = parseInt(b.getAttribute("data-index"), 10);
        const item = history[idx];
        if (item) {
          noteOutputText.value = item.note || "";
          inmailOutputText.value = item.inmail || "";
          emailSubjectText.value = item.emailSubject || "";
          emailBodyOutputText.value = item.emailBody || "";
          updateNoteCharCounter();
          resultsContainer.style.display = "block";
          
          // Switch to Pitch tab
          document.querySelector('[data-tab="tab-pitch"]').click();
          showToast("🔄 History item loaded into editor!");
        }
      });
    });
  }

  clearHistoryBtn.addEventListener("click", async () => {
    if (confirm("Are you sure you want to clear all outreach history?")) {
      await StorageService.clearHistory();
      renderHistory();
      showToast("History cleared.");
    }
  });

});
