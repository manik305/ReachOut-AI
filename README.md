# ReachOut AI - Chrome Extension for Executive & Recruiter Outreach

**ReachOut AI** is a Manifest V3 Chrome Extension designed to extract LinkedIn profile/company data, analyze company pain points and business goals, align your personal skill set and current job experience, and generate tailored, high-converting outreach notes (Connection Requests, InMails, and Cold Emails) for CEOs, Directors, and HR leaders.

---

## Key Features

1. **1-Click LinkedIn Extraction**:
   - Automatically reads target name, headline, current organization, location, about section, and past experience directly from any active LinkedIn profile (`/in/*`) or company page (`/company/*`).
   - Floating quick-action badge directly on LinkedIn profile pages.

2. **Company Intelligence & Pain-Point Analyzer**:
   - Inquires into the company's business model, tech stack bottlenecks, scaling challenges, or modernization goals.
   - Synthesizes a strategic solution bridge showing how your background addresses their needs.

3. **Multi-Persona Pitch Generation**:
   - **CEO / Founder / Director**: Focused on business velocity, product scaling, reducing technical bottlenecks, and high ROI.
   - **HR / Talent Acquisition**: Focused on tech stack alignment, current organization pedigree, fast onboarding, and role fit.

4. **Multi-Format Outreach**:
   - **LinkedIn Connection Note**: Strictly optimized under 280-300 characters with live character counter.
   - **LinkedIn Direct Message / InMail**: High-impact, 80-120 word structured message.
   - **Executive Cold Application Email**: Complete with catchy subject line, personalized hook, value alignment, and call to action.

5. **Privacy First & Local Storage**:
   - All profile data and API Keys are stored locally inside your browser's encrypted `chrome.storage.local`.
   - Direct connection to Google Gemini API (no external tracking or middleman servers).

6. **Outreach History Tracker**:
   - Keeps track of contacts, companies, and pitches sent with 1-click restore to editor.

---

## How to Install and Load in Google Chrome

### Step 1: Open Chrome Extensions
1. Open Google Chrome.
2. Navigate to `chrome://extensions/` in your address bar.
3. Enable **Developer mode** using the toggle in the top right corner.

### Step 2: Load Unpacked Extension
1. Click the **Load unpacked** button in the top left.
2. Select the project folder:
   `c:\Users\manik\Downloads\Create HR and director CEO reaching my profile`
3. The **ReachOut AI** extension will now be installed and visible in your Chrome toolbar!

### Step 3: Pin & Open Side Panel
1. Click the puzzle icon (Extensions) in your Chrome toolbar and **Pin** ReachOut AI.
2. Click the ReachOut AI icon to open the **Side Panel**.

---

## Setup & Configuration

### 1. Configure Gemini API Key
1. In the extension Side Panel or Options page, click the **Settings (Gear Icon)**.
2. Enter your **Google Gemini API Key** (Get a free API key at [Google AI Studio](https://aistudio.google.com/app/apikey)).
3. Click **Test Key** to verify connectivity.

### 2. Fill in Your Candidate Profile
Go to the **My Profile** tab or Options page and provide:
- **Full Name**
- **Current Organization & Role** (e.g. *Senior Software Engineer at XYZ Corp*)
- **Core Responsibilities & Scope**
- **Core Tech Stack & Technologies** (e.g. *FastAPI, React, Python, PostgreSQL, AWS, Docker*)
- **Key Quantifiable Achievements**
- **Target Role(s)**
- **Portfolio / GitHub / LinkedIn URLs**

Click **Save Profile**.

---

## Usage Workflow

1. Navigate to any LinkedIn profile (e.g., an HR Manager, Engineering Director, or CEO).
2. Click the **Extract from Active LinkedIn Tab** button in the Side Panel (or click the floating ⚡ ReachOut AI button on the LinkedIn page).
3. Choose the target audience mode:
   - **CEO / Director / Founder**
   - **HR / Talent Leader**
4. (Optional) Add a custom instruction or specific job title.
5. Click **Generate Tailored Outbound Pitch**.
6. Switch between **LinkedIn Note**, **InMail / DM**, and **Cold Email** tabs to review, edit, or 1-click copy to clipboard.
7. Switch to the **Intelligence** tab to see the AI breakdown of the target's company and pain points.

---

## File Structure

```
├── manifest.json                  # Manifest V3 extension configuration
├── icons/                         # Extension icons (16px, 48px, 128px)
├── background.js                  # Service worker managing side panel and events
├── content.js                     # Content script for DOM extraction & floating badge
├── content.css                    # In-page floating badge styling
├── sidepanel.html                 # Main side panel interface with tabs
├── sidepanel.js                   # Side panel controller logic
├── style.css                      # Modern dark/light styling system
├── options.html                   # Dedicated profile vault and settings page
├── options.js                     # Options page controller and API validator
└── services/
    ├── gemini.js                  # Google Gemini REST API client
    ├── promptBuilder.js           # Multi-persona prompt templates and message builders
    └── storage.js                 # Chrome local storage manager
```
