
'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { products as initialProducts, type Product } from '@/lib/products';
import type { OrderItem } from '@/app/page';
import { differenceInWeeks, parseISO } from 'date-fns';
import type { DateRange } from 'react-day-picker';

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

export type ReturnInfo = {
  returnId: string;
  date: string;
  reason: string;
  refundedAmount: number;
  status: 'Partially Returned' | 'Fully Returned';
};

export type SalesRecord = {
    id: string;
    orderId: string;
    date: string; // ISO 8601 format
    items: OrderItem[];
    subtotal: number;
    discount: number;
    totalAmount: number;
    paymentMethod: string;
    cashier: string;
    customerName: string;
    returnInfo?: ReturnInfo;
};

export type ReturnRecord = {
  id: string;
  originalOrderId: string;
  date: string;
  reason: string;
  items: OrderItem[];
  refundedAmount: number;
};

export type MedicineItem = {
    name: string;
    price: number;
};

export type SehatCardRecord = {
    name: string;
    phoneNumber: string;
    cnicNumber: string;
    block: string;
    sehatCardNumber: string;
    billNumber: string;
    billAmount: number;
    billDate: string;
    medicines: MedicineItem[];
};

export type WholesaleRecord = {
    medicines: string;
    units: number;
    totalAmount: number;
    paidAmount: number;
    billNumber: string;
    receivedBy: string;
    billedTo: string;
    date: string; // YYYY-MM-DD
};

export type ReceivedStock = {
  id: string;
  medicine: string;
  quantity: number;
  price: number;
};

export type DistributionRecord = {
  id: string;
  distributor: string;
  date: string;
  phone: string;
  distributedBy: string;
  items: ReceivedStock[];
};

export type InvoiceRecord = {
    id: string;
    customerName: string;
    customerEmail: string;
    date: string;
    dueDate: string;
    amount: number;
    status: 'Paid' | 'Pending' | 'Overdue';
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
  sales: SalesRecord[];
  returns: ReturnRecord[];
  sehatCardRecords: SehatCardRecord[];
  wholesaleRecords: WholesaleRecord[];
  distributionRecords: DistributionRecord[];
  invoices: InvoiceRecord[];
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
  sales: [],
  returns: [],
  sehatCardRecords: [
    {
        name: 'Ahmad Wali',
        phoneNumber: '0300-1112233',
        cnicNumber: '17301-1234567-1',
        block: 'A',
        sehatCardNumber: 'SC-1001',
        billNumber: 'FPP-101',
        billAmount: 4500.00,
        billDate: '2024-05-28',
        medicines: [{ name: 'Panadol 500mg', price: 2500 }, { name: 'Cofcol Syrup', price: 2000 }]
    },
  ],
  wholesaleRecords: [
    {
        medicines: "Panadol, Disprin",
        units: 200,
        totalAmount: 15000,
        paidAmount: 10000,
        billNumber: "W-001",
        receivedBy: "Ali Raza",
        billedTo: "Al-Shifa Medical",
        date: new Date(new Date().setDate(new Date().getDate() - 2)).toISOString().split('T')[0],
    },
  ],
  distributionRecords: [
    {
      id: 'DIST-001',
      distributor: 'PharmaDistribute Inc.',
      date: new Date().toISOString().split('T')[0],
      phone: '+92 301 1112222',
      distributedBy: 'Mr. Ahmed',
      items: [
        { id: 'item-1', medicine: 'Panadol', quantity: 100, price: 70 },
        { id: 'item-2', medicine: 'Disprin', quantity: 50, price: 45 },
      ],
    },
  ],
  invoices: [],
};


