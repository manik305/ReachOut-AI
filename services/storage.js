// services/storage.js - Chrome Storage Manager

const STORAGE_KEYS = {
  USER_PROFILE: "reachout_user_profile",
  SETTINGS: "reachout_settings",
  HISTORY: "reachout_history"
};

const DEFAULT_PROFILE = {
  fullName: "",
  currentCompany: "",
  currentRole: "",
  yearsExperience: "",
  coreResponsibilities: "",
  techStack: "",
  keyAchievements: "",
  targetRole: "",
  linkedinUrl: "",
  portfolioUrl: "",
  resumeHighlights: ""
};

const DEFAULT_SETTINGS = {
  geminiApiKey: "",
  model: "gemini-1.5-flash",
  customPromptInstruction: "",
  defaultTone: "executive" // 'executive', 'recruiter', 'problem-solver', 'concise'
};

const StorageService = {
  // Get User Profile
  async getUserProfile() {
    return new Promise((resolve) => {
      chrome.storage.local.get([STORAGE_KEYS.USER_PROFILE], (result) => {
        resolve(result[STORAGE_KEYS.USER_PROFILE] || DEFAULT_PROFILE);
      });
    });
  },

  // Save User Profile
  async saveUserProfile(profile) {
    return new Promise((resolve, reject) => {
      chrome.storage.local.set({ [STORAGE_KEYS.USER_PROFILE]: profile }, () => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(true);
        }
      });
    });
  },

  // Get Settings
  async getSettings() {
    return new Promise((resolve) => {
      chrome.storage.local.get([STORAGE_KEYS.SETTINGS], (result) => {
        resolve(result[STORAGE_KEYS.SETTINGS] || DEFAULT_SETTINGS);
      });
    });
  },

  // Save Settings
  async saveSettings(settings) {
    return new Promise((resolve, reject) => {
      chrome.storage.local.set({ [STORAGE_KEYS.SETTINGS]: settings }, () => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(true);
        }
      });
    });
  },

  // Get Outreach History
  async getHistory() {
    return new Promise((resolve) => {
      chrome.storage.local.get([STORAGE_KEYS.HISTORY], (result) => {
        resolve(result[STORAGE_KEYS.HISTORY] || []);
      });
    });
  },

  // Save Outreach Item to History
  async addHistoryItem(item) {
    const history = await this.getHistory();
    const newItem = {
      id: "hist_" + Date.now(),
      timestamp: new Date().toISOString(),
      ...item
    };
    // Keep last 50 entries
    const updated = [newItem, ...history].slice(0, 50);
    return new Promise((resolve, reject) => {
      chrome.storage.local.set({ [STORAGE_KEYS.HISTORY]: updated }, () => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(newItem);
        }
      });
    });
  },

  // Clear History
  async clearHistory() {
    return new Promise((resolve) => {
      chrome.storage.local.set({ [STORAGE_KEYS.HISTORY]: [] }, () => {
        resolve(true);
      });
    });
  }
};

// Export for module or global script use
if (typeof module !== "undefined" && module.exports) {
  module.exports = { StorageService, STORAGE_KEYS, DEFAULT_PROFILE, DEFAULT_SETTINGS };
}
