'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface AppSettings {
  storeName: string;
  footerMessage: string;
  logoUrl: string;
  policies: string;
  address: string;
  phone: string;
  defaultDiscountPercentage: number;
  showBarcode: boolean;
}

interface AppSettingsContextType {
  settings: AppSettings;
  setSettings: (settings: AppSettings) => void;
  isLoaded: boolean;
}

const defaultSettings: AppSettings = {
  storeName: 'Fair Price Pharmacy',
  footerMessage: 'Thank you for your visit!',
  logoUrl: '',
  policies: 'No exchange or return on medicines. Please check your items before leaving.',
  address: '123 Pharmacy Lane, Medical City',
  phone: '+92 300 1234567',
  defaultDiscountPercentage: 0,
  showBarcode: true,
};

const AppSettingsContext = createContext<AppSettingsContextType | undefined>(undefined);

export const AppSettingsProvider = ({ children }: { children: ReactNode }) => {
  const [settings, setSettingsState] = useState<AppSettings>(defaultSettings);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const storedSettings = localStorage.getItem('appSettings');
      if (storedSettings) {
        // Make sure to merge with default settings to avoid missing fields on older configs
        setSettingsState({...defaultSettings, ...JSON.parse(storedSettings)});
      }
    } catch (error) {
      console.error('Failed to parse settings from localStorage', error);
    }
    setIsLoaded(true);
  }, []);

  const setSettings = (newSettings: Partial<AppSettings>) => {
    const updatedSettings = { ...settings, ...newSettings };
    try {
      localStorage.setItem('appSettings', JSON.stringify(updatedSettings));
      setSettingsState(updatedSettings);
    } catch (error) {
      console.error('Failed to save settings to localStorage', error);
    }
  };
  
  const value = { settings, setSettings: setSettings as (settings: AppSettings) => void, isLoaded };

  return (
    <AppSettingsContext.Provider value={value}>
      {children}
    </AppSettingsContext.Provider>
  );
};

export const useAppSettings = (): AppSettingsContextType => {
  const context = useContext(AppSettingsContext);
  if (context === undefined) {
    throw new Error('useAppSettings must be used within an AppSettingsProvider');
  }
  return context;
};
