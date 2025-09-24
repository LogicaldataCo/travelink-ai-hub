// @ts-nocheck
// This is the legacy single-file application.
// The code below will be migrated to the new file structure as indicated by the comments.
// For now, it is imported by `src/main.tsx` to keep the application running during the transition.

// MIGRATE TO: individual imports in relevant files (e.g., `src/App.tsx`, `src/components/App/WorkflowControls.tsx`)
// --- 1. IMPORTS ---
import React, { useState, useEffect, useCallback, useRef, useLayoutEffect } from 'react';
import { marked } from "marked";
import { callAIAgent, generateLogoImage, getPlaceholdersFromPrompt } from './api/gemini';

// MIGRATE TO: src/types/index.ts
// --- 2. CORE TYPES ---
interface HistoryItem {
    goal: string;
    selectedTask: string;
    output: string;
    generatedImage?: string;
    agentOutputs?: { [key: string]: string };
    customWorkflowName?: string;
}

interface CustomWorkflow {
    id: string;
    name: string;
    tasks: Array<{ 
        taskId: string;
        mappings: { [key: string]: { type: string; fromTaskId?: string } };
    }>;
}

interface ErrorBoundaryProps {
    children: React.ReactNode;
}

interface ErrorBoundaryState {
    hasError: boolean;
    error: Error | null;
    errorInfo: React.ErrorInfo | null;
}

// MIGRATE TO: src/utils/prompts.ts & src/utils/constants.ts
// --- 3. CONFIGURATION & STATIC DATA ---
const newAppIconBase64 = `data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJncmFkMSIgeDE9IjAlIiB5MT0iMCUiIHgyPSIxMDAlIiB5Mj0iMTAwJSI+PHN0b3Agb2Zmc2V0PSIwJSIgc3R5bGU9InN0b3AtY29sb3I6cmdiKDAsMTIzLDI1NSk7c3RvcC1vcGFjaXR5OjEiIC8+PHN0b3Agb2Zmc2V0PSIxMDAlIiBzdHlsZT0ic3RvcC1jb2xvcjpyZ2IoMCwyMTIsMjU1KTtzdG9wLW9wYWNpdHk6MSIgLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgcng9IjIwIiByeT0iMjAiIGZpbGw9InVybCgjZ3JhZDEpIi8+PHBhdGggZD0iTSAyNSw3NSA0MCw0MCA3NSwyNSA2MCw2MCBaIiBmaWxsPSJub25lIiBzdHJva2U9IiNGRkZGRkYiIHN0cm9rZS11aWR0aD0iNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PGNpcmNsZSBjeD0iMjUiIGN5PSI3NSIgcj0iNSIgZmlsbD0id2hpdGUiLz48Y2lyY2xlIGN4PSI0MCIgY3k9IjQwIiByPSI0IiBmaWxsPSJ3aWRlIi8+PGNpcmNsZSBjeD0iNzUiIGN5PSIyNSIgcj0iNSIgZmlsbD0id2hpdGUiLz48Y2lyY2xlIGN4PSI2MCIgY3k9IjYwIiByPSIzIiBmaWxsPSJ3aGl0ZSIvPjxwYXRoIGQ9Ik0gNDAsNDAgQyA1MCw1MCA1MCw1MCA2MCw2MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtZGFzaGFycmF5PSIzIi8+PC9zdmc+`;

const agentActions = {
    dataAnalyst: "Analyzing data...",
    marketingStrategist: "Formulating strategy...",
    travelSpecialist: "Designing itinerary...",
    seoExpert: "Optimizing for search...",
    paidMediaSpecialist: "Preparing ad campaigns...",
    contentWriter: "Writing content...",
    socialMediaManager: "Creating social posts...",
    logoDesigner: "Designing your logo...",
    freestylePrompt: "Thinking creatively...",
    customerService: "Preparing a response..."
};

