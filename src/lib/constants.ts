export const CESIUM_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiI3MzYxODRjMi0xMjRhLTQxYWQtYWE1Zi1mMjc3ZjNkOWExYjMiLCJpZCI6MjgyMTIyLCJpYXQiOjE3NDEzMzMwMzB9.Dg4SiqhsUDZNi0qRXDPRziso3xpEkyZYKom_iUGjSLM";

export const NORDIC_CITIES = [
    { name: "Stockholm", lat: 59.3293, lng: 18.0686 },
    { name: "Oslo", lat: 59.9139, lng: 10.7522 },
    { name: "Copenhagen", lat: 55.6761, lng: 12.5683 },
    { name: "Helsinki", lat: 60.1699, lng: 24.9384 },
    { name: "Gothenburg", lat: 57.7089, lng: 11.9746 },
    { name: "Malmo", lat: 55.6049, lng: 13.0038 },
    { name: "Bergen", lat: 60.3913, lng: 5.3221 },
    { name: "Aarhus", lat: 56.1629, lng: 10.2039 },
    { name: "Tampere", lat: 61.4978, lng: 23.7610 }
];

export const BUILDING_IMAGES = [
    "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1516156008625-3a9d60fa1d78?q=80&w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1554435493-93422e8220c8?q=80&w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1464938050520-ef2270bb8ce8?q=80&w=600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=600&auto=format&fit=crop"
];

export const THEMES: Record<string, Record<string, string>> = {
    dark: {
        bg: 'bg-[#0a0a0a]', bgSec: 'bg-[#111111]', border: 'border-zinc-800',
        text: 'text-zinc-100', textSec: 'text-zinc-400', accent: 'blue-600',
        card: 'bg-zinc-900', input: 'bg-zinc-950', hover: 'hover:bg-zinc-800'
    },
    light: {
        bg: 'bg-zinc-100', bgSec: 'bg-white', border: 'border-zinc-400',
        text: 'text-zinc-950', textSec: 'text-zinc-700', accent: 'blue-700',
        card: 'bg-white', input: 'bg-zinc-200', hover: 'hover:bg-zinc-300'
    }
};

import { BarChart2, Building2, Box, Zap, Archive, Radar } from 'lucide-react';

export const DEFAULT_APP_CONFIGS: Record<string, any> = {
    insights: { label: 'Insights', url: '', icon: BarChart2, username: '', password: '', openMode: 'internal' },
    fma_plus: { label: 'FMA+', url: 'https://swg-demo.bim.cloud/', icon: Building2, username: '', password: '', openMode: 'external' },
    asset_plus: { 
        label: 'Asset+', 
        url: 'https://stage-demo-asset-plus.serviceworksglobal.cloud/api/v1/AssetDB', 
        icon: Box, 
        authUrl: 'https://sso-test.serviceworksglobal.cloud/realms/AssetPlusStaging/protocol/openid-connect/token', 
        clientId: 'asset-api', 
        subscriptionKey: 'e132b81e-45ba-43a3-8513-83d77ab2dbb7', 
        username: 'paljanson@swg.com', 
        password: 'Huggej2050!',
        openMode: 'internal'
    },
    iot: { 
        label: 'IOT+', 
        url: 'https://api.swg-group.productinuse.com', 
        icon: Zap, 
        authUrl: 'https://api.swg-group.productinuse.com/api-token-auth/',
        email: '', 
        password: '', 
        openMode: 'internal' 
    },
    original_archive: { label: 'Archive', url: '', icon: Archive, username: '', password: '', openMode: 'internal' },
    radar: { label: 'Radar', url: '', icon: Radar, username: '', password: '', openMode: 'internal' },
};
