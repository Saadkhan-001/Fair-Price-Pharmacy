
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

// Helper to get a date in the past
const getPastDate = (daysAgo: number) => {
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    return date.toISOString().split('T')[0];
};

export const wholesaleRecords: WholesaleRecord[] = [
    {
        medicines: "Panadol, Disprin",
        units: 200,
        totalAmount: 15000,
        paidAmount: 10000,
        billNumber: "W-001",
        receivedBy: "Ali Raza",
        billedTo: "Al-Shifa Medical",
        date: getPastDate(2),
    },
    {
        medicines: "Cofcol, Arinac, Flagyl",
        units: 150,
        totalAmount: 25000,
        paidAmount: 25000,
        billNumber: "W-002",
        receivedBy: "Self",
        billedTo: "Dr. Fatima Clinic",
        date: getPastDate(5),
    },
    {
        medicines: "Vitamin C, Sunscreen",
        units: 50,
        totalAmount: 50000,
        paidAmount: 30000,
        billNumber: "W-003",
        receivedBy: "Imran Khan",
        billedTo: "City Pharmacy",
        date: getPastDate(8),
    },
];
