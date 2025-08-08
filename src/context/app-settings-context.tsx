

'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { products as initialProducts, type Product } from '@/lib/products';

export interface SehatCardPatientInfo {
  name: string;
  phone: string;
  cnic: string;
  block: string;
  visitNumber: string;
  sehatCardNumber: string;
}

export interface BillSettings {
  storeName: string;
  footerMessage: string;
  logoUrl: string;
  policies: string;
  address: string;
  phone: string;
  showBarcode: boolean;
  returnPolicyDays?: number;
}

export interface AppSettings {
  general: BillSettings;
  sehatCard: BillSettings;
  wholesale: BillSettings;
  defaultDiscountPercentage: number;
  cashiers: string[];
  paymentMethods: string[];
  nextOrderNumber: number;
  orderNumberPrefix: string;
  nextVisitId: number;
  visitIdPrefix: string;
  inventory: Product[];
}

const defaultSettings: AppSettings = {
  general: {
    storeName: 'Fair Price Pharmacy',
    footerMessage: 'Thank you for your purchase! We appreciate your trust in us.',
    logoUrl: '',
    policies: `Returns in 7 days with receipt & sealed pack.
Opened or cold-chain items not returnable.
Only if wrong/damaged/expired at sale.
Store below 25°C, dry & away from sunlight.`,
    address: 'Women & Childern Hospital Rajjar Charsadda.',
    phone: '0346-5679009',
    showBarcode: true,
    returnPolicyDays: 7,
  },
  sehatCard: {
    storeName: 'Fair Price Pharmacy - Sehat Card',
    footerMessage: 'Service provided under Sehat Sahulat Program.',
    logoUrl: '',
    policies: `This bill is issued under the Sehat Sahulat Program.
Items are not for resale.
Patient verification is required.`,
    address: 'Women & Childern Hospital Rajjar Charsadda.',
    phone: '0346-5679009',
    showBarcode: true,
  },
  wholesale: {
    storeName: 'Fair Price Pharmacy - Wholesale',
    footerMessage: 'Thank you for your business.',
    logoUrl: '',
    policies: `Payment due within 30 days.
Goods sold are non-returnable.
Contact us for any discrepancies within 24 hours.`,
    address: 'Wholesale Division, Rajjar Charsadda.',
    phone: '0346-5679009',
    showBarcode: true,
  },
  defaultDiscountPercentage: 10,
  cashiers: ['Admin', 'Saad'],
  paymentMethods: ['Cash', 'Credit Card', 'Easypaisa', 'Sehat Card'],
  nextOrderNumber: 1,
  orderNumberPrefix: 'FPP',
  nextVisitId: 1,
  visitIdPrefix: 'V',
  inventory: initialProducts,
};


interface AppSettingsContextType {
    settings: AppSettings;
    setSettings: (newSettings: Partial<Omit<AppSettings, 'general' | 'sehatCard' | 'wholesale'>>) => void;
    updateTemplateSettings: (template: 'general' | 'sehatCard' | 'wholesale', newTemplateSettings: Partial<BillSettings>) => void;
    updateInventory: (updatedProducts: Product[]) => void;
    isLoaded: boolean;
    loadAllSettings: (newSettings: AppSettings) => void;
}

const AppSettingsContext = createContext<AppSettingsContextType | undefined>(undefined);

export const AppSettingsProvider = ({ children }: { children: ReactNode }) => {
  const [settings, setSettingsState] = useState<AppSettings>(defaultSettings);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const storedSettings = localStorage.getItem('appSettings');
      if (storedSettings) {
        const parsedSettings: AppSettings = JSON.parse(storedSettings);
        const mergedSettings = {
          ...defaultSettings,
          ...parsedSettings,
          general: { ...defaultSettings.general, ...parsedSettings.general },
          sehatCard: { ...defaultSettings.sehatCard, ...parsedSettings.sehatCard },
          wholesale: { ...defaultSettings.wholesale, ...parsedSettings.wholesale },
          inventory: parsedSettings.inventory || defaultSettings.inventory,
        };
        setSettingsState(mergedSettings);
      } else {
        setSettingsState(defaultSettings);
      }
    } catch (error) {
      console.error('Failed to parse settings from localStorage', error);
      setSettingsState(defaultSettings);
    }
    setIsLoaded(true);
  }, []);

  const persistSettings = (newSettings: AppSettings) => {
    try {
        localStorage.setItem('appSettings', JSON.stringify(newSettings));
    } catch (error) {
        console.error('Failed to save settings to localStorage', error);
    }
    setSettingsState(newSettings);
  };
  
  const loadAllSettings = (newSettings: AppSettings) => {
    const mergedSettings = {
        ...defaultSettings,
        ...newSettings,
        general: { ...defaultSettings.general, ...newSettings.general },
        sehatCard: { ...defaultSettings.sehatCard, ...newSettings.sehatCard },
        wholesale: { ...defaultSettings.wholesale, ...newSettings.wholesale },
        inventory: newSettings.inventory || defaultSettings.inventory,
      };
    persistSettings(mergedSettings);
  }

  const setSettings = (newSettings: Partial<Omit<AppSettings, 'general' | 'sehatCard' | 'wholesale'>>) => {
    setSettingsState(prevSettings => {
        const updatedSettings = { ...prevSettings, ...newSettings };
        persistSettings(updatedSettings);
        return updatedSettings;
    });
  };

  const updateTemplateSettings = (template: 'general' | 'sehatCard' | 'wholesale', newTemplateSettings: Partial<BillSettings>) => {
     setSettingsState(prevSettings => {
        const updatedSettings = {
            ...prevSettings,
            [template]: {
                ...prevSettings[template],
                ...newTemplateSettings,
            }
        };
        persistSettings(updatedSettings);
        return updatedSettings;
    });
  }

  const updateInventory = (updatedProducts: Product[]) => {
    setSettingsState(prevSettings => {
      const updatedSettings = { ...prevSettings, inventory: updatedProducts };
      persistSettings(updatedSettings);
      return updatedSettings;
    });
  };

  const value = { 
    settings,
    setSettings,
    updateTemplateSettings,
    updateInventory,
    isLoaded,
    loadAllSettings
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