interface AppSettingsContextType {
    settings: AppSettings;
    setSettings: (newSettings: Partial<Omit<AppSettings, 'general' | 'sehatCard' | 'wholesale' | 'inventory' | 'sales' | 'sehatCardRecords' | 'returns'>>) => void;
    updateTemplateSettings: (template: 'general' | 'sehatCard' | 'wholesale', newTemplateSettings: Partial<BillSettings>) => void;
    updateInventory: (updatedProducts: Product[]) => void;
    updateDistributionRecords: (updatedRecords: DistributionRecord[]) => void;
    addSaleRecord: (sale: Omit<SalesRecord, 'id'>) => void;
    deleteSalesRecords: (ids: string[]) => void;
    addReturnRecord: (record: Omit<ReturnRecord, 'id'>, originalSale: SalesRecord, refundedAmount: number) => void;
    isLoaded: boolean;
    loadAllSettings: (newSettings: AppSettings) => void;
    clearDataByRange: (range: DateRange) => void;
    clearAllTransactionalData: () => void;
    addInvoice: (invoice: InvoiceRecord) => void;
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
        const mergedSettings: AppSettings = {
          ...defaultSettings,
          ...parsedSettings,
          general: { ...defaultSettings.general, ...parsedSettings.general },
          sehatCard: { ...defaultSettings.sehatCard, ...parsedSettings.sehatCard },
          wholesale: { ...defaultSettings.wholesale, ...parsedSettings.wholesale },
          inventory: parsedSettings.inventory || defaultSettings.inventory,
          sales: parsedSettings.sales || defaultSettings.sales,
          returns: parsedSettings.returns || defaultSettings.returns,
          sehatCardRecords: parsedSettings.sehatCardRecords || defaultSettings.sehatCardRecords,
          wholesaleRecords: parsedSettings.wholesaleRecords || defaultSettings.wholesaleRecords,
          distributionRecords: parsedSettings.distributionRecords || defaultSettings.distributionRecords,
          invoices: parsedSettings.invoices || defaultSettings.invoices,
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
        sales: newSettings.sales || defaultSettings.sales,
        returns: newSettings.returns || defaultSettings.returns,
        sehatCardRecords: newSettings.sehatCardRecords || defaultSettings.sehatCardRecords,
        wholesaleRecords: newSettings.wholesaleRecords || defaultSettings.wholesaleRecords,
        distributionRecords: newSettings.distributionRecords || defaultSettings.distributionRecords,
        invoices: newSettings.invoices || defaultSettings.invoices,
      };
    persistSettings(mergedSettings);
  }

  const setSettings = (newSettings: Partial<Omit<AppSettings, 'general' | 'sehatCard' | 'wholesale' | 'inventory' | 'sales' | 'sehatCardRecords' | 'returns'>>) => {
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
  
  const updateDistributionRecords = (updatedRecords: DistributionRecord[]) => {
    setSettingsState(prevSettings => {
        const updatedSettings = { ...prevSettings, distributionRecords: updatedRecords };
        persistSettings(updatedSettings);
        return updatedSettings;
    });
  };

  const addSaleRecord = (sale: Omit<SalesRecord, 'id'>) => {
    setSettingsState(prevSettings => {
      const newSaleRecord: SalesRecord = {
        ...sale,
        id: `sale_${Date.now()}_${Math.random()}`
      };
      const updatedSettings = {
        ...prevSettings,
        sales: [...prevSettings.sales, newSaleRecord]
      };
      persistSettings(updatedSettings);
      return updatedSettings;
    });
  };

  const deleteSalesRecords = (ids: string[]) => {
    setSettingsState(prevSettings => {
        const updatedSales = prevSettings.sales.filter(sale => !ids.includes(sale.id));
        const updatedSettings = { ...prevSettings, sales: updatedSales };
        persistSettings(updatedSettings);
        return updatedSettings;
    });
  };

  const addReturnRecord = (record: Omit<ReturnRecord, 'id'>, originalSale: SalesRecord, refundedAmount: number) => {
      setSettingsState(prevSettings => {
        const newReturnRecord: ReturnRecord = {
            ...record,
            id: `ret_${Date.now()}`,
        };

        const updatedSales = prevSettings.sales.map(sale => {
            if (sale.id === originalSale.id) {
                const totalReturnedValue = (sale.returnInfo?.refundedAmount || 0) + refundedAmount;
                const remainingValue = sale.totalAmount - totalReturnedValue;
                
                return {
                    ...sale,
                    returnInfo: {
                        returnId: newReturnRecord.id,
                        date: newReturnRecord.date,
                        reason: newReturnRecord.reason,
                        refundedAmount: totalReturnedValue,
                        status: remainingValue > 0.01 ? 'Partially Returned' : 'Fully Returned',
                    }
                };
            }
            return sale;
        });

        const updatedSettings = {
            ...prevSettings,
            sales: updatedSales,
            returns: [...prevSettings.returns, newReturnRecord],
        };

        persistSettings(updatedSettings);
        return updatedSettings;
    });
  };
  
  const clearDataByRange = (range: DateRange) => {
      if (!range.from || !range.to) return;

      const from = new Date(range.from.setHours(0, 0, 0, 0));
      const to = new Date(range.to.setHours(23, 59, 59, 999));
      
      const isOutsideRange = (record: { date?: string; billDate?: string; }) => {
          const recordDateStr = record.date || record.billDate;
          if (!recordDateStr) return true; // Keep records without a date
          const recordDate = parseISO(recordDateStr);
          return recordDate < from || recordDate > to;
      };

      setSettingsState(prevSettings => {
          const updatedSettings = {
              ...prevSettings,
              sales: prevSettings.sales.filter(isOutsideRange),
              returns: prevSettings.returns.filter(isOutsideRange),
              sehatCardRecords: prevSettings.sehatCardRecords.filter(isOutsideRange),
              wholesaleRecords: prevSettings.wholesaleRecords.filter(isOutsideRange),
              distributionRecords: prevSettings.distributionRecords.filter(isOutsideRange),
          };
          persistSettings(updatedSettings);
          return updatedSettings;
      });
  };

  const clearAllTransactionalData = () => {
    setSettingsState(prevSettings => {
        const updatedSettings = {
            ...prevSettings,
            inventory: [],
            sales: [],
            returns: [],
            sehatCardRecords: [],
            wholesaleRecords: [],
            distributionRecords: [],
            invoices: [],
        };
        persistSettings(updatedSettings);
        return updatedSettings;
    });
  };


   const addInvoice = (invoice: InvoiceRecord) => {
    setSettingsState(prevSettings => {
        const updatedSettings = {
            ...prevSettings,
            invoices: [...(prevSettings.invoices || []), invoice],
        };
        persistSettings(updatedSettings);
        return updatedSettings;
    });
  };

  const value = { 
    settings,
    setSettings,
    updateTemplateSettings,
    updateInventory,
    updateDistributionRecords,
    addSaleRecord,
    deleteSalesRecords,
    addReturnRecord,
    isLoaded,
    loadAllSettings,
    clearDataByRange,
    clearAllTransactionalData,
    addInvoice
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
