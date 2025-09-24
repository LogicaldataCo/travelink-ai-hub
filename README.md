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
- **Deployment:** The application is a single `index.html` file with ES modules, designed for easy deployment on any static hosting service.

## 🚀 Getting Started

### Prerequisites

To run this application, you need a modern web browser that supports ES Modules.

### Configuration

This application requires a Google Gemini API key. The key must be provided as an environment variable named `API_KEY` in the execution environment where the application is hosted.

The application is designed to read this key directly from `process.env.API_KEY`.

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

This application is built as a **single-file React application** (`index.tsx`). This architecture was chosen for simplicity and ease of deployment, encapsulating all logic, components, and styles within a self-contained structure.

The `index.tsx` file is internally organized into logical sections:

1.  **IMPORTS**
2.  **CORE TYPES**
3.  **CONFIGURATION & STATIC DATA**
4.  **API LAYER**
5.  **SVG ICONS**
6.  **UTILITY HOOKS**
7.  **UI COMPONENTS**
8.  **MAIN APP COMPONENT**
9.  **APP ENTRY POINT**

This structure allows for clear separation of concerns while maintaining the benefits of a single file, and it is designed for easy migration to a multi-file project structure if needed in the future.

## 🤝 Contributing

Contributions are welcome! Please feel free to open an issue or submit a pull request.

1.  Fork the Project
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the Branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

## 📄 License

This project is licensed under the MIT License.
