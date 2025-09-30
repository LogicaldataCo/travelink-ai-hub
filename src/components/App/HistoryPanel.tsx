// @ts-nocheck
import React from 'react';
import { Icons } from '../../assets/icons';
import { baseTasks } from '../../utils/constants';

interface HistoryItem {
    goal: string;
    selectedTask: string;
    output: string;
    generatedImage?: string;
    agentOutputs?: { [key: string]: string };
    customWorkflowName?: string;
}

interface HistoryPanelProps {
    history: HistoryItem[];
    onSelect: (item: HistoryItem, index: number) => void;
    onClear: () => void;
    selectedHistoryIndex: number | null;
}

const HistoryPanel: React.FC<HistoryPanelProps> = ({ history, onSelect, onClear, selectedHistoryIndex }) => {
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

export default HistoryPanel;
