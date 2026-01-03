'use client';
import React from 'react';
import ErrorBoundary from '@/components/app/ErrorBoundary';
import AppContent from '@/app/AppContent';

export default function App() { 
    return (
        <ErrorBoundary>
            <AppContent />
        </ErrorBoundary>
    ); 
}
