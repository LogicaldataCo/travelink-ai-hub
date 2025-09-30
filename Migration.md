# Migration Guide: From Prototype to Production Structure

This document provides a safe, step-by-step guide for migrating the application logic from the single `src/legacy_App.tsx` file into the new, organized project structure.

The core principle of this migration is **"Move, Import, Verify."** After each step, you should run your development server (`npm run dev`) to ensure the application still works perfectly. This incremental approach minimizes risk and makes debugging easy.

---

### Prerequisites

Before you begin, ensure your project is in the following state:

1.  You have run `npm install` and all dependencies are installed.
2.  You have created a `.env` file in the project root and added your `VITE_API_KEY`.
3.  Running `npm run dev` successfully starts the application, and it is fully functional, with all logic being served from `src/legacy_App.tsx`.

---

## The Migration Process

We will migrate the code section by section, following the numbered comments inside `src/legacy_App.tsx`.

### Step 1: Migrate Core Types

- **Source File:** `src/legacy_App.tsx` (Section 2: CORE TYPES)
- **Destination File:** `src/types/index.ts`

**Actions:**

1.  **Cut** all `interface` definitions from `legacy_App.tsx`.
2.  **Paste** them into the empty `src/types/index.ts` file.
3.  Add the `export` keyword before each interface.

    ```ts
    // src/types/index.ts
    export interface HistoryItem {
      /* ... */
    }
    export interface CustomWorkflow {
      /* ... */
    }
    // ...and so on
    ```

4.  In `src/legacy_App.tsx`, add the following import at the top to bring the types back in:

        ```tsx
        // src/legacy_App.tsx (top of the file)
        import type { HistoryItem, CustomWorkflow, ErrorBoundaryProps, ErrorBoundaryState } from './types';
        ```

    **Verification:** Run `npm run dev`. The application should work exactly as before.

### Step 2: Migrate Configuration & Static Data

- **Source File:** `src/legacy_App.tsx` (Section 3: CONFIGURATION & STATIC DATA)
- **Destination Files:** `src/utils/prompts.ts` and `src/utils/constants.ts`

**Actions:**

1.  **Cut** the `companyInfo`, `newAppIconBase64`, `agentPrompts`, and `agentActions` constants.
2.  **Paste** them into `src/utils/prompts.ts` and add `export` before each one.
3.  **Cut** the `baseTasks` and `workflowOrder` constants.
4.  **Paste** them into a **new file** named `src/utils/constants.ts` and export them.
5.  In `src/legacy_App.tsx`, add these imports:

        ```tsx
        // src/legacy_App.tsx
        import { agentPrompts, agentActions } from './utils/prompts';
        import { baseTasks, workflowOrder } from './utils/constants';
        ```

    **Verification:** Run `npm run dev`. The application should work exactly as before.

### Step 3: Migrate SVG Icons

- **Source File:** `src/legacy_App.tsx` (Section 5: SVG ICONS)
- **Destination File:** `src/assets/icons.tsx`

**Actions:**

1.  **Cut** the entire `const Icons = { ... };` object.
2.  **Paste** it into `src/assets/icons.tsx`.
3.  Add `import React from 'react';` to the top of `src/assets/icons.tsx`.
4.  Add `export default Icons;` to the bottom of `src/assets/icons.tsx`.
5.  In `src/legacy_App.tsx`, add this import:

        ```tsx
        // src/legacy_App.tsx
        import Icons from './assets/icons';
        ```

    **Verification:** Run `npm run dev`. All icons in the UI should render correctly.

### Step 4: Migrate Utility Hooks

- **Source File:** `src/legacy_App.tsx` (Section 6: UTILITY HOOKS)
- **Destination Files:** `src/hooks/useLocalStorage.ts` and a new `src/hooks/useTheme.ts`

**Actions:**

1.  **Cut** the `useLocalStorage` hook function.
2.  **Paste** it into `src/hooks/useLocalStorage.ts`, add the necessary imports (`useState`, `useEffect` from `react`), and export it.
3.  **Cut** the `useTheme` hook function.
4.  **Create a new file** `src/hooks/useTheme.ts`, paste the hook, add the necessary imports (`useEffect` from `react`, and `useLocalStorage` from `./useLocalStorage`), and export it.
5.  In `src/legacy_App.tsx`, add these imports:

        ```tsx
        // src/legacy_App.tsx
        import { useLocalStorage } from './hooks/useLocalStorage';
        import { useTheme } from './hooks/useTheme';
        ```

    **Verification:** Run `npm run dev`. Test the Light/Dark mode toggle and refresh the page to ensure history persists in local storage.

