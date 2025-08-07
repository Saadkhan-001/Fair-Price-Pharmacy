'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface AppSettings {
  id: string;
  name: string;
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
  id: 'default',
  name: 'Default Profile',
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

const sehatCardSettings: AppSettings = {
    ...defaultSettings,
    id: 'sehat-card',
    name: 'Sehat Card Profile',
    storeName: 'Sehat Card Pharmacy Services',
    defaultDiscountPercentage: 0,
    footerMessage: 'Service provided under Sehat Card Program.',
    policies: 'Sehat Card program policies apply.\nNo returns or exchanges allowed.',
}

interface AppSettingsState {
    profiles: AppSettings[];
    activeProfileId: string;
}

const defaultState: AppSettingsState = {
    profiles: [defaultSettings, sehatCardSettings],
    activeProfileId: 'default',
}

interface AppSettingsContextType {
    settings: AppSettings;
    setSettings: (newSettings: Partial<AppSettings>) => void;
    isLoaded: boolean;
    profiles: AppSettings[];
    activeProfileId: string;
    switchProfile: (profileId: string) => void;
    addProfile: (newProfile: AppSettings) => void;
    deleteProfile: (profileId: string) => void;
}

const AppSettingsContext = createContext<AppSettingsContextType | undefined>(undefined);

export const AppSettingsProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<AppSettingsState>(defaultState);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const storedState = localStorage.getItem('appSettingsState');
      if (storedState) {
        const parsedState = JSON.parse(storedState);
        // Basic validation
        if (parsedState.profiles && parsedState.activeProfileId) {
            setState(parsedState);
        }
      }
    } catch (error) {
      console.error('Failed to parse settings from localStorage', error);
    }
    setIsLoaded(true);
  }, []);
  
  const saveState = (newState: AppSettingsState) => {
     try {
      localStorage.setItem('appSettingsState', JSON.stringify(newState));
      setState(newState);
    } catch (error) {
      console.error('Failed to save settings to localStorage', error);
    }
  }

  const setSettings = (newSettings: Partial<AppSettings>) => {
    const newState = {
        ...state,
        profiles: state.profiles.map(p => 
            p.id === state.activeProfileId ? { ...p, ...newSettings } : p
        )
    };
    saveState(newState);
  };
  
  const switchProfile = (profileId: string) => {
      if (state.profiles.some(p => p.id === profileId)) {
          saveState({ ...state, activeProfileId: profileId });
      } else {
          console.error(`Profile with id ${profileId} not found.`);
      }
  }

  const addProfile = (newProfile: AppSettings) => {
      saveState({ ...state, profiles: [...state.profiles, newProfile] });
  }

  const deleteProfile = (profileId: string) => {
      if (profileId === 'default') {
          alert("Cannot delete the default profile.");
          return;
      }
      const newProfiles = state.profiles.filter(p => p.id !== profileId);
      const newActiveId = profileId === state.activeProfileId ? 'default' : state.activeProfileId;
      saveState({ profiles: newProfiles, activeProfileId: newActiveId });
  }

  const activeSettings = state.profiles.find(p => p.id === state.activeProfileId) || defaultSettings;
  
  const value = { 
      settings: activeSettings, 
      setSettings: setSettings as (settings: AppSettings) => void, 
      isLoaded,
      profiles: state.profiles,
      activeProfileId: state.activeProfileId,
      switchProfile,
      addProfile,
      deleteProfile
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
