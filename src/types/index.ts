// Core TypeScript types and interfaces for the application.

export interface HistoryItem {
    goal: string;
    selectedTask: string;
    output: string;
    generatedImage?: string;
    agentOutputs?: { [key: string]: string };
    customWorkflowName?: string;
}

export interface CustomWorkflow {
    id: string;
    name: string;
    tasks: Array<{ 
        taskId: string;
        mappings: { [key: string]: { type: string; fromTaskId?: string } };
    }>;
}

export interface ErrorBoundaryProps {
    children: React.ReactNode;
}

export interface ErrorBoundaryState {
    hasError: boolean;
    error: Error | null;
    errorInfo: React.ErrorInfo | null;
}