### Step 5: Migrate API Layer

- **Source File:** `src/legacy_App.tsx` (Section 4: API LAYER)
- **Destination File:** `src/api/gemini.ts`

**Actions:**

1.  **Cut** the `const ai = ...` initialization and all `async function`s (`getPlaceholdersFromPrompt`, `callAIAgent`, `generateLogoImage`).
2.  **Paste** them into `src/api/gemini.ts`.
3.  Add the necessary imports at the top of `src/api/gemini.ts`:

    ```ts
    // src/api/gemini.ts
    import { GoogleGenAI } from "@google/genai";
    import { agentPrompts } from "../utils/prompts";
    ```

4.  Export the functions you will need in the app: `export { getPlaceholdersFromPrompt, callAIAgent, generateLogoImage };`.
5.  In `src/legacy_App.tsx`, add these imports:

        ```tsx
        // src/legacy_App.tsx
        import { getPlaceholdersFromPrompt, callAIAgent, generateLogoImage } from './api/gemini';
        ```

    **Verification:** Run `npm run dev`. Run a "Full Marketing Campaign" and a "Logo Designer" task to ensure the API calls work correctly.

### Step 6: Migrate UI Components (One by One)

This is the largest step. Move one component at a time, verify, and then move the next.

- **Source File:** `src/legacy_App.tsx` (Section 7: UI COMPONENTS)
- **Destination Folder:** `src/components/`

**General Process for each component (e.g., `Header`):**

1.  **Cut** the component's code (e.g., `const Header = ...`).
2.  **Paste** it into its destination file (e.g., `src/components/layout/Header.tsx`).
3.  Add necessary imports (`React`, `Icons`, etc.) inside the new file.
4.  Export the component (e.g., `export const Header = ...`).
5.  Import the component back into `src/legacy_App.tsx` (e.g., `import { Header } from './components/layout/Header'`).
6.  Verify the app still works.

**Component Migration Map:**

- `ErrorBoundary` -> `src/components/common/ErrorBoundary.tsx`
- `ThemeToggle` -> `src/components/common/ThemeToggle.tsx`
- `Header` -> `src/components/layout/Header.tsx`
- `ProgressIndicator` -> `src/components/App/ProgressIndicator.tsx`
- `WorkflowControls` -> `src/components/App/WorkflowControls.tsx`
- `OutputPlaceholder` -> `src/components/App/OutputPlaceholder.tsx`
- `OutputDisplay` -> `src/components/App/OutputDisplay.tsx`
- `HistoryPanel` -> `src/components/App/HistoryPanel.tsx`
- `WorkflowBuilder` -> `src/components/App/WorkflowBuilder.tsx`

### Step 7: Final App Migration

- **Source File:** `src/legacy_App.tsx` (Section 8: MAIN APP COMPONENT)
- **Destination File:** `src/App.tsx`

**Actions:**

1.  At this point, `src/legacy_App.tsx` should only contain the main `App` component and a lot of imports.
2.  **Copy** the entire `const App = () => { ... };` component.
3.  **Paste** it into `src/App.tsx`, replacing the placeholder content. Export it (`export default App;`).
4.  **Copy** all the necessary `import` statements from `legacy_App.tsx` to `src/App.tsx` and fix the relative paths (they will likely need `../` removed).
5.  Open `src/main.tsx` and change the import to point to the new `App.tsx`:

    ```tsx
    // src/main.tsx
    import React from "react";
    import ReactDOM from "react-dom/client";
    import App from "./App"; // CHANGE THIS LINE
    import { ErrorBoundary } from "./components/common/ErrorBoundary"; // CHANGE THIS LINE
    import "./styles/index.css";

    // ... rest of the file
    ```

6.  **Delete** the now-empty `src/legacy_App.tsx` file.

**Verification:** Run `npm run dev`. The entire application should be running from the new, clean, and organized file structure.

---

Congratulations! You have successfully refactored your application, making it far more scalable and maintainable for all the future features planned in `working.md`.
