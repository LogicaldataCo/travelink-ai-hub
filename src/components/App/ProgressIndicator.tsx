import React from 'react';
import { baseTasks, workflowOrder } from '../../utils/constants';
import { Icons } from '../../assets/icons';
import type { CustomWorkflow } from '../../types';

interface ProgressIndicatorProps {
    currentAgent: string | null;
    completedAgents: Set<string>;
    workflow?: CustomWorkflow;
}

export const ProgressIndicator = ({ currentAgent, completedAgents, workflow }: ProgressIndicatorProps) => {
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
