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
    name: 'Espresso',
    category: 'Coffee',
    price: 975.00,
    image: 'https://placehold.co/300x300.png',
    hint: 'coffee cup',
  },
  {
    id: 'prod_002',
    name: 'Latte',
    category: 'Coffee',
    price: 1250.00,
    image: 'https://placehold.co/300x300.png',
    hint: 'latte art',
  },
  {
    id: 'prod_003',
    name: 'Cappuccino',
    category: 'Coffee',
    price: 1250.00,
    image: 'https://placehold.co/300x300.png',
    hint: 'cappuccino foam',
  },
  {
    id: 'prod_004',
    name: 'Iced Coffee',
    category: 'Coffee',
    price: 1100.00,
    image: 'https://placehold.co/300x300.png',
    hint: 'iced coffee',
  },
  {
    id: 'prod_005',
    name: 'Croissant',
    category: 'Pastry',
    price: 835.00,
    image: 'https://placehold.co/300x300.png',
    hint: 'croissant pastry',
  },
  {
    id: 'prod_006',
    name: 'Muffin',
    category: 'Pastry',
    price: 765.00,
    image: 'https://placehold.co/300x300.png',
    hint: 'blueberry muffin',
  },
  {
    id: 'prod_007',
    name: 'Scone',
    category: 'Pastry',
    price: 900.00,
    image: 'https://placehold.co/300x300.png',
    hint: 'scone jam',
  },
  {
    id: 'prod_008',
    name: 'Bagel',
    category: 'Pastry',
    price: 975.00,
    image: 'https://placehold.co/300x300.png',
    hint: 'bagel cream cheese',
  },
  {
    id: 'prod_009',
    name: 'Orange Juice',
    category: 'Beverage',
    price: 1100.00,
    image: 'https://placehold.co/300x300.png',
    hint: 'orange juice',
  },
  {
    id: 'prod_010',
    name: 'Green Tea',
    category: 'Beverage',
    price: 835.00,
    image: 'https://placehold.co/300x300.png',
    hint: 'green tea',
  },
  {
    id: 'prod_011',
    name: 'Sparkling Water',
    category: 'Beverage',
    price: 700.00,
    image: 'https://placehold.co/300x300.png',
    hint: 'water bottle',
  },
  {
    id: 'prod_012',
    name: 'Yogurt Parfait',
    category: 'Breakfast',
    price: 1530.00,
    image: 'https://placehold.co/300x300.png',
    hint: 'yogurt parfait',
  },
  {
    id: 'prod_013',
    name: 'Oatmeal',
    category: 'Breakfast',
    price: 1400.00,
    image: 'https://placehold.co/300x300.png',
    hint: 'oatmeal bowl',
  },
  {
    id: 'prod_014',
    name: 'Turkey Sandwich',
    category: 'Lunch',
    price: 2360.00,
    image: 'https://placehold.co/300x300.png',
    hint: 'turkey sandwich',
  },
  {
    id: 'prod_015',
    name: 'Caesar Salad',
    category: 'Lunch',
    price: 2500.00,
    image: 'https://placehold.co/300x300.png',
    hint: 'caesar salad',
  },
];
