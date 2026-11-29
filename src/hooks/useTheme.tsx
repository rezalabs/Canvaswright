'use client';

import { createContext, useContext, useEffect, useState, useLayoutEffect } from 'react'

type Theme = 'light'|'dark'

const ThemeCtx = createContext<{ theme: Theme, setTheme: (t: Theme)=>void }>({ theme:'light', setTheme:()=>{} })

const useEnhancedEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export function ThemeProvider({ children }:{ children: React.ReactNode }){
    const [theme, setTheme] = useState<Theme>('light');

    useEnhancedEffect(() => {
        const storedTheme = localStorage.getItem('theme') as Theme | null;
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

        const updateTheme = (newTheme: Theme) => {
            setTheme(newTheme);
            localStorage.setItem('theme', newTheme);
            document.documentElement.classList.toggle('dark', newTheme === 'dark');
        }

        if (storedTheme) {
            updateTheme(storedTheme);
        } else {
            updateTheme(mediaQuery.matches ? 'dark' : 'light');
        }

        const handleChange = (e: MediaQueryListEvent) => updateTheme(e.matches ? 'dark' : 'light');
        mediaQuery.addEventListener('change', handleChange);
        return () => mediaQuery.removeEventListener('change', handleChange);
    }, []);


    return <ThemeCtx.Provider value={{ theme, setTheme: (newTheme) => {
            setTheme(newTheme);
            localStorage.setItem('theme', newTheme);
            document.documentElement.classList.toggle('dark', newTheme === 'dark');
        }}}>{children}</ThemeCtx.Provider>
}

export function useTheme(){ return useContext(ThemeCtx) }