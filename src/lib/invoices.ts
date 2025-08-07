export type Invoice = {
  id: string;
  customerName: string;
  customerEmail: string;
  date: string;
  dueDate: string;
  amount: number;
  status: 'Paid' | 'Pending' | 'Overdue';
};

export const invoices: Invoice[] = [
  {
    id: 'INV-001',
    customerName: 'Alice Johnson',
    customerEmail: 'alice@example.com',
    date: '2024-05-01',
    dueDate: '2024-05-31',
    amount: 5500.0,
    status: 'Paid',
  },
  {
    id: 'INV-002',
    customerName: 'Bob Williams',
    customerEmail: 'bob@example.com',
    date: '2024-05-15',
    dueDate: '2024-06-15',
    amount: 12500.0,
    status: 'Pending',
  },
  {
    id: 'INV-003',
    customerName: 'Charlie Brown',
    customerEmail: 'charlie@example.com',
    date: '2024-04-20',
    dueDate: '2024-05-20',
    amount: 7800.0,
    status: 'Overdue',
  },
    {
    id: 'INV-004',
    customerName: 'Diana Prince',
    customerEmail: 'diana@example.com',
    date: '2024-05-25',
    dueDate: '2024-06-25',
    amount: 25000.0,
    status: 'Pending',
  },
    {
    id: 'INV-005',
    customerName: 'Alice Johnson',
    customerEmail: 'alice@example.com',
    date: '2024-05-28',
    dueDate: '2024-06-28',
    amount: 3200.0,
    status: 'Pending',
  },
];