// MIGRATE TO: src/assets/icons.tsx
// --- 5. SVG ICONS ---
const Icons = {
    Check: ({ className = '' }) => <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${className}`} viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>,
    Spinner: () => <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>,
    Pending: () => <div className="h-2.5 w-2.5 bg-muted rounded-full border border-muted-foreground/50"></div>,
    Trash: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>,
    Copy: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>,
    Clear: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>,
    ChevronRight: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" /></svg>,
    ChevronDown: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" /></svg>,
    Error: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>,
    Sun: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>,
    Moon: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>,
    Download: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>,
    GoogleDocs: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-[#4285F4]" viewBox="0 0 24 24" fill="currentColor"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zM16 18H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/></svg>,
    Search: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>,
    PlusCircle: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
    ClipboardList: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>,
    Campaign: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c.262.112.538.112.8 0 2.13-1.01 4.39-1.01 6.52 0v5.714c0 .86-.445 1.65-.96 2.083L14.25 14.5M19 15.188l-4.75-2.688m-4.75 2.688L5 12.5M19 15.188V18a2.25 2.25 0 01-2.25 2.25H7.25A2.25 2.25 0 015 18v-2.812" /></svg>,
    Freestyle: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.898 20.562L16.25 22.5l-.648-1.938a3.375 3.375 0 00-2.684-2.684L11.25 18l1.938-.648a3.375 3.375 0 002.684-2.684L16.25 13.5l.648 1.938a3.375 3.375 0 002.684 2.684L21.5 18l-1.938.648a3.375 3.375 0 00-2.684 2.684z" /></svg>,
    Logo: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15.042 21.672L13.684 16.6m0 0l-2.51 2.225.569-9.47 5.227 7.917-3.286-.672zm-7.518-.267A8.25 8.25 0 1120.25 10.5M8.288 14.212A5.25 5.25 0 1117.25 10.5" /></svg>,
    Data: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" /></svg>,
    Marketing: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.73-.664 1.193-.816l-2.496 3.03z M11.42 15.17l-3.03 2.496c-.383.317-.664.73-.816 1.193l3.03-2.496z M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
    Travel: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12.75 3.03v.568c0 .334.148.65.405.864l1.068.89c.442.369.535 1.01.216 1.49l-.51.766a2.25 2.25 0 01-1.161.886l-.143.048a1.125 1.125 0 00-.926.926l-.048.143a2.25 2.25 0 01-.886 1.161l-.766.51c-.48.319-1.121.226-1.49-.216l-.89-1.068a1.125 1.125 0 00-.864-.405v-.568c0-.621.504-1.125 1.125-1.125h3.375c.621 0 1.125.504 1.125 1.125z" /><path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9 9 0 100-18 9 9 0 000 18z" /></svg>,
    SEO: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" /></svg>,
    PaidMedia: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.75A.75.75 0 013 4.5h.75m0 0H21m-9 12.75h9M12 4.5h9" /><path strokeLinecap="round" strokeLinejoin="round" d="M12 12.75V15m0 0V18m0-2.25H9.75m2.25 0H12m2.25-2.25V15m0 0V18m0-2.25H12m2.25 0h2.25M12 4.5v2.25m0 0V9m0-2.25H9.75M12 6.75H12m2.25-2.25v2.25m0 0V9m0-2.25H12m2.25 0h2.25" /></svg>,
    Content: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" /></svg>,
    Social: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.186 2.25 2.25 0 00-3.933 2.186z" /></svg>,
    CustomerService: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.006 3 12c0 2.252.788 4.33 2.096 5.999L4.5 21l3.75-1.5c.836.361 1.753.563 2.75.563zM15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>,
    Goal: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12" /></svg>,
    GripVertical: () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M5 4a1 1 0 112 0 1 1 0 01-2 0zM5 10a1 1 0 112 0 1 1 0 01-2 0zM5 16a1 1 0 112 0 1 1 0 01-2 0zM11 4a1 1 0 112 0 1 1 0 01-2 0zM11 10a1 1 0 112 0 1 1 0 01-2 0zM11 16a1 1 0 112 0 1 1 0 01-2 0z" /></svg>,
};

// MIGRATE TO: src/utils/constants.ts
const baseTasks = [
    { id: 'newWorkflow', name: 'Create Custom Workflow', icon: Icons.PlusCircle, isAction: true },
    { id: 'fullCampaign', name: 'Full Marketing Campaign', icon: Icons.Campaign },
    { id: 'freestylePrompt', name: 'Freestyle Prompt', icon: Icons.Freestyle },
    { id: 'logoDesigner', name: 'Logo Designer', icon: Icons.Logo },
    { id: 'dataAnalyst', name: 'Data Analyst', icon: Icons.Data },
    { id: 'marketingStrategist', name: 'Marketing Strategist', icon: Icons.Marketing },
    { id: 'travelSpecialist', name: 'Travel Specialist', icon: Icons.Travel },
    { id: 'seoExpert', name: 'SEO Expert', icon: Icons.SEO },
    { id: 'paidMediaSpecialist', name: 'Paid Media Specialist', icon: Icons.PaidMedia },
    { id: 'contentWriter', name: 'Content Writer', icon: Icons.Content },
    { id: 'socialMediaManager', name: 'Social Media Manager', icon: Icons.Social },
    { id: 'customerService', name: 'Customer Service', icon: Icons.CustomerService },
];

const workflowOrder = [
    'dataAnalyst', 'marketingStrategist', 'travelSpecialist', 'seoExpert',
    'paidMediaSpecialist', 'contentWriter', 'socialMediaManager'
];


// MIGRATE TO: src/hooks/useLocalStorage.ts and src/hooks/useTheme.ts
// --- 6. UTILITY HOOKS ---
const useLocalStorage = <T,>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] => {
    const [storedValue, setStoredValue] = useState<T>(() => {
        try {
            const item = window.localStorage.getItem(key);
            return item ? JSON.parse(item) : initialValue;
        } catch (error) {
            console.error(`Error reading localStorage key “${key}”:`, error);
            return initialValue;
        }
    });

    useEffect(() => {
        try {
            window.localStorage.setItem(key, JSON.stringify(storedValue));
        } catch (error) {
            console.error(`Error setting localStorage key “${key}”:`, error);
        }
    }, [key, storedValue]);

    return [storedValue, setStoredValue];
};

const useTheme = (): [string, React.Dispatch<React.SetStateAction<string>>] => {
    const [theme, setTheme] = useLocalStorage('theme', 'dark');
    useEffect(() => {
        document.documentElement.className = theme;
    }, [theme]);
    return [theme, setTheme];
};

// MIGRATE TO: individual component files in `src/components/`
// e.g., src/components/common/ErrorBoundary.tsx, src/components/layout/Header.tsx, etc.
// --- 7. UI COMPONENTS ---
class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
    constructor(props: ErrorBoundaryProps) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }

    static getDerivedStateFromError(error: Error): ErrorBoundaryState {
        return { hasError: true, error: error, errorInfo: null };
    }

    componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
        this.setState({ errorInfo: errorInfo });
        console.error("Uncaught error in component tree:", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen flex items-center justify-center p-4 bg-secondary">
                    <div className="w-full max-w-2xl text-center p-8 rounded-lg bg-card border border-border shadow-2xl">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 mb-4"><Icons.Error /></div>
                        <h1 className="text-3xl font-bold text-destructive">Oops! Something went wrong.</h1>
                        <p className="mt-4 text-muted-foreground text-lg">An unexpected error occurred in the application.</p>
                        <p className="mt-1 text-muted-foreground">Please try refreshing the page. If the problem persists, contact our support team.</p>
                        <button onClick={() => window.location.reload()} className="mt-8 bg-primary text-primary-foreground font-bold py-3 px-8 rounded-md hover:bg-primary/90 transition-colors text-lg">Refresh Page</button>
                        {this.state.error && (
                            <details className="mt-8 text-left bg-secondary p-4 rounded-lg border border-border">
                                <summary className="cursor-pointer text-muted-foreground font-medium">View Error Details</summary>
                                <pre className="mt-3 text-xs text-destructive bg-background/50 p-3 rounded-md overflow-auto whitespace-pre-wrap">
                                    <code>{this.state.error.toString()}{this.state.errorInfo && `\n\n${this.state.errorInfo.componentStack}`}</code>
                                </pre>
                            </details>
                        )}
                    </div>
                </div>
            );
        }
        return this.props.children;
    }
}

const ThemeToggle = ({ theme, setTheme }) => {
    const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark');
    return (
        <button onClick={toggleTheme} className="p-2 rounded-full bg-secondary hover:bg-accent text-foreground transition-colors" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
            {theme === 'dark' ? <Icons.Sun /> : <Icons.Moon />}
        </button>
    );
};

const Header = ({ theme, setTheme }) => (
    <header className="py-4 px-4 sm:px-6 lg:px-8 border-b border-border/80 sticky top-0 bg-background/80 backdrop-blur-lg z-20 shadow-sm">
        <div className="max-w-8xl mx-auto flex justify-between items-center">
             <div className="flex items-center">
                 <img src={newAppIconBase64} alt="Travelink AI HUB Logo" className="h-9 w-9" />
                 <span className="ml-3 text-xl font-semibold tracking-tight">Travelink AI Hub</span>
            </div>
            <ThemeToggle theme={theme} setTheme={setTheme} />
        </div>
    </header>
);

const ProgressIndicator = ({ currentAgent, completedAgents, workflow }) => {
    const agentList = workflow?.tasks?.map(t => t.taskId) || workflowOrder;
    return (
        <div className="mb-6 p-4 rounded-lg bg-secondary/50 border border-border/50 animate-fade-in">
            <h3 className="text-md font-semibold text-card-foreground mb-4">Campaign Progress</h3>
            <ul className="space-y-0">
                {agentList.map((agentId, index) => {
                    const agentName = baseTasks.find(t => t.id === agentId)?.name || agentId;
                    const isCompleted = completedAgents.has(agentId);
                    const isInProgress = currentAgent === agentId;
                    
                    let StatusIcon, statusColor, statusText;

                    if (isCompleted) {
                        StatusIcon = Icons.Check;
                        statusColor = 'text-green-500';
                        statusText = 'Completed';
                    } else if (isInProgress) {
                        StatusIcon = Icons.Spinner;
                        statusColor = 'text-blue-400';
                        statusText = 'In Progress...';
                    } else {
                        StatusIcon = Icons.Pending;
                        statusColor = 'text-muted-foreground';
                        statusText = 'Pending';
                    }

                    return (
                        <li key={agentId} className="flex items-start">
                            <div className="flex flex-col items-center mr-4 h-full">
                                <div className={`flex items-center justify-center h-8 w-8 rounded-full transition-colors ${isCompleted ? 'bg-green-500/10' : isInProgress ? 'bg-blue-500/10' : 'bg-muted'}`}>
                                    <div className={statusColor}><StatusIcon/></div>
                                </div>
                                {index < agentList.length - 1 && <div className={`w-0.5 grow transition-colors ${isCompleted ? 'bg-green-500' : 'bg-border'}`}></div>}
                            </div>
                            <div className="pt-1">
                                <p className="font-medium text-card-foreground">{agentName}</p>
                                <p className={`text-sm ${statusColor}`}>{statusText}</p>
                            </div>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
};

const WorkflowControls = ({ onStart, loading, selectedTask, setSelectedTask, goal, setGoal, customWorkflows, onDeleteWorkflow }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const dropdownRef = useRef(null);
    const [goalError, setGoalError] = useState('');

    const allTasks = [...baseTasks, ...customWorkflows.map(w => ({...w, icon: Icons.ClipboardList }))];
    const selectedTaskData = allTasks.find(task => task.id === selectedTask);
    const selectedTaskName = selectedTaskData?.name || 'Select a Task';
    const SelectedTaskIcon = selectedTaskData?.icon;

    const filteredBaseTasks = baseTasks.filter(task => task.name.toLowerCase().includes(searchTerm.toLowerCase()));
    const filteredCustomWorkflows = customWorkflows.filter(w => w.name.toLowerCase().includes(searchTerm.toLowerCase()));

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) setIsOpen(false);
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelectTask = (taskId) => {
        setSelectedTask(taskId);
        setIsOpen(false);
        setSearchTerm('');
    };
    
    const handleDelete = (e, workflowId) => {
        e.stopPropagation();
        if (window.confirm('Are you sure you want to delete this workflow?')) onDeleteWorkflow(workflowId);
    };

    const handleGoalBlur = () => setGoalError(!goal.trim() ? 'A goal, inquiry, or description is required.' : '');
    const handleGoalChange = (e) => {
        setGoal(e.target.value);
        if (goalError && e.target.value.trim()) setGoalError('');
    };

    return (
        <div className="bg-card p-6 rounded-xl border border-border/80 shadow-lg animate-fade-in-up">
             <div className="flex items-center mb-6">
                <img src={newAppIconBase64} alt="Travelink AI HUB Icon" className="h-10 w-10 mr-4 rounded-lg" />
                <div>
                    <h1 className="text-xl font-bold text-foreground">AI Marketing Team</h1>
                    <p className="text-sm text-muted-foreground">Automate your campaign workflow</p>
                </div>
            </div>
            <div className="space-y-6">
                <div>
                    <label id="task-label" className="block text-sm font-medium text-muted-foreground mb-1.5">Select Task</label>
                     <div className="relative" ref={dropdownRef}>
                        <button type="button" onClick={() => setIsOpen(!isOpen)} disabled={loading} className="w-full bg-background border border-input rounded-md p-2.5 text-foreground text-left flex justify-between items-center focus:ring-2 focus:ring-ring focus:border-ring transition-all duration-200 disabled:bg-muted disabled:cursor-not-allowed" aria-haspopup="listbox" aria-expanded={isOpen} aria-labelledby="task-label">
                            <span className="flex items-center gap-2"><SelectedTaskIcon /> <span className="truncate">{selectedTaskName}</span></span>
                            <div className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}><Icons.ChevronDown /></div>
                        </button>
                        {isOpen && (
                            <div className="absolute z-30 mt-1 w-full bg-popover border border-border rounded-md shadow-lg p-2">
                                <div className="relative mb-2">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><Icons.Search /></div>
                                    <input type="text" placeholder="Find a task..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full bg-background border border-input rounded-md pl-9 pr-3 py-2 text-sm text-foreground focus:ring-2 focus:ring-ring" autoFocus />
                                </div>
                                <ul className="max-h-56 overflow-y-auto custom-scrollbar" role="listbox" aria-labelledby="task-label">
                                     {filteredBaseTasks.map(task => (
                                        <li key={task.id}><button type="button" onClick={() => handleSelectTask(task.id)} className={`w-full text-left px-2 py-1.5 text-sm hover:bg-accent rounded-md transition-colors flex justify-between items-center group ${selectedTask === task.id ? 'bg-accent text-accent-foreground' : ''}`} role="option" aria-selected={selectedTask === task.id}><span className="flex items-center gap-2">{task.icon && <task.icon />}<span>{task.name}</span></span>{selectedTask === task.id && <Icons.Check />}</button></li>
                                    ))}
                                    {customWorkflows.length > 0 && filteredBaseTasks.length > 0 && <div className="h-px bg-border my-2"></div>}
                                     {filteredCustomWorkflows.map(task => (
                                        <li key={task.id}><button type="button" onClick={() => handleSelectTask(task.id)} className={`w-full text-left px-2 py-1.5 text-sm hover:bg-accent rounded-md transition-colors flex justify-between items-center group ${selectedTask === task.id ? 'bg-accent text-accent-foreground' : ''}`} role="option" aria-selected={selectedTask === task.id}><span className="flex items-center gap-2"><Icons.ClipboardList/><span>{task.name}</span></span><span className="flex items-center">{selectedTask === task.id && <Icons.Check className="mr-2"/>}<span onClick={(e) => handleDelete(e, task.id)} className="p-1 rounded hover:bg-destructive/20 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"><Icons.Trash/></span></span></button></li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
                <div>
                    <label htmlFor="goal" className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-2"><Icons.Goal /><span>{selectedTask === 'logoDesigner' ? 'Logo Description' : selectedTask === 'freestylePrompt' ? 'Your Prompt' : 'Business Goal or Inquiry'}</span></label>
                    <textarea id="goal" value={goal} onChange={handleGoalChange} onBlur={handleGoalBlur} placeholder={selectedTask === 'logoDesigner' ? "e.g., A minimalist logo showing a paper plane..." : selectedTask === 'freestylePrompt' ? "e.g., Explain quantum computing in simple terms." : "e.g., 'Increase bookings for wine tours in Q3.'"} className={`w-full bg-background border rounded-lg p-3 text-foreground h-28 resize-none focus:ring-2 transition-all duration-200 focus:bg-secondary/20 ${goalError ? 'border-destructive ring-destructive/50 focus:border-destructive' : 'border-input focus:ring-ring focus:border-ring'}`} disabled={loading} aria-invalid={!!goalError} aria-describedby={goalError ? 'goal-error-message' : undefined}></textarea>
                    {goalError && <p id="goal-error-message" className="text-sm text-destructive mt-1.5">{goalError}</p>}
                </div>
                <button onClick={onStart} disabled={loading || !goal.trim() || !selectedTask || selectedTask === 'newWorkflow'} className="w-full bg-gradient-to-br from-[hsl(var(--primary-gradient-start))] to-[hsl(var(--primary-gradient-end))] text-primary-foreground font-semibold py-3 px-4 rounded-md disabled:bg-muted disabled:from-muted disabled:to-muted disabled:text-muted-foreground disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center group shadow-md hover:shadow-xl focus:ring-4 focus:ring-primary/40 focus:outline-none transform hover:-translate-y-0.5 active:translate-y-0">
                    {loading ? (<><Icons.Spinner /><span className="ml-2">Processing...</span></>) : (<><span>Start Task</span><div className="ml-1.5 transform transition-transform duration-200 group-hover:translate-x-1"><Icons.ChevronRight/></div></>)}
                </button>
            </div>
        </div>
    );
};

const OutputPlaceholder = ({ onSuggestionClick }) => {
    const suggestions = [ "Develop a campaign for a luxury wine tour in Kakheti.", "Generate social media content for a 3-day hiking trip in Svaneti.", "Analyze the target audience for budget-friendly cultural tours." ];
    return (
        <div className="flex-grow flex flex-col items-center justify-center text-center text-muted-foreground p-8 animate-fade-in-up">
            <div className="relative mb-6">
                <div className="absolute -inset-2 bg-gradient-to-br from-primary to-primary-gradient-end rounded-3xl blur-lg opacity-25"></div>
                <img src={newAppIconBase64} alt="Travelink AI HUB Logo" className="h-24 w-24 relative" />
            </div>
            <h2 className="text-3xl font-bold text-foreground">Welcome to your AI Marketing Hub</h2>
            <p className="mt-3 max-w-xl text-lg">Your automated team is ready. Select a task, describe your goal, and let our AI agents handle the rest.</p>
            <div className="mt-8 w-full max-w-xl">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Try a suggestion</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {suggestions.slice(0, 2).map((s, i) => (
                        <button key={i} onClick={() => onSuggestionClick(s)} className="p-3 bg-secondary/80 rounded-lg text-left text-sm hover:bg-accent transition-colors text-foreground sm:text-left">
                            {s}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

const OutputDisplay = ({ output, generatedImage, loading, currentAgent, completedAgents, selectedTask, agentOutputs, onClear, customWorkflows, onSuggestionClick }) => {
    const [isCopied, setIsCopied] = useState(false);
    const [exportMenuOpen, setExportMenuOpen] = useState(false);
    const [gdocsMessage, setGdocsMessage] = useState('Export to Google Docs');
    
    const allTasks = [...baseTasks, ...customWorkflows];
    const currentTask = allTasks.find(t => t.id === selectedTask);
    const isWorkflow = currentTask && (currentTask.id === 'fullCampaign' || customWorkflows.some(w => w.id === currentTask.id));
    const agentActionText = agentActions[currentAgent as keyof typeof agentActions] || 'AI agents are working...';
    
    const exportMenuRef = useRef(null);
    const hasTextOutput = !!output;
    const hasImageOutput = !!generatedImage;

    const handleCopy = () => {
        if (!hasTextOutput) return;
        navigator.clipboard.writeText(output).then(() => {
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 2000);
        }).catch(err => alert('Failed to copy text.'));
    };

    const downloadFile = (dataUrl, filename) => {
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    const handleDownloadImage = () => hasImageOutput && downloadFile(generatedImage, 'travelink-ai-hub-logo.png');
    
    const downloadMarkdown = (content, filename) => {
        if (!content) return;
        const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        downloadFile(url, filename);
        URL.revokeObjectURL(url);
    };

    const handleExportToGoogleDocs = () => {
        if (!hasTextOutput) return;
        navigator.clipboard.writeText(output).then(() => {
            window.open('https://docs.google.com/document/create', '_blank');
            setGdocsMessage('Copied! Paste in new tab.');
            setTimeout(() => setGdocsMessage('Export to Google Docs'), 3000);
        }).catch(() => {
            setGdocsMessage('Copy failed. Try again.');
            setTimeout(() => setGdocsMessage('Export to Google Docs'), 3000);
        });
        setExportMenuOpen(false);
    };

    const handleExport = (agentId = 'full') => {
        const safeAgentName = (baseTasks.find(t => t.id === agentId)?.name || agentId).replace(/\s+/g, '-');
        const taskName = (allTasks.find(t => t.id === selectedTask)?.name || selectedTask).replace(/\s+/g, '-');
        if (agentId === 'full') downloadMarkdown(output, `${taskName}-report.md`);
        else downloadMarkdown(agentOutputs[agentId], `${safeAgentName}-output.md`);
        setExportMenuOpen(false);
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (exportMenuRef.current && !exportMenuRef.current.contains(event.target)) setExportMenuOpen(false);
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="bg-card p-6 rounded-xl border border-border/80 min-h-[500px] flex flex-col relative shadow-lg">
            {!loading && (hasTextOutput || hasImageOutput) && (
                <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
                    {hasTextOutput && !hasImageOutput && (
                        <>
                            <button onClick={handleCopy} className="flex items-center gap-1.5 bg-secondary hover:bg-secondary/80 text-secondary-foreground px-3 py-1.5 rounded-md text-xs font-medium transition-colors" aria-label="Copy output to clipboard">{isCopied ? <Icons.Check /> : <Icons.Copy />}{isCopied ? 'Copied!' : 'Copy'}</button>
                             <div className="relative" ref={exportMenuRef}>
                                <button onClick={() => setExportMenuOpen(prev => !prev)} className="flex items-center gap-1.5 bg-secondary hover:bg-secondary/80 text-secondary-foreground px-3 py-1.5 rounded-md text-xs font-medium transition-colors" aria-label="Export options"><Icons.Download />Export</button>
                                {exportMenuOpen && (
                                    <div className="absolute top-full right-0 mt-2 w-56 bg-popover border border-border rounded-md shadow-lg py-1 z-20">
                                        <button onClick={handleExportToGoogleDocs} className="w-full text-left px-3 py-1.5 text-sm hover:bg-accent transition-colors flex items-center gap-2" aria-label="Export content to a new Google Doc"><Icons.GoogleDocs /><span>{gdocsMessage}</span></button>
                                        <div className="h-px bg-border my-1"></div>
                                        <button onClick={() => handleExport('full')} className="w-full text-left px-3 py-1.5 text-sm hover:bg-accent transition-colors flex items-center gap-2"><Icons.Download /><span>Export Full Report (.md)</span></button>
                                        {Object.keys(agentOutputs).length > 1 && (<>
                                            <div className="h-px bg-border my-1"></div>
                                            {Object.keys(agentOutputs).map(agentId => (<button key={agentId} onClick={() => handleExport(agentId)} className="w-full text-left px-3 py-1.5 text-sm hover:bg-accent transition-colors flex items-center gap-2"><Icons.Download /><span>Export {baseTasks.find(t => t.id === agentId)?.name}</span></button>))}
                                        </>)}
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                     {hasImageOutput && (<button onClick={handleDownloadImage} className="flex items-center gap-1.5 bg-secondary hover:bg-secondary/80 text-secondary-foreground px-3 py-1.5 rounded-md text-xs font-medium transition-colors" aria-label="Download generated image"><Icons.Download />Download</button>)}
                    <button onClick={onClear} className="flex items-center gap-1.5 bg-destructive/10 hover:bg-destructive/20 text-destructive px-3 py-1.5 rounded-md text-xs font-medium transition-colors" aria-label="Clear output"><Icons.Clear />Clear</button>
                </div>
            )}
            
            {isWorkflow && (loading || completedAgents.size > 0) && (<ProgressIndicator currentAgent={currentAgent} completedAgents={completedAgents} workflow={customWorkflows.find(w => w.id === selectedTask)} />)}
           
            {loading && !hasTextOutput && !hasImageOutput && (
                <div className="flex-grow flex flex-col items-center justify-center text-muted-foreground animate-fade-in"><div className="text-blue-400"><Icons.Spinner/></div><p className="mt-4 text-lg">AI agents are working...</p><p className="text-sm mt-1">{agentActionText}</p></div>
            )}
            
            {hasTextOutput && (<div className="flex-grow"><div className="prose max-w-none animate-fade-in" dangerouslySetInnerHTML={{ __html: marked.parse(output) }} aria-live="polite"></div></div>)}

            {hasImageOutput && (
                <div className="flex-grow flex items-center justify-center p-4 animate-fade-in"><img src={generatedImage} alt="Generated asset" className="max-w-full max-h-[400px] object-contain rounded-lg shadow-md border border-border" /></div>
            )}
            
            {!loading && !hasTextOutput && !hasImageOutput && (<OutputPlaceholder onSuggestionClick={onSuggestionClick} />)}
        </div>
    );
};

const HistoryPanel = ({ history, onSelect, onClear, selectedHistoryIndex }) => {
    const handleClearHistory = () => {
        if (window.confirm('Are you sure you want to clear all task history?')) onClear();
    };
    
    return (
        <div className="bg-card p-6 rounded-xl border border-border/80 shadow-lg animate-fade-in-up" style={{ animationDelay: '150ms' }}>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-foreground">Task History</h2>
                {history.length > 0 && (<button onClick={handleClearHistory} className="text-sm text-destructive hover:text-destructive/80 flex items-center gap-1 transition-colors"><Icons.Trash /> Clear</button>)}
            </div>
            {history.length === 0 ? (
                <p className="text-muted-foreground text-sm">No tasks run yet.</p>
            ) : (
                <ul className="space-y-2 max-h-56 overflow-y-auto pr-2 custom-scrollbar">
                    {history.map((item, index) => {
                        const isSelected = selectedHistoryIndex === index;
                        const TaskIcon = baseTasks.find(t => t.id === item.selectedTask)?.icon || Icons.ClipboardList;
                        const taskName = baseTasks.find(t => t.id === item.selectedTask)?.name || item.customWorkflowName || 'Custom Workflow';
                        return (
                             <li key={index} onClick={() => onSelect(item, index)} className={`p-3 bg-secondary/70 rounded-lg cursor-pointer hover:bg-accent transition-colors border-2 ${isSelected ? 'border-primary' : 'border-transparent'}`}>
                                <div className="font-semibold text-primary text-sm flex items-center gap-2"><TaskIcon /><span>{taskName}</span></div>
                                <p className="text-muted-foreground text-sm truncate mt-1">Goal: {item.goal}</p>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
};

const WorkflowBuilder = ({ onSave, onCancel, customWorkflows }) => {
    const [workflowName, setWorkflowName] = useState('');
    const [selectedTasks, setSelectedTasks] = useState<string[]>([]);
    const [mappings, setMappings] = useState<{ [key: string]: { [key: string]: { type: string, fromTaskId?: string } } }>({});
    const [nameError, setNameError] = useState('');
    const [taskError, setTaskError] = useState('');
    const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

    const canvasRef = useRef<HTMLDivElement>(null);
    const socketRefs = useRef(new Map());
    const [connections, setConnections] = useState([]);

    const availableTasks = baseTasks.filter(t => !t.isAction && t.id !== 'fullCampaign' && t.id !== 'logoDesigner' && t.id !== 'freestylePrompt' && t.id !== 'customerService');

    const updateConnections = useCallback(() => {
        if (!canvasRef.current) return;
        const newConnections = [];
        const canvasRect = canvasRef.current.getBoundingClientRect();

        for (const [targetTaskId, taskMappings] of Object.entries(mappings)) {
            for (const [placeholder, mapping] of Object.entries(taskMappings)) {
                if (mapping.type === 'taskOutput' && mapping.fromTaskId) {
                    const fromSocketId = `${mapping.fromTaskId}-output`;
                    const toSocketId = `${targetTaskId}-input-${placeholder}`;
                    
                    const fromEl = socketRefs.current.get(fromSocketId);
                    const toEl = socketRefs.current.get(toSocketId);

                    if (fromEl && toEl) {
                        const fromRect = fromEl.getBoundingClientRect();
                        const toRect = toEl.getBoundingClientRect();
                        
                        const start = { x: fromRect.left - canvasRect.left + fromRect.width / 2, y: fromRect.top - canvasRect.top + fromRect.height / 2 };
                        const end = { x: toRect.left - canvasRect.left + toRect.width / 2, y: toRect.top - canvasRect.top + toRect.height / 2 };
                        
                        const d = `M ${start.x} ${start.y} C ${start.x + 60} ${start.y}, ${end.x - 60} ${end.y}, ${end.x} ${end.y}`;
                        newConnections.push({ id: `${fromSocketId}-${toSocketId}`, d });
                    }
                }
            }
        }
        setConnections(newConnections);
    }, [mappings]);

    useLayoutEffect(() => {
        updateConnections();
        const observer = new ResizeObserver(updateConnections);
        if (canvasRef.current) observer.observe(canvasRef.current);
        return () => observer.disconnect();
    }, [selectedTasks, mappings, updateConnections]);

    const handleMappingChange = (taskId: string, placeholder: string, value: string) => {
        const [type, fromTaskId] = value.split(':');
        setMappings(prev => ({ ...prev, [taskId]: { ...(prev[taskId] || {}), [placeholder]: { type, ...(fromTaskId && { fromTaskId })}}}));
    };
    
    const setDefaultMappings = (taskId: string, currentTasks: string[]) => {
        const placeholders = getPlaceholdersFromPrompt(taskId);
        const currentIndex = currentTasks.indexOf(taskId);
        const previousTasks = currentTasks.slice(0, currentIndex);
        const newMappings: { [key: string]: {type: string; fromTaskId?: string} } = {};
        placeholders.forEach(placeholder => {
            const matchingPrevTask = [...previousTasks].reverse().find(prevId => prevId.toLowerCase().includes(placeholder.toLowerCase().replace('report','').replace('strategy','').replace('brief','').replace('itinerary','')));
            if (matchingPrevTask) newMappings[placeholder] = { type: 'taskOutput', fromTaskId: matchingPrevTask };
            else newMappings[placeholder] = { type: 'goal' };
        });
        setMappings(prev => ({ ...prev, [taskId]: newMappings }));
    };

    const addTask = (taskId: string) => {
        const newSelectedTasks = [...selectedTasks, taskId];
        setSelectedTasks(newSelectedTasks);
        setDefaultMappings(taskId, newSelectedTasks);
        if (taskError && newSelectedTasks.length >= 2) setTaskError('');
    };
    
    const removeTask = (indexToRemove: number) => {
        const removedTaskId = selectedTasks[indexToRemove];
        const newSelectedTasks = selectedTasks.filter((_, index) => index !== indexToRemove);
        setSelectedTasks(newSelectedTasks);

        const newMappings = { ...mappings };
        delete newMappings[removedTaskId];
        for (const taskId in newMappings) {
            for (const placeholder in newMappings[taskId]) {
                if (newMappings[taskId][placeholder].fromTaskId === removedTaskId) {
                    newMappings[taskId][placeholder] = { type: 'goal' };
                }
            }
        }
        setMappings(newMappings);
    };

    const handleDragStart = (e, index) => { e.dataTransfer.setData('text/plain', index.toString()); setDraggedIndex(index); };
    const handleDragOver = (e) => e.preventDefault();
    const handleDrop = (e, targetIndex) => {
        const sourceIndex = parseInt(e.dataTransfer.getData('text/plain'), 10);
        if (sourceIndex === targetIndex) return;
        const newTasks = [...selectedTasks];
        const [removed] = newTasks.splice(sourceIndex, 1);
        newTasks.splice(targetIndex, 0, removed);
        setSelectedTasks(newTasks);
    };
    const handleDragEnd = () => setDraggedIndex(null);

    const handleSave = () => {
        if (!workflowName.trim()) { setNameError('Workflow name is required.'); return; }
        if (selectedTasks.length < 2) { setTaskError('Please select at least two tasks for the workflow.'); return; }
        const workflowId = workflowName.trim().toLowerCase().replace(/\s+/g, '-');
        if (customWorkflows.some(w => w.id === workflowId) || baseTasks.some(t => t.id === workflowId)) { setNameError('A workflow or task with this name already exists.'); return; }
        const workflow = { id: workflowId, name: workflowName.trim(), tasks: selectedTasks.map(taskId => ({ taskId, mappings: mappings[taskId] || {} })) };
        onSave(workflow);
    };

    return (
        <div className="bg-card p-6 md:p-8 rounded-xl border border-border/80 shadow-lg animate-fade-in">
            <h2 className="text-2xl font-bold text-foreground mb-1">Create Custom Workflow</h2>
            <p className="text-muted-foreground mb-6">Visually chain AI agents to automate complex tasks. Drag to reorder.</p>
             <div>
                <label htmlFor="workflowName" className="block text-sm font-medium text-muted-foreground mb-1.5">Workflow Name</label>
                <input id="workflowName" type="text" value={workflowName} onChange={(e) => { setWorkflowName(e.target.value); if (nameError) setNameError(''); }} placeholder="e.g., 'New Product Launch Campaign'" className={`w-full max-w-lg bg-background border rounded-md p-2.5 text-foreground focus:ring-2 transition-all duration-200 ${nameError ? 'border-destructive ring-destructive/50 focus:border-destructive' : 'border-input focus:ring-ring focus:border-ring'}`} />
                {nameError && <p className="text-sm text-destructive mt-1.5">{nameError}</p>}
            </div>
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8">
                <div className="md:col-span-1 lg:col-span-1">
                    <h3 className="text-lg font-semibold text-foreground mb-3">Task Palette</h3>
                    <div className="grid grid-cols-1 gap-2">
                         {availableTasks.map(task => (
                            <button key={task.id} onClick={() => addTask(task.id)} className="flex w-full items-center gap-2 p-3 rounded-md border text-sm font-medium transition-all bg-secondary/50 hover:bg-accent border-border"><task.icon /><span>{task.name}</span></button>
                        ))}
                    </div>
                </div>
                <div className="md:col-span-2 lg:col-span-3">
                    <h3 className="text-lg font-semibold text-foreground mb-3">Workflow Canvas</h3>
                    <div ref={canvasRef} className="relative bg-secondary/30 min-h-[300px] rounded-lg border-2 border-dashed border-border p-4">
                        <svg className="absolute top-0 left-0 w-full h-full pointer-events-none z-0" style={{ strokeWidth: 2 }}>
                            {connections.map(c => <path key={c.id} d={c.d} className="stroke-primary/50 fill-none" />)}
                        </svg>
                        {selectedTasks.length === 0 && <p className="text-muted-foreground text-center py-20">Add tasks from the palette to begin building.</p>}
                        <div className="space-y-4 relative z-10">
                            {selectedTasks.map((taskId, index) => {
                                const task = baseTasks.find(t => t.id === taskId);
                                const placeholders = getPlaceholdersFromPrompt(taskId);
                                const previousTasks = selectedTasks.slice(0, index).map(id => baseTasks.find(t => t.id === id));
                                return (
                                    <div key={`${taskId}-${index}`} onDragOver={handleDragOver} onDrop={(e) => handleDrop(e, index)} draggable onDragStart={(e) => handleDragStart(e, index)} onDragEnd={handleDragEnd}
                                        className={`bg-card rounded-lg border border-border/80 shadow-md transition-all duration-300 ${draggedIndex === index ? 'opacity-30' : ''}`}>
                                        <div className="flex items-center justify-between p-3 border-b border-border">
                                            <div className="flex items-center gap-2">
                                                <div className="cursor-grab text-muted-foreground hover:text-foreground"><Icons.GripVertical /></div>
                                                <task.icon />
                                                <h4 className="font-semibold text-foreground">{task.name}</h4>
                                            </div>
                                            <button onClick={() => removeTask(index)} className="p-1 rounded-full hover:bg-destructive/10 text-muted-foreground hover:text-destructive"><Icons.Trash /></button>
                                        </div>
                                        <div className="p-4">
                                            {placeholders.map(placeholder => (
                                                <div key={placeholder} className="flex justify-between items-center py-2">
                                                     <div className="flex items-center gap-2">
                                                        <div ref={el => { socketRefs.current.set(`${taskId}-input-${placeholder}`, el); }} className="w-3 h-3 bg-background border-2 border-primary rounded-full"></div>
                                                        <label className="text-sm font-medium text-muted-foreground">Input: <code className="text-xs bg-muted text-foreground px-1 py-0.5 rounded">{`{${placeholder}}`}</code></label>
                                                    </div>
                                                    <select value={`${mappings[taskId]?.[placeholder]?.type || 'goal'}:${mappings[taskId]?.[placeholder]?.fromTaskId || ''}`} onChange={(e) => handleMappingChange(taskId, placeholder, e.target.value)} className="w-1/2 bg-background border border-input rounded-md p-1.5 text-xs text-foreground focus:ring-1 focus:ring-ring">
                                                        <option value="goal:">Use Main Business Goal</option>
                                                        {previousTasks.map(prevTask => (<option key={prevTask.id} value={`taskOutput:${prevTask.id}`}>Use Output from "{prevTask.name}"</option>))}
                                                    </select>
                                                </div>
                                            ))}
                                            {placeholders.length === 0 && <p className="text-xs text-muted-foreground">This task uses the main goal as input.</p>}
                                        </div>
                                         <div className="absolute top-1/2 -right-1.5 transform -translate-y-1/2">
                                            <div ref={el => { socketRefs.current.set(`${taskId}-output`, el); }} className="w-3 h-3 bg-background border-2 border-primary rounded-full"></div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                         {taskError && <p className="text-sm text-destructive text-center mt-4">{taskError}</p>}
                    </div>
                </div>
            </div>
            <div className="flex justify-end gap-4 mt-8 pt-6 border-t border-border">
                <button onClick={onCancel} className="bg-secondary text-secondary-foreground font-medium py-2 px-4 rounded-md hover:bg-accent transition-colors">Cancel</button>
                <button onClick={handleSave} className="bg-primary text-primary-foreground font-semibold py-2 px-6 rounded-md disabled:bg-muted disabled:text-muted-foreground transition-colors" disabled={selectedTasks.length < 2 || !workflowName.trim()}>Save Workflow</button>
            </div>
        </div>
    );
};


// MIGRATE TO: src/App.tsx
// --- 8. MAIN APP COMPONENT ---
const App = () => {
    const [theme, setTheme] = useTheme();
    const [goal, setGoal] = useState('');
    const [selectedTask, setSelectedTask] = useState('fullCampaign');
    const [output, setOutput] = useState('');
    const [generatedImage, setGeneratedImage] = useState('');
    const [loading, setLoading] = useState(false);
    const [currentAgent, setCurrentAgent] = useState<string | null>(null);
    const [completedAgents, setCompletedAgents] = useState(new Set());
    const [agentOutputs, setAgentOutputs] = useState({});
    const [selectedHistoryIndex, setSelectedHistoryIndex] = useState<number | null>(null);
    const [isBuildingWorkflow, setIsBuildingWorkflow] = useState(false);
    
    const [history, setHistory] = useLocalStorage<HistoryItem[]>('taskHistory', []);
    const [customWorkflows, setCustomWorkflows] = useLocalStorage<CustomWorkflow[]>('customWorkflows', []);

    const handleClearOutput = () => {
        setOutput('');
        setGeneratedImage('');
        setCurrentAgent(null);
        setCompletedAgents(new Set());
        setAgentOutputs({});
        setSelectedHistoryIndex(null);
    };

    const handleClearHistory = () => {
        setHistory([]);
        handleClearOutput();
    };

    const handleSelectHistory = (item: HistoryItem, index: number) => {
        setGoal(item.goal);
        setSelectedTask(item.selectedTask);
        setOutput(item.output);
        setGeneratedImage(item.generatedImage || '');
        setAgentOutputs(item.agentOutputs || {});
        setSelectedHistoryIndex(index);
        
        const isWorkflow = item.selectedTask === 'fullCampaign' || customWorkflows.some(w => w.id === item.selectedTask);
        if (isWorkflow) {
            const workflowTasks = customWorkflows.find(w => w.id === item.selectedTask)?.tasks?.map(t => t.taskId) || workflowOrder;
            setCompletedAgents(new Set(workflowTasks));
            setCurrentAgent(null);
        } else {
            setCurrentAgent(null);
            setCompletedAgents(new Set());
        }
    };
    
    const handleDeleteWorkflow = (workflowId: string) => {
        setCustomWorkflows(prev => prev.filter(w => w.id !== workflowId));
        if (selectedTask === workflowId) setSelectedTask('fullCampaign');
    };
    
    const handleSaveWorkflow = (workflow: CustomWorkflow) => {
        setCustomWorkflows(prev => [...prev.filter(w => w.id !== workflow.id), workflow]);
        setIsBuildingWorkflow(false);
        setSelectedTask(workflow.id);
    };

    const handleSuggestionClick = (suggestion: string) => {
        setGoal(suggestion);
        if (suggestion.toLowerCase().includes('campaign')) setSelectedTask('fullCampaign');
        else if (suggestion.toLowerCase().includes('social media')) setSelectedTask('socialMediaManager');
        else setSelectedTask('dataAnalyst');
    };

    const handleStart = useCallback(async () => {
        if (!goal.trim() || !selectedTask) return;
        setLoading(true);
        handleClearOutput();
        let finalOutput = '';
        let finalImage = '';
        const currentAgentOutputs: { [key: string]: string } = {};

        if (selectedTask === 'logoDesigner') {
            setCurrentAgent('logoDesigner');
            const result = await generateLogoImage(goal);
            if (result.startsWith('data:image')) {
                setGeneratedImage(result);
                finalImage = result;
            } else {
                setOutput(result);
                finalOutput = result;
            }
            setCurrentAgent(null);
        } else {
            const customWorkflow = customWorkflows.find(w => w.id === selectedTask);
            const taskSequence = customWorkflow ? customWorkflow.tasks : selectedTask === 'fullCampaign' ? workflowOrder.map(taskId => ({ taskId, mappings: {} })) : [{ taskId: selectedTask, mappings: {} }];

            for (const task of taskSequence) {
                const agentId = task.taskId;
                setCurrentAgent(agentId);
                const placeholders = getPlaceholdersFromPrompt(agentId);
                const currentAgentInputs: { [key: string]: string } = {};
                for (const placeholder of placeholders) {
                    const mapping = task.mappings?.[placeholder];
                    if (mapping?.type === 'taskOutput' && mapping.fromTaskId && currentAgentOutputs[mapping.fromTaskId]) {
                        currentAgentInputs[placeholder] = currentAgentOutputs[mapping.fromTaskId];
                    } else {
                        currentAgentInputs[placeholder] = goal;
                    }
                }
                const result = await callAIAgent(agentId, currentAgentInputs);
                currentAgentOutputs[agentId] = result;
                setAgentOutputs(prev => ({ ...prev, [agentId]: result }));
                const combinedOutput = Object.entries(currentAgentOutputs).map(([agent, content]) => `## ${baseTasks.find(t => t.id === agent)?.name || agent}\n\n${content}`).join('\n\n---\n\n');
                setOutput(combinedOutput);
                finalOutput = combinedOutput;
                setCompletedAgents(prev => new Set(prev).add(agentId));
            }
            setCurrentAgent(null);
        }
        const customWorkflowName = customWorkflows.find(w => w.id === selectedTask)?.name;
        setHistory(prev => [{ goal, selectedTask, output: finalOutput, generatedImage: finalImage, agentOutputs: currentAgentOutputs, customWorkflowName }, ...prev.slice(0, 49)]);
        setSelectedHistoryIndex(0);
        setLoading(false);
    }, [goal, selectedTask, customWorkflows, setHistory]);

    useEffect(() => {
        if (selectedTask === 'newWorkflow') {
            setIsBuildingWorkflow(true);
            setSelectedTask('fullCampaign');
        }
    }, [selectedTask]);

    return (
         <div className={`min-h-screen bg-background text-foreground transition-colors duration-300 font-sans`}>
            <Header theme={theme as string} setTheme={setTheme} />
            <main className="max-w-8xl mx-auto p-4 sm:p-6 lg:p-8">
                {isBuildingWorkflow ? (
                    <WorkflowBuilder onSave={handleSaveWorkflow} onCancel={() => setIsBuildingWorkflow(false)} customWorkflows={customWorkflows} />
                ) : (
                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
                        <div className="xl:col-span-1 flex flex-col gap-8 xl:sticky top-24">
                             <WorkflowControls onStart={handleStart} loading={loading} selectedTask={selectedTask} setSelectedTask={setSelectedTask} goal={goal} setGoal={setGoal} customWorkflows={customWorkflows} onDeleteWorkflow={handleDeleteWorkflow} />
                            <HistoryPanel history={history} onSelect={handleSelectHistory} onClear={handleClearHistory} selectedHistoryIndex={selectedHistoryIndex} />
                        </div>
                        <div className="xl:col-span-2">
                            <OutputDisplay output={output} generatedImage={generatedImage} loading={loading} currentAgent={currentAgent} completedAgents={completedAgents} selectedTask={selectedTask} agentOutputs={agentOutputs} onClear={handleClearOutput} customWorkflows={customWorkflows} onSuggestionClick={handleSuggestionClick} />
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

// REMOVED: The app entry point is now handled in `src/main.tsx`.
// --- 9. APP ENTRY POINT ---

export { App, ErrorBoundary };
