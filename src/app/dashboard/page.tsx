
'use client';

import { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Line, LineChart, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from '@/components/ui/chart';
import type { ChartConfig } from '@/components/ui/chart';
import { useAppSettings } from '@/context/app-settings-context';
import { format, parseISO, subDays, startOfToday, endOfToday, startOfYesterday, endOfYesterday } from 'date-fns';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { SalesRecord } from '@/context/app-settings-context';

type FilterType = 'today' | 'yesterday' | 'week' | 'month' | 'lifetime';

export default function DashboardPage() {
  const { settings } = useAppSettings();
  const [filter, setFilter] = useState<FilterType>('lifetime');

  const dashboardData = useMemo(() => {
    const allSales = settings.sales || [];
    const inventory = settings.inventory || [];
    
    const filteredSales = allSales.filter(sale => {
        const saleDate = parseISO(sale.date);
        const now = new Date();
        switch (filter) {
            case 'today':
                return saleDate >= startOfToday() && saleDate <= endOfToday();
            case 'yesterday':
                 return saleDate >= startOfYesterday() && saleDate <= endOfYesterday();
            case 'week':
                return saleDate >= subDays(now, 7);
            case 'month':
                return saleDate >= subDays(now, 30);
            case 'lifetime':
            default:
                return true;
        }
    });

    // --- Card Metrics ---
    const totalRevenue = filteredSales.reduce((acc, sale) => acc + sale.totalAmount, 0);
    const totalSales = filteredSales.length;
    const totalItemsSold = filteredSales.reduce((acc, sale) => acc + sale.items.reduce((itemAcc, item) => itemAcc + item.quantity, 0), 0);
    const averageSaleValue = totalSales > 0 ? totalRevenue / totalSales : 0;
    
    // --- Sales Overview (Line Chart) ---
    // This chart will always show lifetime monthly sales for context, regardless of filter
    const monthlySales: { [key: string]: number } = {};
    allSales.forEach(sale => {
      const month = format(parseISO(sale.date), 'yyyy-MM');
      monthlySales[month] = (monthlySales[month] || 0) + sale.totalAmount;
    });

    const salesChartData = Object.keys(monthlySales)
      .sort()
      .map(month => ({
        month: format(new Date(month), 'MMM yyyy'),
        sales: monthlySales[month],
      }));

    // --- Top Selling Products (Bar Chart) ---
    const productSales: { [key: string]: { name: string, unitsSold: number, product: any } } = {};
    filteredSales.forEach(sale => {
      sale.items.forEach(item => {
        if (!productSales[item.id]) {
          const product = inventory.find(p => p.id === item.id);
          productSales[item.id] = { name: item.name, unitsSold: 0, product };
        }
        productSales[item.id].unitsSold += item.quantity;
      });
    });

    const topProductsData = Object.values(productSales)
      .sort((a, b) => b.unitsSold - a.unitsSold)
      .slice(0, 5)
      .map((p, i) => ({
          name: p.name,
          sales: p.unitsSold,
          fill: `hsl(var(--chart-${i + 1}))`
      }));

    // --- Sales By Category (Pie Chart) ---
    const categorySales: { [key: string]: number } = {};
    filteredSales.forEach(sale => {
        sale.items.forEach(item => {
            const category = item.category || 'Uncategorized';
            categorySales[category] = (categorySales[category] || 0) + (item.price * item.quantity);
        });
    });

    const salesByCategoryData = Object.keys(categorySales).map((name, i) => ({
        name,
        value: categorySales[name],
        fill: `hsl(var(--chart-${i + 1}))`
    }));

    return {
      totalRevenue,
      totalSales,
      totalItemsSold,
      averageSaleValue,
      salesChartData,
      topProductsData,
      salesByCategoryData
    };
  }, [settings.sales, settings.inventory, filter]);

  const salesChartConfig = {
    sales: { label: 'Sales (PKR)', color: 'hsl(var(--primary))' },
  } satisfies ChartConfig;

  const topProductsChartConfig = {
    sales: { label: 'Units Sold' },
    ...Object.fromEntries(dashboardData.topProductsData.map(p => [p.name, {label: p.name, color: p.fill}]))
  } satisfies ChartConfig;

  const salesByCategoryChartConfig = {
    sales: { label: 'Sales' },
    ...Object.fromEntries(dashboardData.salesByCategoryData.map(p => [p.name, {label: p.name, color: p.fill}]))
  } satisfies ChartConfig;


  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
       <div className="flex items-center justify-between space-y-2">
          <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
          <Tabs value={filter} onValueChange={(value) => setFilter(value as FilterType)}>
            <TabsList>
                <TabsTrigger value="today">Today</TabsTrigger>
                <TabsTrigger value="yesterday">Yesterday</TabsTrigger>
                <TabsTrigger value="week">7 Days</TabsTrigger>
                <TabsTrigger value="month">30 Days</TabsTrigger>
                <TabsTrigger value="lifetime">All Time</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <span className="text-sm text-muted-foreground">PKR</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardData.totalRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
            <span className="text-sm text-muted-foreground">#</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{dashboardData.totalSales}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Sale Value</CardTitle>
            <span className="text-sm text-muted-foreground">PKR</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardData.averageSaleValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Items Sold</CardTitle>
            <span className="text-sm text-muted-foreground">Units</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{dashboardData.totalItemsSold}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Sales Overview (All Time)</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <ChartContainer config={salesChartConfig} className="h-[350px] w-full">
              <LineChart data={dashboardData.salesChartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis tickFormatter={(value) => `PKR ${value / 1000}k`} />
                <Tooltip content={<ChartTooltipContent />} />
                <Line type="monotone" dataKey="sales" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="col-span-4 lg:col-span-3">
          <CardHeader>
            <CardTitle>Top Selling Products</CardTitle>
          </CardHeader>
          <CardContent>
             <ChartContainer config={topProductsChartConfig} className="h-[350px] w-full">
                <BarChart data={dashboardData.topProductsData} layout="vertical" margin={{ left: 10, right: 30 }}>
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
                    <Legend content={<ChartLegendContent nameKey="name" />} />
                    <Pie data={dashboardData.salesByCategoryData} dataKey="value" nameKey="name" innerRadius={80} outerRadius={120} />
                </PieChart>
             </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
