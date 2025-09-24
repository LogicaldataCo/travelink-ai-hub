# Working Plan: The Path to a Scalable AI Hub

This document outlines the step-by-step tasks required to evolve the Travelink AI Hub from its current prototype into a scalable, production-grade application. It synthesizes the vision, architecture, and feature requirements from all strategic planning documents.

---

### Phase 1: Foundation & Codebase Migration

**Goal:** Transition from a single-file prototype to a professional, scalable monorepo structure with a modern frontend framework.

-   **Project Setup:**
    -   [ ] Initialize a new monorepo (e.g., using Turborepo or npm workspaces) to house both the frontend and backend projects.

-   **Frontend Migration (Next.js):**
    -   [ ] Create a new **Next.js (App Router)** application within the monorepo for the frontend.
    -   [ ] Configure the Next.js app with **TypeScript, Tailwind CSS, ESLint, and Prettier**.
    -   [ ] Migrate all existing React components from `index.tsx` into the new Next.js `src/components/` directory, refactoring them for the new structure.
    -   [ ] Re-create the main application UI using Next.js's file-based routing (`app/page.tsx`, layouts, etc.).
    -   [ ] Integrate **shadcn/ui** and begin systematically replacing basic HTML elements with corresponding `shadcn` components (e.g., `Button`, `Card`, `Input`, `Dialog`) for a consistent and professional look.

-   **State & Data Management:**
    -   [ ] Install **Zustand** and create a global store for managing client-side UI state (e.g., theme, sidebar visibility).
    -   [ ] Install **TanStack Query (React Query)** to handle all server-side state.
    -   [ ] Refactor the existing Gemini API calls into custom hooks (`useQuery` for fetching, `useMutation` for actions) to manage data fetching, caching, and server state synchronization efficiently.

### Phase 2: Backend & Database Implementation

**Goal:** Build a secure, scalable backend and database to manage users, data, and API interactions.

-   **Database Setup (Supabase):**
    -   [ ] Create a new **Supabase** project.
    -   [ ] Design and implement the initial database schema, including tables for `users`, `workspaces`, `workflows`, and `history_runs`.
    -   [ ] Enable the **`pgvector`** extension within Supabase to prepare for future semantic search capabilities.

-   **Backend Development (Python/FastAPI):**
    -   [ ] Initialize a new **Python FastAPI** project within the monorepo for the backend.
    -   [ ] Implement user authentication and authorization using **Supabase Auth**. This includes creating endpoints for user sign-up, login, logout, and session management.
    -   [ ] Create a secure backend endpoint to act as a proxy for all calls to the **Google Gemini API**. The `API_KEY` must be stored securely as a server-side environment variable and never be exposed to the client.
    -   [ ] Develop CRUD (Create, Read, Update, Delete) API endpoints for managing users' custom workflows and for saving task history to the database.

### Phase 3: Core Feature Development

**Goal:** Build out the essential user-facing pages and enhance the core workflow creation experience.

-   **Application Shell & Pages:**
    -   [ ] Build the main application layout, including a persistent header and a collapsible sidebar, using Next.js Layouts.
    -   [ ] Create the primary application pages as defined in the `Recommendation.md`:
        -   [ ] `/dashboard`: An overview page with usage stats and recent activity.
        -   [ ] `/templates`: A searchable library of pre-built workflows.
        -   [ ] `/history`: A detailed, filterable log of all past task runs.
        -   [ ] `/settings`: Pages for managing user profiles, team members, and billing information.

-   **Upgrade the Workflow Builder:**
    -   [ ] Replace the current proof-of-concept workflow builder with **React Flow**.
    -   [ ] Design and implement custom nodes for each AI agent, complete with input/output sockets.
    -   [ ] Develop the logic for saving, loading, and executing workflows defined in the React Flow canvas via the backend API.
    -   [ ] Integrate **Framer Motion** to add fluid animations for dragging, dropping, and connecting nodes.

### Phase 4: Advanced Features & User Experience Polish

**Goal:** Introduce market-differentiating features and integrations that deliver an exceptional user experience.

-   **Intelligent AI Features:**
    -   [ ] Implement the **"Brand Voice & Knowledge Base"** feature, allowing users to upload documents (to Supabase Storage) that the backend can use for Retrieval-Augmented Generation (RAG).
    -   [ ] Develop an interactive output editor using **Tiptap**, enabling users to highlight AI-generated text and issue follow-up commands (e.g., "rephrase," "make this shorter").
    -   [ ] Implement a **task queuing system** (e.g., using Celery with Redis, or Supabase Edge Functions) on the backend to robustly handle long-running AI workflows without timeouts.
    -   [ ] Build the **scheduled workflows** feature, allowing users to run tasks on a recurring basis (e.g., daily, weekly).

-   **Visuals & Integrations:**
    -   [ ] Integrate **Tremor** to build data visualization components for the dashboard.
    -   [ ] Begin developing third-party integrations (e.g., Google Drive, Slack, WordPress), building the UI in the settings page to manage API key connections securely.

### Phase 5: Deployment & Production Readiness

**Goal:** Establish a professional, automated deployment pipeline and ensure the application is robust, tested, and secure.

-   **Containerization & DevOps:**
    -   [ ] Create a `Dockerfile` for the FastAPI backend application to ensure consistent deployment environments.
    -   [ ] Set up a **GitHub Actions CI/CD pipeline**.

-   **Continuous Integration (CI):**
    -   [ ] Configure the pipeline to automatically run linters, type-checking, and automated tests on every pull request to maintain code quality.

-   **Continuous Deployment (CD):**
    -   [ ] Configure the pipeline to automatically deploy the Next.js frontend to **Vercel** upon a successful merge to the `main` branch.
    -   [ ] Configure the pipeline to automatically build the Docker image and deploy the FastAPI backend to **Render** upon a successful merge to the `main` branch.

-   **Testing & Quality Assurance:**
    -   [ ] Write comprehensive unit and integration tests for both the frontend and backend.
    -   [ ] Implement an end-to-end testing suite using a framework like **Playwright** or **Cypress** to simulate user flows and catch regressions.
    -   [ ] Conduct final performance, security, and scalability audits before the official launch.
