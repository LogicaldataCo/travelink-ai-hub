// @ts-nocheck
import React, { useState, useCallback, useLayoutEffect, useRef } from 'react';
import { Icons } from '../../assets/icons';
import { baseTasks } from '../../utils/constants';
import { getPlaceholdersFromPrompt } from '../../api/gemini';

interface CustomWorkflow {
    id: string;
    name: string;
    tasks: Array<{ 
        taskId: string;
        mappings: { [key: string]: { type: string; fromTaskId?: string } };
    }>;
}

interface WorkflowBuilderProps {
    onSave: (workflow: CustomWorkflow) => void;
    onCancel: () => void;
    customWorkflows: CustomWorkflow[];
}

const WorkflowBuilder: React.FC<WorkflowBuilderProps> = ({ onSave, onCancel, customWorkflows }) => {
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

    const handleDragStart = (e: React.DragEvent, index: number) => { 
        e.dataTransfer.setData('text/plain', index.toString()); 
        setDraggedIndex(index); 
    };
    
    const handleDragOver = (e: React.DragEvent) => e.preventDefault();
    
    const handleDrop = (e: React.DragEvent, targetIndex: number) => {
        const sourceIndex = parseInt(e.dataTransfer.getData('text/plain'), 10);
        if (sourceIndex === targetIndex) return;
        const newTasks = [...selectedTasks];
        const [removed] = newTasks.splice(sourceIndex, 1);
        newTasks.splice(targetIndex, 0, removed);
        setSelectedTasks(newTasks);
    };
    
    const handleDragEnd = () => setDraggedIndex(null);

    const handleSave = () => {
        if (!workflowName.trim()) { 
            setNameError('Workflow name is required.'); 
            return; 
        }
        if (selectedTasks.length < 2) { 
            setTaskError('Please select at least two tasks for the workflow.'); 
            return; 
        }
        const workflowId = workflowName.trim().toLowerCase().replace(/\s+/g, '-');
        if (customWorkflows.some(w => w.id === workflowId) || baseTasks.some(t => t.id === workflowId)) { 
            setNameError('A workflow or task with this name already exists.'); 
            return; 
        }
        const workflow = { 
            id: workflowId, 
            name: workflowName.trim(), 
            tasks: selectedTasks.map(taskId => ({ 
                taskId, 
                mappings: mappings[taskId] || {} 
            })) 
        };
        onSave(workflow);
    };

    return (
        <div className="bg-card p-6 md:p-8 rounded-xl border border-border/80 shadow-lg animate-fade-in">
            <h2 className="text-2xl font-bold text-foreground mb-1">Create Custom Workflow</h2>
            <p className="text-muted-foreground mb-6">Visually chain AI agents to automate complex tasks. Drag to reorder.</p>
             <div>
                <label htmlFor="workflowName" className="block text-sm font-medium text-muted-foreground mb-1.5">Workflow Name</label>
                <input 
                    id="workflowName" 
                    type="text" 
                    value={workflowName} 
                    onChange={(e) => { 
                        setWorkflowName(e.target.value); 
                        if (nameError) setNameError(''); 
                    }} 
                    placeholder="e.g., 'New Product Launch Campaign'" 
                    className={`w-full max-w-lg bg-background border rounded-md p-2.5 text-foreground focus:ring-2 transition-all duration-200 ${nameError ? 'border-destructive ring-destructive/50 focus:border-destructive' : 'border-input focus:ring-ring focus:border-ring'}`} 
                />
                {nameError && <p className="text-sm text-destructive mt-1.5">{nameError}</p>}
            </div>
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8">
                <div className="md:col-span-1 lg:col-span-1">
                    <h3 className="text-lg font-semibold text-foreground mb-3">Task Palette</h3>
                    <div className="grid grid-cols-1 gap-2">
                         {availableTasks.map(task => (
                            <button 
                                key={task.id} 
                                onClick={() => addTask(task.id)} 
                                className="flex w-full items-center gap-2 p-3 rounded-md border text-sm font-medium transition-all bg-secondary/50 hover:bg-accent border-border"
                            >
                                <task.icon /><span>{task.name}</span>
                            </button>
                        ))}
                    </div>
                </div>
                <div className="md:col-span-2 lg:col-span-3">
                    <h3 className="text-lg font-semibold text-foreground mb-3">Workflow Canvas</h3>
                    <div 
                        ref={canvasRef} 
                        className="relative bg-secondary/30 min-h-[300px] rounded-lg border-2 border-dashed border-border p-4"
                    >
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
                                    <div 
                                        key={`${taskId}-${index}`} 
                                        onDragOver={handleDragOver} 
                                        onDrop={(e) => handleDrop(e, index)} 
                                        draggable 
                                        onDragStart={(e) => handleDragStart(e, index)} 
                                        onDragEnd={handleDragEnd}
                                        className={`bg-card rounded-lg border border-border/80 shadow-md transition-all duration-300 ${draggedIndex === index ? 'opacity-30' : ''}`}
                                    >
                                        <div className="flex items-center justify-between p-3 border-b border-border">
                                            <div className="flex items-center gap-2">
                                                <div className="cursor-grab text-muted-foreground hover:text-foreground"><Icons.GripVertical /></div>
                                                <task.icon />
                                                <h4 className="font-semibold text-foreground">{task.name}</h4>
                                            </div>
                                            <button 
                                                onClick={() => removeTask(index)} 
                                                className="p-1 rounded-full hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
                                            >
                                                <Icons.Trash />
                                            </button>
                                        </div>
                                        <div className="p-4">
                                            {placeholders.map(placeholder => (
                                                <div key={placeholder} className="flex justify-between items-center py-2">
                                                     <div className="flex items-center gap-2">
                                                        <div 
                                                            ref={el => { 
                                                                socketRefs.current.set(`${taskId}-input-${placeholder}`, el); 
                                                            }} 
                                                            className="w-3 h-3 bg-background border-2 border-primary rounded-full"
                                                        ></div>
                                                        <label className="text-sm font-medium text-muted-foreground">
                                                            Input: <code className="text-xs bg-muted text-foreground px-1 py-0.5 rounded">{`{${placeholder}}`}</code>
                                                        </label>
                                                    </div>
                                                    <select 
                                                        value={`${mappings[taskId]?.[placeholder]?.type || 'goal'}:${mappings[taskId]?.[placeholder]?.fromTaskId || ''}`} 
                                                        onChange={(e) => handleMappingChange(taskId, placeholder, e.target.value)} 
                                                        className="w-1/2 bg-background border border-input rounded-md p-1.5 text-xs text-foreground focus:ring-1 focus:ring-ring"
                                                    >
                                                        <option value="goal:">Use Main Business Goal</option>
                                                        {previousTasks.map(prevTask => (
                                                            <option key={prevTask.id} value={`taskOutput:${prevTask.id}`}>
                                                                Use Output from "{prevTask.name}"
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                            ))}
                                            {placeholders.length === 0 && <p className="text-xs text-muted-foreground">This task uses the main goal as input.</p>}
                                        </div>
                                         <div className="absolute top-1/2 -right-1.5 transform -translate-y-1/2">
                                            <div 
                                                ref={el => { 
                                                    socketRefs.current.set(`${taskId}-output`, el); 
                                                }} 
                                                className="w-3 h-3 bg-background border-2 border-primary rounded-full"
                                            ></div>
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
                <button 
                    onClick={onCancel} 
                    className="bg-secondary text-secondary-foreground font-medium py-2 px-4 rounded-md hover:bg-accent transition-colors"
                >
                    Cancel
                </button>
                <button 
                    onClick={handleSave} 
                    className="bg-primary text-primary-foreground font-semibold py-2 px-6 rounded-md disabled:bg-muted disabled:text-muted-foreground transition-colors" 
                    disabled={selectedTasks.length < 2 || !workflowName.trim()}
                >
                    Save Workflow
                </button>
            </div>
        </div>
    );
};

export default WorkflowBuilder;
