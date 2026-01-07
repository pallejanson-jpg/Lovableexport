'use client';
import React from 'react';

export const AppContext = React.createContext<{ 
    theme: string; 
    allData?: any[]; 
    appConfigs: Record<string, any>; 
    setActiveApp: (app: string) => void; 
    setViewMode: (mode: string) => void; 
    isRightSidebarVisible: boolean;
    toggleRightSidebar: () => void;
}>({ 
    theme: 'dark', 
    allData: [],
    appConfigs: {},
    setActiveApp: () => {},
    setViewMode: () => {},
    isRightSidebarVisible: false,
    toggleRightSidebar: () => {},
});
