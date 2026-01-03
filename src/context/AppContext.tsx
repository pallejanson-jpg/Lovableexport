'use client';
import React from 'react';

export const AppContext = React.createContext<{ 
    theme: string; 
    allData?: any[]; 
    appConfigs: Record<string, any>; 
    setActiveApp: (app: string) => void; 
    setViewMode: (mode: string) => void; 
}>({ 
    theme: 'dark', 
    allData: [],
    appConfigs: {},
    setActiveApp: () => {},
    setViewMode: () => {}
});
