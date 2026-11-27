import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
    const [theme, setTheme] = useState(() => {
        try {
            const saved = localStorage.getItem('theme');
            if (saved) return saved;
            // Default to light for enterprise commercial bank feel
            return 'light';
        } catch (e) {
            return 'light';
        }
    });

    useEffect(() => {
        const root = document.documentElement;
        const meta = document.querySelector('meta[name="color-scheme"]');

        if (theme === 'dark') {
            root.classList.add('dark');
            if (meta) meta.content = 'dark';
        } else {
            root.classList.remove('dark');
            if (meta) meta.content = 'light';
        }

        try {
            localStorage.setItem('theme', theme);
        } catch (e) {}
    }, [theme]);

    // Sync across tabs
    useEffect(() => {
        const handleStorage = (e) => {
            if (e.key === 'theme' && (e.newValue === 'light' || e.newValue === 'dark')) {
                setTheme(e.newValue);
            }
        };
        window.addEventListener('storage', handleStorage);
        return () => window.removeEventListener('storage', handleStorage);
    }, []);

    const toggleTheme = () => {
        setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
    };

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme, isDark: theme === 'dark' }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
}
