// options.js - Settings & Profile Vault Controller

document.addEventListener("DOMContentLoaded", async () => {
  // Input fields
  const optApiKey = document.getElementById("opt-apiKey");
  const testApiBtn = document.getElementById("test-api-btn");
  const optModel = document.getElementById("opt-model");
  const optTone = document.getElementById("opt-tone");

  const optName = document.getElementById("opt-name");
  const optYears = document.getElementById("opt-years");
  const optCurrentRole = document.getElementById("opt-currentRole");
  const optCurrentCompany = document.getElementById("opt-currentCompany");
  const optResponsibilities = document.getElementById("opt-responsibilities");
  const optTechStack = document.getElementById("opt-techStack");
  const optAchievements = document.getElementById("opt-achievements");
  const optTargetRole = document.getElementById("opt-targetRole");
  const optLinkedin = document.getElementById("opt-linkedin");
  const optPortfolio = document.getElementById("opt-portfolio");
  const optResumeHighlights = document.getElementById("opt-resumeHighlights");

  const vaultForm = document.getElementById("vault-form");
  const toast = document.getElementById("toast");
  const toastMessage = document.getElementById("toast-message");

  function showToast(msg, duration = 2500) {
    toastMessage.textContent = msg;
    toast.classList.add("show");
    setTimeout(() => {
      toast.classList.remove("show");
    }, duration);
  }

  // Load stored data
  const profile = await StorageService.getUserProfile();
  const settings = await StorageService.getSettings();

  optApiKey.value = settings.geminiApiKey || "";
  optModel.value = settings.model || "gemini-1.5-flash";
  optTone.value = settings.defaultTone || "executive";

  optName.value = profile.fullName || "";
  optYears.value = profile.yearsExperience || "";
  optCurrentRole.value = profile.currentRole || "";
  optCurrentCompany.value = profile.currentCompany || "";
  optResponsibilities.value = profile.coreResponsibilities || "";
  optTechStack.value = profile.techStack || "";
  optAchievements.value = profile.keyAchievements || "";
  optTargetRole.value = profile.targetRole || "";
  optLinkedin.value = profile.linkedinUrl || "";
  optPortfolio.value = profile.portfolioUrl || "";
  optResumeHighlights.value = profile.resumeHighlights || "";

  // Test API Key
  testApiBtn.addEventListener("click", async (e) => {
    e.preventDefault();
    const key = optApiKey.value.trim();
    if (!key) {
      showToast("⚠️ Enter an API key first.");
      return;
    }

    testApiBtn.disabled = true;
    testApiBtn.textContent = "Testing...";

    const res = await GeminiService.testApiKey(key);
    testApiBtn.disabled = false;
    testApiBtn.textContent = "Test Key";

    if (res.success) {
      showToast("✅ API Key is valid and working!");
    } else {
      showToast(`❌ Test failed: ${res.error}`, 4000);
    }
  });

  // Save Settings & Profile
  vaultForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const updatedSettings = {
      geminiApiKey: optApiKey.value.trim(),
      model: optModel.value,
      defaultTone: optTone.value
    };

    const updatedProfile = {
      fullName: optName.value.trim(),
      yearsExperience: optYears.value.trim(),
      currentRole: optCurrentRole.value.trim(),
      currentCompany: optCurrentCompany.value.trim(),
      coreResponsibilities: optResponsibilities.value.trim(),
      techStack: optTechStack.value.trim(),
      keyAchievements: optAchievements.value.trim(),
      targetRole: optTargetRole.value.trim(),
      linkedinUrl: optLinkedin.value.trim(),
      portfolioUrl: optPortfolio.value.trim(),
      resumeHighlights: optResumeHighlights.value.trim()
    };

    try {
      await StorageService.saveSettings(updatedSettings);
      await StorageService.saveUserProfile(updatedProfile);
      showToast("🎉 Profile & settings saved successfully!");
    } catch (err) {
      showToast(`Error saving: ${err.message}`);
    }
  });
});
