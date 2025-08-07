export type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  since: string;
};

export const customers: Customer[] = [
  {
    id: 'cust_001',
    name: 'Alice Johnson',
    email: 'alice@example.com',
    phone: '+92 300 1234567',
    since: '2023-01-15',
  },
  {
    id: 'cust_002',
    name: 'Bob Williams',
    email: 'bob@example.com',
    phone: '+92 333 8765432',
    since: '2023-02-20',
  },
  {
    id: 'cust_003',
    name: 'Charlie Brown',
    email: 'charlie@example.com',
    phone: '+92 321 5555555',
    since: '2023-03-10',
  },
    {
    id: 'cust_004',
    name: 'Diana Prince',
    email: 'diana@example.com',
    phone: '+92 345 1112233',
    since: '2023-04-05',
  },
  {
    id: 'cust_005',
    name: 'Ethan Hunt',
    email: 'ethan@example.com',
    phone: '+92 312 9876543',
    since: '2023-05-21',
  },
];
