
export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  costPrice: number;
  image: string;
  hint: string;
  stock: number;
  batchNumber: string;
  expiryDate: string; // YYYY-MM-DD
};

// Helper function to get a future date for expiry
const getFutureDate = (months: number) => {
  const date = new Date();
  date.setMonth(date.getMonth() + months);
  return date.toISOString().split('T')[0];
};

export const products: Product[] = [
  {
    id: 'prod_001',
    name: 'Panadol',
    category: 'Pain Relief',
    price: 90.0,
    costPrice: 70.0,
    image: 'https://placehold.co/300x300.png',
    hint: 'painkiller pills',
    stock: 120,
    batchNumber: 'PNDL-1A',
    expiryDate: getFutureDate(12),
  },
  {
    id: 'prod_002',
    name: 'Disprin',
    category: 'Pain Relief',
    price: 60.0,
    costPrice: 45.0,
    image: 'https://placehold.co/300x300.png',
    hint: 'aspirin tablets',
    stock: 45, // Low stock example
    batchNumber: 'DISP-2B',
    expiryDate: getFutureDate(8),
  },
  {
    id: 'prod_003',
    name: 'Cofcol',
    category: 'Cold & Flu',
    price: 120.0,
    costPrice: 95.0,
    image: 'https://placehold.co/300x300.png',
    hint: 'cough syrup',
    stock: 80,
    batchNumber: 'COFC-3C',
    expiryDate: getFutureDate(0), // Expiring soon example
  },
  {
    id: 'prod_004',
    name: 'Arinac',
    category: 'Pain Relief',
    price: 150.0,
    costPrice: 120.0,
    image: 'https://placehold.co/300x300.png',
    hint: 'pain relief',
    stock: 150,
    batchNumber: 'ARNC-4D',
    expiryDate: getFutureDate(24),
  },
  {
    id: 'prod_005',
    name: 'Flagyl',
    category: 'Antibiotic',
    price: 250.0,
    costPrice: 200.0,
    image: 'https://placehold.co/300x300.png',
    hint: 'antibiotic medicine',
    stock: 60,
    batchNumber: 'FLGL-5E',
    expiryDate: getFutureDate(18),
  },
  {
    id: 'prod_006',
    name: 'Medicated Shampoo',
    category: 'Personal Care',
    price: 765.0,
    costPrice: 650.0,
    image: 'https://placehold.co/300x300.png',
    hint: 'shampoo bottle',
    stock: 75,
    batchNumber: 'SHMP-6F',
    expiryDate: getFutureDate(36),
  },
  {
    id: 'prod_007',
    name: 'Hand Sanitizer',
    category: 'Personal Care',
    price: 250.0,
    costPrice: 180.0,
    image: 'https://placehold.co/300x300.png',
    hint: 'sanitizer bottle',
    stock: 200,
    batchNumber: 'SANI-7G',
    expiryDate: getFutureDate(24),
  },
  {
    id: 'prod_008',
    name: 'First Aid Box',
    category: 'First Aid',
    price: 1500.0,
    costPrice: 1200.0,
    image: 'https://placehold.co/300x300.png',
    hint: 'first aid kit',
    stock: 30,
    batchNumber: 'FAID-8H',
    expiryDate: getFutureDate(60),
  },
  {
    id: 'prod_009',
    name: 'Vitamin C',
    category: 'Vitamins',
    price: 450.0,
    costPrice: 380.0,
    image: 'https://placehold.co/300x300.png',
    hint: 'vitamin bottle',
    stock: 180,
    batchNumber: 'VITC-9I',
    expiryDate: getFutureDate(15),
  },
  {
    id: 'prod_010',
    name: 'Sunscreen',
    category: 'Personal Care',
    price: 1100.0,
    costPrice: 950.0,
    image: 'https://placehold.co/300x300.png',
    hint: 'sunscreen lotion',
    stock: 90,
    batchNumber: 'SUNS-10J',
    expiryDate: getFutureDate(20),
  },
  {
    id: 'prod_011',
    name: 'Band-Aids',
    category: 'First Aid',
    price: 150.0,
    costPrice: 100.0,
    image: 'https://placehold.co/300x300.png',
    hint: 'adhesive bandage',
    stock: 300,
    batchNumber: 'BNDA-11K',
    expiryDate: getFutureDate(48),
  },
  {
    id: 'prod_012',
    name: 'Glucometer',
    category: 'Medical Devices',
    price: 2500.0,
    costPrice: 2100.0,
    image: 'https://placehold.co/300x300.png',
    hint: 'blood glucose meter',
    stock: 25,
    batchNumber: 'GLUC-12L',
    expiryDate: getFutureDate(72),
  },
  {
    id: 'prod_013',
    name: 'Digital Thermometer',
    category: 'Medical Devices',
    price: 800.0,
    costPrice: 650.0,
    image: 'https://placehold.co/300x300.png',
    hint: 'digital thermometer',
    stock: 65,
    batchNumber: 'THER-13M',
    expiryDate: getFutureDate(72),
  },
  {
    id: 'prod_014',
    name: 'ORS',
    category: 'Health Drink',
    price: 50.0,
    costPrice: 35.0,
    image: 'https://placehold.co/300x300.png',
    hint: 'rehydration salts',
    stock: 500,
    batchNumber: 'ORS-14N',
    expiryDate: getFutureDate(10),
  },
  {
    id: 'prod_015',
    name: 'Face Masks',
    category: 'Personal Care',
    price: 200.0,
    costPrice: 150.0,
    image: 'https://placehold.co/300x300.png',
    hint: 'surgical mask',
    stock: 1000,
    batchNumber: 'MASK-15O',
    expiryDate: getFutureDate(36),
  },
];
