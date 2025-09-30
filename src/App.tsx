// @ts-nocheck
import React, { useState, useEffect, useCallback } from 'react';
import { useTheme } from './hooks/useTheme';
import { useLocalStorage } from './hooks/useLocalStorage';
import { callAIAgent, generateLogoImage, getPlaceholdersFromPrompt } from './api/gemini';
import { baseTasks, workflowOrder } from './utils/constants';
import { Header } from './components/layout/Header';
import { WorkflowControls } from './components/App/WorkflowControls';
import { OutputDisplay } from './components/App/OutputDisplay';
import { OutputPlaceholder } from './components/App/OutputPlaceholder';
import { ProgressIndicator } from './components/App/ProgressIndicator';
import HistoryPanel from './components/App/HistoryPanel';
import WorkflowBuilder from './components/App/WorkflowBuilder';

// Main App Component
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
    
    const [history, setHistory] = useLocalStorage('taskHistory', []);
    const [customWorkflows, setCustomWorkflows] = useLocalStorage('customWorkflows', []);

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

    const handleSelectHistory = (item, index) => {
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
    
    const handleDeleteWorkflow = (workflowId) => {
        setCustomWorkflows(prev => prev.filter(w => w.id !== workflowId));
        if (selectedTask === workflowId) setSelectedTask('fullCampaign');
    };
    
    const handleSaveWorkflow = (workflow) => {
        setCustomWorkflows(prev => [...prev.filter(w => w.id !== workflow.id), workflow]);
        setIsBuildingWorkflow(false);
        setSelectedTask(workflow.id);
    };

    const handleSuggestionClick = (suggestion) => {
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
        const currentAgentOutputs = {};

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
                const currentAgentInputs = {};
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
            <Header theme={theme} setTheme={setTheme} />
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

export default App;
