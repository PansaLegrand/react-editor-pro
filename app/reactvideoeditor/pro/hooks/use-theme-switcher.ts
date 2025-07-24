import { useState, useEffect } from 'react';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface UseThemeSwitcherReturn {
  theme: ThemeMode;
  actualTheme: 'light' | 'dark';
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
}

export const useThemeSwitcher = (): UseThemeSwitcherReturn => {
  const [theme, setTheme] = useState<ThemeMode>('system');
  const [actualTheme, setActualTheme] = useState<'light' | 'dark'>('light');

  const applyTheme = (newTheme: ThemeMode) => {
    const root = document.documentElement;
    
    if (newTheme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      setActualTheme(systemTheme);
      
      if (systemTheme === 'dark') {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    } else {
      setActualTheme(newTheme);
      
      if (newTheme === 'dark') {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }
  };

  const handleSetTheme = (newTheme: ThemeMode) => {
    setTheme(newTheme);
    applyTheme(newTheme);
    localStorage.setItem('rve-theme', newTheme);
  };

  const toggleTheme = () => {
    if (theme === 'system') {
      handleSetTheme('light');
    } else if (theme === 'light') {
      handleSetTheme('dark');
    } else {
      handleSetTheme('light');
    }
  };

  useEffect(() => {
    // Load saved theme or default to system
    const savedTheme = localStorage.getItem('rve-theme') as ThemeMode | null;
    const initialTheme = savedTheme || 'system';
    
    setTheme(initialTheme);
    applyTheme(initialTheme);

    // Listen for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleSystemThemeChange = () => {
      if (theme === 'system') {
        applyTheme('system');
      }
    };

    mediaQuery.addEventListener('change', handleSystemThemeChange);
    return () => mediaQuery.removeEventListener('change', handleSystemThemeChange);
  }, []);

  return {
    theme,
    actualTheme,
    setTheme: handleSetTheme,
    toggleTheme,
  };
}; 