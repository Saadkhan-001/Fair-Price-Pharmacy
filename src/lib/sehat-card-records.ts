
export type SehatCardRecord = {
    name: string;
    phoneNumber: string;
    cnicNumber: string;
    block: string;
    sehatCardNumber: string;
    billNumber: string;
    billAmount: number;
    billDate: string;
};

export const sehatCardRecords: SehatCardRecord[] = [
    {
        name: 'Ahmad Wali',
        phoneNumber: '0300-1112233',
        cnicNumber: '17301-1234567-1',
        block: 'A',
        sehatCardNumber: 'SC-1001',
        billNumber: 'FPP-101',
        billAmount: 4500.00,
        billDate: '2024-05-28',
    },
    {
        name: 'Fatima Bibi',
        phoneNumber: '0333-9876543',
        cnicNumber: '17301-7654321-2',
        block: 'B',
        sehatCardNumber: 'SC-1002',
        billNumber: 'FPP-105',
        billAmount: 8250.50,
        billDate: '2024-05-29',
    },
    {
        name: 'Zarak Khan',
        phoneNumber: '0321-5554433',
        cnicNumber: '17301-1122334-5',
        block: 'C',
        sehatCardNumber: 'SC-1003',
        billNumber: 'FPP-112',
        billAmount: 12300.00,
        billDate: '2024-05-30',
    },
     {
        name: 'Aisha Noor',
        phoneNumber: '0345-6677889',
        cnicNumber: '17301-9988776-6',
        block: 'A',
        sehatCardNumber: 'SC-1004',
        billNumber: 'FPP-115',
        billAmount: 2100.75,
        billDate: '2024-06-01',
    },
];
