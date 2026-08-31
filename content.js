// content.js - LinkedIn DOM Data Extractor for ReachOut AI

(function () {
  console.log("ReachOut AI Content Script loaded on LinkedIn.");

  // Helper function to safely extract text content
  function getText(selector, context = document) {
    const el = context.querySelector(selector);
    return el ? el.innerText.trim() : "";
  }

  // Extract comprehensive profile information from LinkedIn DOM
  function extractLinkedInProfile() {
    const isProfilePage = window.location.pathname.includes("/in/");
    const isCompanyPage = window.location.pathname.includes("/company/");

    if (!isProfilePage && !isCompanyPage) {
      return {
        success: false,
        error: "Not on a LinkedIn personal profile or company page."
      };
    }

    if (isCompanyPage) {
      const companyName = getText("h1") || getText(".org-top-card-summary__title");
      const tagline = getText(".org-top-card-summary__tagline") || getText("p.break-words");
      const industry = getText(".org-top-card-summary-info-list__info-item") || "";
      const about = getText("section.org-about-company-module p") || getText(".org-page-details__definition-text");

      return {
        success: true,
        type: "company",
        url: window.location.href,
        companyName: companyName,
        tagline: tagline,
        industry: industry,
        about: about
      };
    }

    // Personal Profile extraction
    // Name selectors
    let fullName = getText("h1.text-heading-xlarge") || 
                   getText(".pv-top-card--list .inline.t-24") || 
                   getText("h1");

    // Headline (e.g. "CEO at TechCorp | Ex-Google | Building AI")
    let headline = getText(".text-body-medium.break-words") || 
                   getText(".pv-top-card--list .t-18") || "";

    // Location
    let location = getText(".text-body-small.inline.t-black--light.break-words") || 
                   getText(".pv-top-card--list-bullet .t-16") || "";

    // Current Company from top card or experience
    let currentCompany = "";
    const companyCardBtn = document.querySelector('button[aria-label*="Current company"]') || 
                           document.querySelector('.pv-text-details__right-panel .inline-show-more-text');
    if (companyCardBtn) {
      currentCompany = companyCardBtn.innerText.trim();
    }

    // Fallback company extraction from headline ("at CompanyName" or "@ CompanyName")
    if (!currentCompany && headline) {
      const match = headline.match(/(?:at|@|founder of|co-founder of|ceo of|director at|vp at)\s+([^|•,\n]+)/i);
      if (match && match[1]) {
        currentCompany = match[1].trim();
      }
    }

    // About / Summary Section
    let about = "";
    const aboutSection = document.querySelector("#about")?.closest("section");
    if (aboutSection) {
      about = getText(".inline-show-more-text", aboutSection) || getText("p", aboutSection);
    }

    // Experience Items
    const experiences = [];
    const expSection = document.querySelector("#experience")?.closest("section");
    if (expSection) {
      const items = expSection.querySelectorAll("li.artdeco-list__item");
      items.forEach((item, idx) => {
        if (idx < 4) { // top 4 experiences
          const roleTitle = getText(".mr1.t-bold span", item) || getText(".t-16.t-bold span", item);
          const compName = getText(".t-14.t-normal span", item) || getText(".t-14.t-black--light span", item);
          const dateRange = getText(".t-14.t-black--light span.pvs-entity__caption-wrapper", item);
          const description = getText(".inline-show-more-text", item);

          if (roleTitle || compName) {
            experiences.push({
              title: roleTitle,
              company: compName,
              dateRange: dateRange,
              description: description ? description.substring(0, 200) : ""
            });
          }
        }
      });
    }

    // If current company was still empty, pick from top experience
    if (!currentCompany && experiences.length > 0 && experiences[0].company) {
      currentCompany = experiences[0].company;
    }

    return {
      success: true,
      type: "person",
      url: window.location.href,
      name: fullName,
      headline: headline,
      currentCompany: currentCompany,
      location: location,
      about: about,
      experiences: experiences
    };
  }

  // Listen for messages from SidePanel or Popup
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "EXTRACT_PROFILE_FROM_PAGE") {
      const profileData = extractLinkedInProfile();
      sendResponse(profileData);
    }
    return true;
  });

  // Inject sleek floating widget button on LinkedIn
  function injectFloatingWidget() {
    if (document.getElementById("reachout-ai-floating-btn")) return;
    if (!window.location.pathname.includes("/in/") && !window.location.pathname.includes("/company/")) return;

    const btn = document.createElement("button");
    btn.id = "reachout-ai-floating-btn";
    btn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path>
      </svg>
      <span>ReachOut AI</span>
    `;

    btn.title = "Extract profile and generate outreach pitch";

    btn.addEventListener("click", () => {
      const profileData = extractLinkedInProfile();
      chrome.runtime.sendMessage({
        action: "PROFILE_EXTRACTED_EVENT",
        data: profileData
      });
      // Trigger notification feedback on button
      btn.classList.add("reachout-btn-active");
      setTimeout(() => {
        btn.classList.remove("reachout-btn-active");
      }, 1500);
    });

    document.body.appendChild(btn);
  }

  // Run injection when DOM is ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", injectFloatingWidget);
  } else {
    injectFloatingWidget();
  }

  // Observe URL changes on single-page navigation
  let lastUrl = location.href;
  new MutationObserver(() => {
    const currentUrl = location.href;
    if (currentUrl !== lastUrl) {
      lastUrl = currentUrl;
      setTimeout(injectFloatingWidget, 1000);
    }
  }).observe(document, { subtree: true, childList: true });

})();
