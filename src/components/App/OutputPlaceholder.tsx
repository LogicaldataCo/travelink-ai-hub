import React from 'react';
import { newAppIconBase64 } from '../../utils/constants';
import { Icons } from '../../assets/icons';

interface OutputPlaceholderProps {
    onSuggestionClick: (suggestion: string) => void;
}

export const OutputPlaceholder = ({ onSuggestionClick }: OutputPlaceholderProps) => {
    const suggestions = [ 
        "Develop a campaign for a luxury wine tour in Kakheti.", 
        "Generate social media content for a 3-day hiking trip in Svaneti.", 
        "Analyze the target audience for budget-friendly cultural tours." 
    ];
    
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
