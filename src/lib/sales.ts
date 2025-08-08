export type SalesRecord = {
    id: string;
    productId: string;
    unitsSold: number;
    totalPrice: number;
    date: string; // YYYY-MM-DD
};

// Helper to get a date in the past
const getPastDate = (daysAgo: number) => {
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    return date.toISOString().split('T')[0];
};

// Mock sales data
export const sales: SalesRecord[] = [
    { id: 'sale_001', productId: 'prod_001', unitsSold: 5, totalPrice: 450.0, date: getPastDate(1) },
    { id: 'sale_002', productId: 'prod_002', unitsSold: 10, totalPrice: 600.0, date: getPastDate(1) },
    { id: 'sale_003', productId: 'prod_007', unitsSold: 2, totalPrice: 500.0, date: getPastDate(2) },
    { id: 'sale_004', productId: 'prod_004', unitsSold: 3, totalPrice: 450.0, date: getPastDate(3) },
    { id: 'sale_005', productId: 'prod_001', unitsSold: 2, totalPrice: 180.0, date: getPastDate(4) },
    { id: 'sale_006', productId: 'prod_009', unitsSold: 1, totalPrice: 450.0, date: getPastDate(5) },
    { id: 'sale_007', productId: 'prod_011', unitsSold: 20, totalPrice: 3000.0, date: getPastDate(6) },
    { id: 'sale_008', productId: 'prod_003', unitsSold: 4, totalPrice: 480.0, date: getPastDate(7) },
    // Sales from last month
    { id: 'sale_009', productId: 'prod_005', unitsSold: 8, totalPrice: 2000.0, date: getPastDate(32) },
    { id: 'sale_010', productId: 'prod_010', unitsSold: 2, totalPrice: 2200.0, date: getPastDate(35) },
];
