import { useEffect } from 'react';
import { useLocalStorage } from './useLocalStorage';

// Custom hook for managing theme state with localStorage persistence
export const useTheme = (): [string, React.Dispatch<React.SetStateAction<string>>] => {
    const [theme, setTheme] = useLocalStorage('theme', 'dark');
    
    useEffect(() => {
        document.documentElement.className = theme;
    }, [theme]);
    
    return [theme, setTheme];
};
