# Travelink AI Hub

![Travelink AI Hub Logo](https://raw.githubusercontent.com/LogicaldataCo/Travelink-AI-HUB-Gemini-Showcase/main/src/assets/logo.svg)

An AI-powered application designed to streamline and automate marketing campaigns for the travel industry. Built with React and powered by the Google Gemini API, this tool acts as an automated marketing team, allowing users to run single tasks or complex, chained workflows to generate comprehensive marketing materials.

## ✨ Features

- **🤖 Specialized AI Agents:** A suite of agents for tasks like data analysis, marketing strategy, content writing, SEO, social media management, and more.
- **🚀 Workflow Automation:**
  - Run a pre-configured "Full Marketing Campaign" with a single click.
  - A visual, drag-and-drop **Workflow Builder** to create and save custom chains of AI agents.
- **🎨 Creative Tools:**
  - **Logo Designer:** Generate unique logos from a text description.
  - **Freestyle Prompt:** Interact directly with the AI for any creative task.
- **📈 User-Friendly Interface:**
  - Clean, modern UI with **Light and Dark modes**.
  - Real-time progress indicators for running workflows.
  - Persistent **Task History** to review and reuse past results.
  - Responsive design for all screen sizes.
- **📤 Export & Share:** Easily copy generated content or export it as Markdown files.

## 🛠️ Technology Stack

- **Frontend:** [React](https://reactjs.org/), [TypeScript](https://www.typescriptlang.org/), [Tailwind CSS](https://tailwindcss.com/)
- **AI:** [Google Gemini API](https://ai.google.dev/) via `@google/genai`
- **Markdown Rendering:** [Marked.js](https://marked.js.org/)
- **Build Tool:** [Vite](https://vitejs.dev/)
- **Deployment:** Modern React application with component-based architecture

## 🚀 Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- npm or yarn package manager
- Google Gemini API key

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the project root and add your Google Gemini API key:
   ```bash
   VITE_API_KEY=your_google_gemini_api_key_here
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

### Configuration

This application requires a Google Gemini API key. The key must be provided as an environment variable named `VITE_API_KEY` in the `.env` file.

## 📖 How to Use

1.  **Select a Task:** Choose a task from the dropdown menu, such as "Full Marketing Campaign," "Content Writer," or a custom workflow you've created.
2.  **Define Your Goal:** Enter your business goal, prompt, or description in the text area. For example, "Increase bookings for wine tours in Q3."
3.  **Start the Task:** Click the "Start Task" button.
4.  **View Results:** Watch as the AI agents process your request. The output will be displayed in the main panel, formatted for readability.
5.  **Review History:** Your completed tasks are saved in the "Task History" panel. Click on any item to view its results.
6.  **Build a Custom Workflow:**
    - Select "Create Custom Workflow" from the task list.
    - Give your workflow a name.
    - Drag and drop AI agents from the palette to the canvas.
    - Connect the inputs and outputs between agents to define the data flow.
    - Save the workflow to use it later.

## 🏗️ Project Structure

This application has been successfully migrated from a single-file prototype to a modern, component-based architecture using Vite:

```
travelink-ai-hub/
├── public/
│   └── favicon.svg
├── src/
│   ├── api/
│   │   └── gemini.ts         # All Gemini API call logic
│   ├── assets/
│   │   └── icons.tsx         # SVG icons component
│   ├── components/
│   │   ├── common/           # Reusable UI components (Button, ErrorBoundary, etc.)
│   │   ├── layout/           # Header, etc.
│   │   └── App/              # Components specific to the main app functionality
│   │       ├── HistoryPanel.tsx
│   │       ├── OutputDisplay.tsx
│   │       ├── OutputPlaceholder.tsx
│   │       ├── ProgressIndicator.tsx
│   │       ├── WorkflowBuilder.tsx
│   │       └── WorkflowControls.tsx
│   ├── hooks/
│   │   ├── useLocalStorage.ts  # Custom hooks
│   │   └── useTheme.ts
│   ├── styles/
│   │   └── index.css         # Global styles and Tailwind directives
│   ├── types/
│   │   └── index.ts          # Core TypeScript types and interfaces
│   ├── utils/
│   │   ├── constants.ts      # Static configuration constants
│   │   └── prompts.ts        # AI agent prompts and configuration
│   ├── App.tsx               # Main application component
│   └── main.tsx              # Application entry point
├── .env                      # Environment variables (not committed)
├── .gitignore
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

This modern structure provides:

- Clear separation of concerns
- Improved maintainability and scalability
- Better code organization and reusability
- Enhanced development experience with hot module replacement
- Type safety with TypeScript
- Component-based development approach

## 🚀 Migration Status

✅ **Complete:** The application has been successfully migrated from the legacy single-file structure to the modern component-based architecture using Vite.

✅ **All Components Migrated:** HistoryPanel, WorkflowBuilder, and all other UI components have been moved to their respective locations.

✅ **Functionality Preserved:** All existing features work exactly as before, with improved code organization.

## 🤝 Contributing

Contributions are welcome! Please feel free to open an issue or submit a pull request.

1.  Fork the Project
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the Branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

## 📄 License

This project is licensed under the MIT License.
