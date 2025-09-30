import React from 'react';
import { newAppIconBase64 } from '../../utils/constants';
import { Icons } from '../../assets/icons';

interface HeaderProps {
    theme: string;
    setTheme: React.Dispatch<React.SetStateAction<string>>;
}

const ThemeToggle = ({ theme, setTheme }: { theme: string; setTheme: React.Dispatch<React.SetStateAction<string>> }) => {
    const toggleTheme = () => setTheme(theme === 'dark' ? 'light' : 'dark');
    return (
        <button onClick={toggleTheme} className="p-2 rounded-full bg-secondary hover:bg-accent text-foreground transition-colors" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
            {theme === 'dark' ? <Icons.Sun /> : <Icons.Moon />}
        </button>
    );
};

export const Header = ({ theme, setTheme }: HeaderProps) => (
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
