// src/hooks/useGridSettings.ts
import { AlignmentOptions, Settings } from '@/types/settings';
import { useState, useEffect, useCallback } from 'react';

const DEFAULT_SETTINGS: Settings = {
    autoWidth: false,
    layoutWidth: 1280,    
    layoutHeight: 1024,   
    layoutColor: '#ffffff',

    pageCustomPath: '/',
    pageAlignment: 'top-center',
    pageTitle: 'Default Page name',
    pageDescription: "",
    pageBackgroundColor: '#e5e7eb'
};

const useGridSettings = () => {
    const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
    const [zoom, setZoom] = useState<number>(1);

    // Load settings from localStorage
    const loadSettings = useCallback(() => {
        const storedSettings = localStorage.getItem('layoutSettings');
        if (storedSettings) {
            try {
                const parsedSettings: Settings = JSON.parse(storedSettings);
                setSettings(parsedSettings);
            } catch (error) {
                console.error('Error parsing layoutSettings from localStorage:', error);
                setSettings(DEFAULT_SETTINGS);
            }
        } else {
            setSettings(DEFAULT_SETTINGS);
        }
    }, []);

    // Save settings to localStorage
    const saveSettings = useCallback((newSettings: Settings) => {
        localStorage.setItem('layoutSettings', JSON.stringify(newSettings));
        setSettings(newSettings);
    }, []);

    // Reset settings to default
    const resetSettings = useCallback(() => {
        saveSettings(DEFAULT_SETTINGS);
        setZoom(1); // Reset zoom to 100%
    }, [saveSettings]);

    // Zoom In
    const zoomIn = useCallback(() => {
        setZoom((prev) => Math.min(prev + 0.1, 2));
    }, []);

    // Zoom Out
    const zoomOut = useCallback(() => {
        setZoom((prev) => Math.max(prev - 0.1, 0.1));
    }, []);

    // Reset Zoom
    const resetZoom = useCallback(() => {
        setZoom(1);
    }, []);

    useEffect(() => {
        loadSettings();
    }, [loadSettings]);


    const alignmentClassMap: Record<AlignmentOptions, string> = {
        'top-left': 'items-start justify-start',
        'top-center': 'top-0 justify-center',
        'top-right': 'top-0 justify-end',
        'center': 'inset-0 flex items-center justify-center',
    };

    const pageSetting = {
        alignmentClass: alignmentClassMap[settings.pageAlignment]
    }
    
    return {
        settings,
        setSettings: saveSettings,
        resetSettings,
        pageSetting,
        zoom,
        setZoom,
        zoomIn,
        zoomOut,
        resetZoom,
    };
};

export default useGridSettings;
