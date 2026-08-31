// background.js - Service Worker for ReachOut AI

chrome.runtime.onInstalled.addListener(() => {
  console.log("ReachOut AI Extension installed successfully.");
  
  // Set default side panel behavior to open on action click
  if (chrome.sidePanel && chrome.sidePanel.setPanelBehavior) {
    chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true })
      .catch((error) => console.error("Error setting sidePanel behavior:", error));
  }
});

// Listener for messages from content scripts or sidepanel
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "OPEN_SIDEPANEL") {
    if (chrome.sidePanel && sender.tab) {
      chrome.sidePanel.open({ tabId: sender.tab.id })
        .then(() => sendResponse({ success: true }))
        .catch((error) => sendResponse({ success: false, error: error.message }));
      return true; // Keep message channel open for async response
    }
  }
  
  if (request.action === "PROFILE_EXTRACTED_EVENT") {
    // Broadcast extracted profile event to sidepanel
    chrome.runtime.sendMessage({
      action: "UPDATE_EXTRACTED_PROFILE",
      data: request.data
    }).catch(() => {
      // Side panel might not be open yet, ignore error
    });
    sendResponse({ received: true });
  }
});
