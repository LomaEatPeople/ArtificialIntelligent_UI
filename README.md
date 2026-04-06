# AiAgentPromptUI

**AiAgentPromptUI** is a professional, high-performance web interface designed to sanitize and display terminal-based AI Agent streams (e.g., Claude Code, OpenClaude, Ollama). It transforms messy terminal output into a clean, readable, and minimalist chat experience.

---

## 🛠 Core Technical Features

* **Terminal Stream Sanitizer:** Real-time extraction of ANSI escape codes, cursor control sequences, and box-drawing characters.
* **Animation Junk Filtering:** Automatically strips status-tracking words like `Beaming…`, `Galloping…`, `Thinking…`, and `esctointerrupt`.
* **Semantic Word Re-spacing:** Eliminates "word smashing" (e.g., `Basedonyourprompt`) caused by terminal line breaks by injecting space normalization logic.
* **Minimalist Typography:** Optimized for developers using Inter and System Sans-serif fonts with a focus on high-contrast readability.
* **Adaptive UX:** * **Auto-expanding Input:** Textarea grows dynamically with content.
    * **Keybinding Logic:** `Enter` to send; `Shift+Enter` for newlines.
    * **Environment Agnostic:** Automatically filters local paths and hostnames from the UI.

---

## Installation & Deployment

1. **Clone Repository**

   git clone [https://github.com/your-username/AiAgentPromptUi.git](https://github.com/your-username/AiAgentPromptUi.git)
   cd AiAgentPromptUi

2. **Install Dependencies**

    npm install

2. **Launch Application**

    ELECTRON_DISABLE_SANDBOX=1 npx electron .