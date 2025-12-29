import { BarChart2, Building2, Box, Zap, Archive, Radar, KeyRound } from 'lucide-react';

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
        bg: 'bg-black', bgSec: 'bg-zinc-900', border: 'border-zinc-800',
        text: 'text-zinc-50', textSec: 'text-zinc-400', accent: 'text-blue-500',
        card: 'bg-zinc-900', input: 'bg-zinc-800', hover: 'hover:bg-zinc-800'
    },
    light: {
        bg: 'bg-zinc-100', bgSec: 'bg-zinc-50', border: 'border-zinc-200',
        text: 'text-zinc-900', textSec: 'text-zinc-500', accent: 'text-blue-600',
        card: 'bg-white', input: 'bg-white', hover: 'hover:bg-zinc-200/50'
    }
};

export const DEFAULT_APP_CONFIGS: Record<string, any> = {
    applications: {
        insights: { label: 'Insights', url: '', icon: BarChart2, openMode: 'internal', username: '', password: '' },
        fma_plus: { label: 'FMA+', url: 'https://swg-demo.bim.cloud/', icon: Building2, openMode: 'external', username: '', password: '' },
        asset_plus: { label: 'Asset+', url: '', icon: Box, openMode: 'internal', username: '', password: '' },
        iot: { label: 'IOT+', url: '', icon: Zap, openMode: 'internal', username: '', password: '' },
        original_archive: { label: 'OA+', url: '', icon: Archive, openMode: 'internal', username: '', password: '' },
        radar: { label: '360+', url: '', icon: Radar, openMode: 'internal', username: '', password: '' },
    },
    apis: {
        asset_plus: { 
            label: 'Asset+',
            icon: Box,
            tokenUrl: "https://sso-test.serviceworksglobal.cloud/realms/AssetPlusStaging/protocol/openid-connect/token",
            apiUrl: "https://stage-demo-asset-plus.serviceworksglobal.cloud/api/v1/AssetDB",
            clientId: "asset-api",
            subscriptionKey: "e132b81e-45ba-43a3-8513-83d77ab2dbb7",
            username: "paljanson@swg.com",
            password: "Huggej2050!" 
        },
        iot_plus: {
            label: 'IoT+',
            icon: Zap,
            tokenUrl: "",
            apiUrl: "",
            clientId: "",
            subscriptionKey: "",
            username: "",
            password: ""
        },
        ivion: {
            label: 'Ivion+',
            icon: KeyRound,
            tokenUrl: "",
            apiUrl: "",
            clientId: "",
            subscriptionKey: "",
            username: "",
            password: ""
        }
    }
};
