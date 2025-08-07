
'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface AppSettings {
  storeName: string;
  footerMessage: string;
  logoUrl: string;
  policies: string;
  address: string;
  phone: string;
  defaultDiscountPercentage: number;
  showBarcode: boolean;
  cashiers: string[];
  paymentMethods: string[];
  nextOrderNumber: number;
  orderNumberPrefix: string;
}

const defaultSettings: AppSettings = {
  storeName: 'Fair Price Pharmacy',
  footerMessage: 'Thank you for your purchase! We appreciate your trust in us.',
  logoUrl: '',
  policies: `Returns in 7 days with receipt & sealed pack.
Opened or cold-chain items not returnable.
Only if wrong/damaged/expired at sale.
Store below 25°C, dry & away from sunlight.`,
  address: 'Women & Childern Hospital Rajjar Charsadda.',
  phone: '0346-5679009',
  defaultDiscountPercentage: 10,
  showBarcode: true,
  cashiers: ['Admin', 'Saad'],
  paymentMethods: ['Cash', 'Credit Card', 'Easypaisa'],
  nextOrderNumber: 1,
  orderNumberPrefix: 'FPP',
};


interface AppSettingsContextType {
    settings: AppSettings;
    setSettings: (newSettings: Partial<AppSettings>) => void;
    isLoaded: boolean;
}

const AppSettingsContext = createContext<AppSettingsContextType | undefined>(undefined);

export const AppSettingsProvider = ({ children }: { children: ReactNode }) => {
  const [settings, setSettingsState] = useState<AppSettings>(defaultSettings);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const storedSettings = localStorage.getItem('appSettings');
      if (storedSettings) {
        const parsedSettings = JSON.parse(storedSettings);
        // Basic validation to merge and not overwrite with old/bad data
        if (parsedSettings.storeName) {
            setSettingsState(s => ({ ...s, ...parsedSettings }));
        }
      }
    } catch (error) {
      console.error('Failed to parse settings from localStorage', error);
    }
    setIsLoaded(true);
  }, []);
  
  const saveSettings = (newSettings: AppSettings) => {
     try {
      localStorage.setItem('appSettings', JSON.stringify(newSettings));
      setSettingsState(newSettings);
    } catch (error) {
      console.error('Failed to save settings to localStorage', error);
    }
  }

  const setSettings = (newSettings: Partial<AppSettings>) => {
    const updatedSettings = { ...settings, ...newSettings };
    saveSettings(updatedSettings);
  };
  
  const value = { 
      settings,
      setSettings,
      isLoaded,
  };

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
