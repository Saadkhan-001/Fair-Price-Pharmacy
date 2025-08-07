export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  image: string;
  hint: string;
};

export const products: Product[] = [
  {
    id: 'prod_001',
    name: 'Panadol',
    category: 'Pain Relief',
    price: 90.00,
    image: 'https://placehold.co/300x300.png',
    hint: 'painkiller pills',
  },
  {
    id: 'prod_002',
    name: 'Disprin',
    category: 'Pain Relief',
    price: 60.00,
    image: 'https://placehold.co/300x300.png',
    hint: 'aspirin tablets',
  },
  {
    id: 'prod_003',
    name: 'Cofcol',
    category: 'Cold & Flu',
    price: 120.00,
    image: 'https://placehold.co/300x300.png',
    hint: 'cough syrup',
  },
  {
    id: 'prod_004',
    name: 'Arinac',
    category: 'Pain Relief',
    price: 150.00,
    image: 'https://placehold.co/300x300.png',
    hint: 'pain relief',
  },
  {
    id: 'prod_005',
    name: 'Flagyl',
    category: 'Antibiotic',
    price: 250.00,
    image: 'https://placehold.co/300x300.png',
    hint: 'antibiotic medicine',
  },
  {
    id: 'prod_006',
    name: 'Medicated Shampoo',
    category: 'Personal Care',
    price: 765.00,
    image: 'https://placehold.co/300x300.png',
    hint: 'shampoo bottle',
  },
  {
    id: 'prod_007',
    name: 'Hand Sanitizer',
    category: 'Personal Care',
    price: 250.00,
    image: 'https://placehold.co/300x300.png',
    hint: 'sanitizer bottle',
  },
  {
    id: 'prod_008',
    name: 'First Aid Box',
    category: 'First Aid',
    price: 1500.00,
    image: 'https://placehold.co/300x300.png',
    hint: 'first aid kit',
  },
  {
    id: 'prod_009',
    name: 'Vitamin C',
    category: 'Vitamins',
    price: 450.00,
    image: 'https://placehold.co/300x300.png',
    hint: 'vitamin bottle',
  },
  {
    id: 'prod_010',
    name: 'Sunscreen',
    category: 'Personal Care',
    price: 1100.00,
    image: 'https://placehold.co/300x300.png',
    hint: 'sunscreen lotion',
  },
  {
    id: 'prod_011',
    name: 'Band-Aids',
    category: 'First Aid',
    price: 150.00,
    image: 'https://placehold.co/300x300.png',
    hint: 'adhesive bandage',
  },
  {
    id: 'prod_012',
    name: 'Glucometer',
    category: 'Medical Devices',
    price: 2500.00,
    image: 'https://placehold.co/300x300.png',
    hint: 'blood glucose meter',
  },
  {
    id: 'prod_013',
    name: 'Digital Thermometer',
    category: 'Medical Devices',
    price: 800.00,
    image: 'https://placehold.co/300x300.png',
    hint: 'digital thermometer',
  },
  {
    id: 'prod_014',
    name: 'ORS',
    category: 'Health Drink',
    price: 50.00,
    image: 'https://placehold.co/300x300.png',
    hint: 'rehydration salts',
  },
  {
    id: 'prod_015',
    name: 'Face Masks',
    category: 'Personal Care',
    price: 200.00,
    image: 'https://placehold.co/300x300.png',
    hint: 'surgical mask',
  },
];
