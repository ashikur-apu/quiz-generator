# BrainyQ - Premium AI Quiz Generator

BrainyQ is a modern, student-friendly, fully responsive AI-powered academic quiz generator built using **HTML5, CSS3, and Vanilla JavaScript (ES6 Modules)**. It integrates with Google Gemini API to extract knowledge from study topics and files (PDF, DOCX, PPTX, TXT) and instantly build custom interactive quizzes.

---

## Features
- **Modern Color System**: Elegant light/dark modes that respect browser preferences and persist settings via `localStorage`.
- **Drag-and-Drop File Upload**: Support for PDF, DOCX, PPTX, and TXT files, simulated parsing locally, and direct extraction.
- **Custom Question Layouts**: Configurable difficulty level, count, type (Multiple Choice with 5 options, True/False, Short Questions), and bilingual support (English, Bangla, Bilingual English + Bangla).
- **Responsive Layout**: Designed mobile-first, ensuring high touch targets, sticky elements, and no horizontal scrollbars on 320px up to 1440px+ viewports.
- **Dynamic AI Assistant Reviews**: Highlights score metrics and performs Gemini feedback queries to present tailored student study recommendations and weekly focus topics.

---

## Directory Structure
```
brainyq/
├── index.html                  # Welcome page redirect
├── pages/
│   ├── welcome.html            # Starting Screen
│   ├── configure.html          # Quiz Configuration page
│   ├── loading.html            # AI Processing Loading experience
│   ├── quiz.html               # Quiz Attempt environment
│   └── result.html             # Analysis & Results Dashboard
├── css/
│   ├── base/
│   │   ├── reset.css
│   │   └── variables.css
│   ├── layout/
│   │   └── navbar.css
│   ├── components/
│   │   ├── buttons.css
│   │   ├── cards.css
│   │   ├── forms.css
│   │   └── modals.css
│   ├── pages/
│   │   ├── welcome.css
│   │   ├── configure.css
│   │   ├── loading.css
│   │   ├── quiz.css
│   │   └── result.css
│   └── main.css                # CSS central importer
└── js/
    ├── config/
    │   └── geminiConfig.js     # Safety & API parameters
    ├── api/
    │   ├── gemini.js           # API caller & Demo Mode fallback
    │   ├── quizGenerator.js    # Coordinator
    │   ├── fileParser.js       # FileReader text parser
    │   ├── promptBuilder.js    # Strict JSON prompts
    │   └── answerEvaluator.js  # Score calculations
    ├── storage/
    │   └── localStorage.js     # Storage system
    ├── theme/
    │   └── themeToggle.js      # Dark/Light theme toggles
    ├── timer/
    │   └── quizTimer.js        # HH:MM:SS live clock
    └── pages/
        ├── welcome.js
        ├── configure.js
        ├── loading.js
        ├── quiz.js
        └── result.js
```

---

## Running Locally

Since the application uses ES6 module imports (`import / export`), opening files directly via the filesystem (`file://`) will trigger CORS limitations in the browser. 

To run it, serve the files using a local HTTP server:

### Option 1: Live Server (VS Code Extension)
1. Install the "Live Server" extension in VS Code.
2. Open the workspace root folder in VS Code.
3. Click **"Go Live"** in the bottom-right status bar.

### Option 2: Python HTTP Server
Run the following terminal command from the workspace folder:
```bash
python -m http.server 8000
```
Then open `http://localhost:8000/index.html` in your browser.

### Option 3: Node.js (npx)
```bash
npx serve .
```

---

## API Configuration (Optional)
On the **Configure Your Quiz** page:
1. Click the **"Configure Key"** button.
2. Paste your Google Gemini API Key.
3. Click **Generate Quiz**.

If no key is configured, BrainyQ will automatically fall back to **Demo Mode** using realistic local quiz data so you can test all features and result evaluation immediately!
