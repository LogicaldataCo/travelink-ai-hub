import React, { useState, useRef, useEffect } from 'react';
import { marked } from "marked";
import { baseTasks } from '../../utils/constants';
import { agentActions } from '../../utils/prompts';
import { Icons } from '../../assets/icons';
import { ProgressIndicator } from './ProgressIndicator';
import { OutputPlaceholder } from './OutputPlaceholder';
import type { CustomWorkflow, HistoryItem } from '../../types';

interface OutputDisplayProps {
    output: string;
    generatedImage: string;
    loading: boolean;
    currentAgent: string | null;
    completedAgents: Set<string>;
    selectedTask: string;
    agentOutputs: { [key: string]: string };
    onClear: () => void;
    customWorkflows: CustomWorkflow[];
    onSuggestionClick: (suggestion: string) => void;
}

export const OutputDisplay = ({ 
    output, 
    generatedImage, 
    loading, 
    currentAgent, 
    completedAgents, 
    selectedTask, 
    agentOutputs, 
    onClear, 
    customWorkflows, 
    onSuggestionClick 
}: OutputDisplayProps) => {
    const [isCopied, setIsCopied] = useState(false);
    const [exportMenuOpen, setExportMenuOpen] = useState(false);
    const [gdocsMessage, setGdocsMessage] = useState('Export to Google Docs');
    
    const allTasks = [...baseTasks, ...customWorkflows];
    const currentTask = allTasks.find(t => t.id === selectedTask);
    const isWorkflow = currentTask && (currentTask.id === 'fullCampaign' || customWorkflows.some(w => w.id === currentTask.id));
    const agentActionText = agentActions[currentAgent as keyof typeof agentActions] || 'AI agents are working...';
    
    const exportMenuRef = useRef<HTMLDivElement>(null);
    const hasTextOutput = !!output;
    const hasImageOutput = !!generatedImage;

    const handleCopy = () => {
        if (!hasTextOutput) return;
        navigator.clipboard.writeText(output).then(() => {
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 2000);
        }).catch(err => alert('Failed to copy text.'));
    };

    const downloadFile = (dataUrl: string, filename: string) => {
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    const handleDownloadImage = () => hasImageOutput && downloadFile(generatedImage, 'travelink-ai-hub-logo.png');
    
    const downloadMarkdown = (content: string, filename: string) => {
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

    const handleExport = (agentId: string = 'full') => {
        const safeAgentName = (baseTasks.find(t => t.id === agentId)?.name || agentId).replace(/\s+/g, '-');
        const taskName = (allTasks.find(t => t.id === selectedTask)?.name || selectedTask).replace(/\s+/g, '-');
        if (agentId === 'full') downloadMarkdown(output, `${taskName}-report.md`);
        else downloadMarkdown(agentOutputs[agentId], `${safeAgentName}-output.md`);
        setExportMenuOpen(false);
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (exportMenuRef.current && !exportMenuRef.current.contains(event.target as Node)) setExportMenuOpen(false);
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
