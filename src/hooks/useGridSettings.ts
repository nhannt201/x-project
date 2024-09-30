// src/hooks/useGridSettings.ts
import { useState, useEffect, useCallback } from 'react';

interface Settings {
    autoWidth: boolean;
    layoutWidth: number;
    layoutHeight: number;
    layoutColor: string;
}

const DEFAULT_SETTINGS: Settings = {
    autoWidth: false,
    layoutWidth: 1280,    // Cập nhật giá trị mặc định
    layoutHeight: 1024,   // Cập nhật giá trị mặc định
    layoutColor: '#ffffff',
};

const useGridSettings = () => {
    const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
    const [zoom, setZoom] = useState<number>(1);
    const [showAutoFitMessage, setShowAutoFitMessage] = useState<boolean>(false);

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

    // Auto-close Auto-Fit message after 4 seconds
    useEffect(() => {
        let timer: NodeJS.Timeout;
        if (showAutoFitMessage) {
            timer = setTimeout(() => {
                setShowAutoFitMessage(false);
            }, 4000);
        }
        return () => {
            if (timer) clearTimeout(timer);
        };
    }, [showAutoFitMessage]);

    return {
        settings,
        setSettings: saveSettings,
        resetSettings,
        zoom,
        setZoom,
        zoomIn,
        zoomOut,
        resetZoom,
        showAutoFitMessage,
        setShowAutoFitMessage,
    };
};

export default useGridSettings;
