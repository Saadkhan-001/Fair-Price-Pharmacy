
'use client';

import { Bar, BarChart, CartesianGrid, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Line, LineChart } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import type { ChartConfig } from '@/components/ui/chart';

const salesData = [
  { month: 'January', sales: 2200000 },
  { month: 'February', sales: 1900000 },
  { month: 'March', sales: 2500000 },
  { month: 'April', sales: 2350000 },
  { month: 'May', sales: 2800000 },
  { month: 'June', sales: 2650000 },
];

const salesChartConfig = {
  sales: {
    label: 'Sales (PKR)',
    color: 'hsl(var(--primary))',
  },
} satisfies ChartConfig;

const topProductsData = [
  { name: 'Panadol', sales: 250, fill: 'hsl(var(--chart-1))' },
  { name: 'Disprin', sales: 198, fill: 'hsl(var(--chart-2))' },
  { name: 'Cofcol', sales: 150, fill: 'hsl(var(--chart-3))' },
  { name: 'Sanitizer', sales: 125, fill: 'hsl(var(--chart-4))' },
  { name: 'Band-Aids', sales: 110, fill: 'hsl(var(--chart-5))' },
];

const topProductsChartConfig = {
  sales: {
    label: 'Units Sold',
  },
  ...Object.fromEntries(topProductsData.map(p => [p.name, {label: p.name, color: p.fill}]))
} satisfies ChartConfig;


const salesByCategoryData = [
  { name: 'Prescription', value: 550, fill: 'hsl(var(--chart-1))' },
  { name: 'OTC', value: 350, fill: 'hsl(var(--chart-2))' },
  { name: 'Personal Care', value: 250, fill: 'hsl(var(--chart-3))' },
  { name: 'First Aid', value: 150, fill: 'hsl(var(--chart-4))' },
];

const salesByCategoryChartConfig = {
  sales: {
    label: 'Sales',
  },
  ...Object.fromEntries(salesByCategoryData.map(p => [p.name, {label: p.name, color: p.fill}]))
} satisfies ChartConfig;

export default function DashboardPage() {
  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
       <div className="flex items-center justify-between space-y-2">
          <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <span className="text-sm text-muted-foreground">PKR</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">15,432,190</div>
            <p className="text-xs text-muted-foreground">+15.2% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Prescriptions Filled</CardTitle>
            <span className="text-sm text-muted-foreground">#</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+1890</div>
            <p className="text-xs text-muted-foreground">+12.5% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Sale Value</CardTitle>
            <span className="text-sm text-muted-foreground">PKR</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4,120</div>
            <p className="text-xs text-muted-foreground">+3.1% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">New Customers</CardTitle>
            <span className="text-sm text-muted-foreground">#</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+345</div>
            <p className="text-xs text-muted-foreground">+15 since last hour</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Sales Overview</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <ChartContainer config={salesChartConfig} className="h-[350px] w-full">
              <LineChart data={salesData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis />
                <Tooltip content={<ChartTooltipContent />} />
                <Line type="monotone" dataKey="sales" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="col-span-4 lg:col-span-3">
          <CardHeader>
            <CardTitle>Top Selling Medicines</CardTitle>
          </CardHeader>
          <CardContent>
             <ChartContainer config={topProductsChartConfig} className="h-[350px] w-full">
                <BarChart data={topProductsData} layout="vertical" margin={{ left: 10, right: 30 }}>
                    <CartesianGrid horizontal={false} />
                    <YAxis dataKey="name" type="category" tickLine={false} axisLine={false} tickMargin={8} width={80} />
                    <XAxis dataKey="sales" type="number" hide />
                    <Tooltip cursor={{fill: 'hsl(var(--muted))'}} content={<ChartTooltipContent hideLabel />} />
                    <Bar dataKey="sales" radius={5} />
                </BarChart>
             </ChartContainer>
          </CardContent>
        </Card>

         <Card className="col-span-4 lg:col-span-7">
          <CardHeader>
            <CardTitle>Sales by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={salesByCategoryChartConfig} className="h-[350px] w-full">
                <PieChart>
                    <Tooltip content={<ChartTooltipContent hideLabel />} />
                    <Pie data={salesByCategoryData} dataKey="value" nameKey="name" innerRadius={80} outerRadius={120} />
                </PieChart>
             </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
