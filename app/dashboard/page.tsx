'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  DollarSign,
  ShoppingCart,
  Users,
  TrendingUp,
  Package,
  AlertTriangle,
  Star
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { MetricCard } from '@/components/charts/metric-card';
import { RevenueChart } from '@/components/charts/revenue-chart';
import { CategoryChart } from '@/components/charts/category-chart';
import { useDashboardStore } from '@/lib/stores/dashboard-store';
import { MockApiService } from '@/lib/services/mock-api';

export default function DashboardPage() {
  const [kpis, setKpis] = useState<any>(null);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [lowStockProducts, setLowStockProducts] = useState<any[]>([]);
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const { analytics, fetchAnalytics } = useDashboardStore();

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);

        // Load all dashboard data in parallel
        const [
          kpisData,
          ,
          ordersData,
          lowStockData,
          topProductsData
        ] = await Promise.all([
          MockApiService.getDashboardKPIs(),
          fetchAnalytics('30d'),
          MockApiService.getRecentOrders(5),
          MockApiService.getLowStockProducts(),
          MockApiService.getTopSellingProducts(5)
        ]);

        setKpis(kpisData);
        setRecentOrders(ordersData);
        setLowStockProducts(lowStockData.slice(0, 5));
        setTopProducts(topProductsData);

      } catch (error) {
        console.error('Failed to load dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, [fetchAnalytics]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'yellow';
      case 'confirmed': return 'blue';
      case 'processing': return 'orange';
      case 'shipped': return 'purple';
      case 'delivered': return 'green';
      case 'cancelled': return 'red';
      default: return 'gray';
    }
  };

  return (
    <div className="flex-1 space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back! Here's what's happening with your store.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline">Export Report</Button>
          <Button>View Analytics</Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Revenue"
          value={kpis?.revenue?.value ? `$${kpis.revenue.value.toLocaleString()}` : '$0'}
          change={kpis?.revenue?.change}
          changeLabel="from last month"
          icon={DollarSign}
          loading={loading}
        />
        <MetricCard
          title="Orders"
          value={kpis?.orders?.value || 0}
          change={kpis?.orders?.change}
          changeLabel="from last month"
          icon={ShoppingCart}
          loading={loading}
        />
        <MetricCard
          title="New Customers"
          value={kpis?.customers?.value || 0}
          change={kpis?.customers?.change}
          changeLabel="from last month"
          icon={Users}
          loading={loading}
        />
        <MetricCard
          title="Conversion Rate"
          value={kpis?.conversionRate?.value ? `${kpis.conversionRate.value.toFixed(1)}%` : '0%'}
          change={kpis?.conversionRate?.change}
          changeLabel="from last month"
          icon={TrendingUp}
          loading={loading}
        />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-">
        <div className="lg:col-span-3">
          <RevenueChart
            data={analytics?.revenueChart || []}
            title="Revenue Trend (30 Days)"
            loading={loading}
          />
        </div>
        {/* <div className="lg:col-span-2">
          <CategoryChart
            data={analytics?.salesByCategory || []}
            title="Sales by Category"
            loading={loading}
          />
        </div> */}
      </div>

      {/* Quick Stats & Lists */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Recent Orders */}
        <Card className="col-span-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-base font-medium">Recent Orders</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-muted rounded-full animate-pulse" />
                  <div className="flex-1 space-y-1">
                    <div className="h-3 bg-muted rounded animate-pulse w-20" />
                    <div className="h-2 bg-muted rounded animate-pulse w-16" />
                  </div>
                  <div className="h-5 w-12 bg-muted rounded animate-pulse" />
                </div>
              ))
            ) : (
              recentOrders.map((order) => (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center space-x-3"
                >
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="text-xs">
                      {order.customer.firstName[0]}{order.customer.lastName[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {order.orderNumber}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      ${order.total.toFixed(2)}
                    </p>
                  </div>
                  <Badge variant={getStatusColor(order.status) as any}>
                    {order.status}
                  </Badge>
                </motion.div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Low Stock Alert */}
        <Card className="col-span-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-base font-medium">Low Stock Alert</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-muted rounded animate-pulse" />
                  <div className="flex-1 space-y-1">
                    <div className="h-3 bg-muted rounded animate-pulse w-24" />
                    <div className="h-2 bg-muted rounded animate-pulse w-16" />
                  </div>
                  <div className="h-5 w-8 bg-muted rounded animate-pulse" />
                </div>
              ))
            ) : (
              lowStockProducts.map((product) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center space-x-3"
                >
                  <div className="w-8 h-8 bg-muted rounded flex items-center justify-center">
                    <Package className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {product.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      SKU: {product.sku}
                    </p>
                  </div>
                  <Badge variant="destructive" className="text-xs">
                    {product.inventory.available}
                  </Badge>
                </motion.div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Top Products */}
        <Card className="col-span-1">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-base font-medium">Top Products</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-muted rounded animate-pulse" />
                  <div className="flex-1 space-y-1">
                    <div className="h-3 bg-muted rounded animate-pulse w-20" />
                    <div className="h-2 bg-muted rounded animate-pulse w-16" />
                  </div>
                  <div className="h-5 w-12 bg-muted rounded animate-pulse" />
                </div>
              ))
            ) : (
              topProducts.map((product, index) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center space-x-3"
                >
                  <div className="w-8 h-8 bg-primary/10 rounded flex items-center justify-center">
                    <span className="text-xs font-bold text-primary">#{index + 1}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {product.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      ${product.price.toFixed(2)}
                    </p>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {product.inventory.available} left
                  </Badge>
                </motion.div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-medium">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Button variant="outline" className="justify-start" asChild>
              <a href="/dashboard/products">
                <Package className="mr-2 h-4 w-4" />
                Add Product
              </a>
            </Button>
            <Button variant="outline" className="justify-start" asChild>
              <a href="/dashboard/orders">
                <ShoppingCart className="mr-2 h-4 w-4" />
                Process Orders
              </a>
            </Button>
            <Button variant="outline" className="justify-start" asChild>
              <a href="/dashboard/customers">
                <Users className="mr-2 h-4 w-4" />
                View Customers
              </a>
            </Button>
            <Button variant="outline" className="justify-start" asChild>
              <a href="/dashboard/analytics">
                <TrendingUp className="mr-2 h-4 w-4" />
                View Reports
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}