import React, { useState, useRef, useEffect } from 'react';
import { newAppIconBase64 } from '../../utils/constants';
import { baseTasks } from '../../utils/constants';
import { Icons } from '../../assets/icons';
import type { CustomWorkflow } from '../../types';

interface WorkflowControlsProps {
    onStart: () => void;
    loading: boolean;
    selectedTask: string;
    setSelectedTask: React.Dispatch<React.SetStateAction<string>>;
    goal: string;
    setGoal: React.Dispatch<React.SetStateAction<string>>;
    customWorkflows: CustomWorkflow[];
    onDeleteWorkflow: (workflowId: string) => void;
}

export const WorkflowControls = ({ 
    onStart, 
    loading, 
    selectedTask, 
    setSelectedTask, 
    goal, 
    setGoal, 
    customWorkflows, 
    onDeleteWorkflow 
}: WorkflowControlsProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const dropdownRef = useRef<HTMLDivElement>(null);
    const [goalError, setGoalError] = useState('');

    const allTasks = [...baseTasks, ...customWorkflows.map(w => ({...w, icon: Icons.ClipboardList }))];
    const selectedTaskData = allTasks.find(task => task.id === selectedTask);
    const selectedTaskName = selectedTaskData?.name || 'Select a Task';
    const SelectedTaskIcon = selectedTaskData?.icon;

    const filteredBaseTasks = baseTasks.filter(task => task.name.toLowerCase().includes(searchTerm.toLowerCase()));
    const filteredCustomWorkflows = customWorkflows.filter(w => w.name.toLowerCase().includes(searchTerm.toLowerCase()));

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) setIsOpen(false);
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelectTask = (taskId: string) => {
        setSelectedTask(taskId);
        setIsOpen(false);
        setSearchTerm('');
    };
    
    const handleDelete = (e: React.MouseEvent, workflowId: string) => {
        e.stopPropagation();
        if (window.confirm('Are you sure you want to delete this workflow?')) onDeleteWorkflow(workflowId);
    };

    const handleGoalBlur = () => setGoalError(!goal.trim() ? 'A goal, inquiry, or description is required.' : '');
    const handleGoalChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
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
                            <span className="flex items-center gap-2">{SelectedTaskIcon && <SelectedTaskIcon />} <span className="truncate">{selectedTaskName}</span></span>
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
