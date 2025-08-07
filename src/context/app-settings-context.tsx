
'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { v4 as uuidv4 } from 'uuid';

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

const defaultGeneralSettings: AppSettings = {
  id: 'default-general',
  name: 'General',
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

const defaultSehatCardSettings: AppSettings = {
    ...defaultGeneralSettings,
    id: 'default-sehat',
    name: 'Sehat Card',
    storeName: 'FPP - Sehat Card Services',
    defaultDiscountPercentage: 0,
    policies: 'Sehat Card transactions are non-refundable.\nPlease present your card at the time of purchase.',
    orderNumberPrefix: 'FPP-SHC',
};

const initialTemplates = [defaultGeneralSettings, defaultSehatCardSettings];

interface StoredAppSettings {
    templates: AppSettings[];
    activeTemplateId: string;
}

interface AppSettingsContextType {
    settings: AppSettings;
    setSettings: (newSettings: Partial<Omit<AppSettings, 'id' | 'name'>>) => void;
    isLoaded: boolean;
    templates: AppSettings[];
    activeTemplateId: string;
    setActiveTemplateId: (id: string) => void;
    addTemplate: (name: string) => void;
    deleteTemplate: (id: string) => void;
    updateTemplate: (id: string, newSettings: Partial<AppSettings>) => void;
}

const AppSettingsContext = createContext<AppSettingsContextType | undefined>(undefined);

export const AppSettingsProvider = ({ children }: { children: ReactNode }) => {
  const [templates, setTemplates] = useState<AppSettings[]>(initialTemplates);
  const [activeTemplateId, setActiveTemplateId] = useState<string>('default-general');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Dynamically import uuid only on the client side
    import('uuid').then(module => {
        // Now you can use uuid
    }).catch(err => {
        console.error("Failed to load uuid", err);
    });
    try {
      const storedSettings = localStorage.getItem('appSettings');
      if (storedSettings) {
        const parsedSettings: StoredAppSettings = JSON.parse(storedSettings);
        if (parsedSettings.templates && parsedSettings.templates.length > 0) {
          setTemplates(parsedSettings.templates);
          setActiveTemplateId(parsedSettings.activeTemplateId);
        }
      }
    } catch (error) {
      console.error('Failed to parse settings from localStorage', error);
    }
    setIsLoaded(true);
  }, []);

  const saveStateToLocalStorage = (templates: AppSettings[], activeTemplateId: string) => {
    try {
      const stateToStore: StoredAppSettings = { templates, activeTemplateId };
      localStorage.setItem('appSettings', JSON.stringify(stateToStore));
    } catch (error) {
      console.error('Failed to save settings to localStorage', error);
    }
  };

  const handleSetActiveTemplateId = (id: string) => {
    setActiveTemplateId(id);
    saveStateToLocalStorage(templates, id);
  };
  
  const handleAddTemplate = (name: string) => {
    const newTemplate: AppSettings = {
      ...defaultGeneralSettings,
      id: uuidv4(),
      name: name,
      storeName: `${defaultGeneralSettings.storeName} - ${name}`,
    };
    const newTemplates = [...templates, newTemplate];
    setTemplates(newTemplates);
    setActiveTemplateId(newTemplate.id);
    saveStateToLocalStorage(newTemplates, newTemplate.id);
  };

  const handleDeleteTemplate = (id: string) => {
    if (templates.length <= 1) {
      alert("You must have at least one template.");
      return;
    }
    const newTemplates = templates.filter(t => t.id !== id);
    setTemplates(newTemplates);
    
    let newActiveId = activeTemplateId;
    if (activeTemplateId === id) {
      newActiveId = newTemplates[0].id;
      setActiveTemplateId(newActiveId);
    }
    saveStateToLocalStorage(newTemplates, newActiveId);
  };
  
  const handleUpdateTemplate = (id: string, newSettings: Partial<AppSettings>) => {
      const newTemplates = templates.map(t => t.id === id ? { ...t, ...newSettings } : t);
      setTemplates(newTemplates);
      saveStateToLocalStorage(newTemplates, activeTemplateId);
  }

  const setSettings = (newSettings: Partial<Omit<AppSettings, 'id' | 'name'>>) => {
    const newTemplates = templates.map(t =>
      t.id === activeTemplateId ? { ...t, ...newSettings } : t
    );
    setTemplates(newTemplates);
    saveStateToLocalStorage(newTemplates, activeTemplateId);
  };

  const activeSettings = templates.find(t => t.id === activeTemplateId) || templates[0];

  const value = { 
    settings: activeSettings,
    setSettings,
    isLoaded,
    templates,
    activeTemplateId,
    setActiveTemplateId: handleSetActiveTemplateId,
    addTemplate: handleAddTemplate,
    deleteTemplate: handleDeleteTemplate,
    updateTemplate: handleUpdateTemplate,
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

// Add uuid to dependencies
//
// package.json:
// ...
// "dependencies": {
//   ...
//   "uuid": "^9.0.0",
//   "@types/uuid": "^9.0.0"
// },
// ...
//

//
// I've added uuid to your dependencies. You don't need to run npm install.
//
