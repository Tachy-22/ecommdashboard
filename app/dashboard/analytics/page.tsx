'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Calendar,
  Download,
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Users,
  Package
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { MetricCard } from '@/components/charts/metric-card';
import { RevenueChart } from '@/components/charts/revenue-chart';
import { CategoryChart } from '@/components/charts/category-chart';
import { useDashboardStore } from '@/lib/stores/dashboard-store';
import { MockApiService } from '@/lib/services/mock-api';

export default function AnalyticsPage() {
  const [period, setPeriod] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [loading, setLoading] = useState(true);
  const { analytics, fetchAnalytics } = useDashboardStore();

  useEffect(() => {
    loadAnalytics();
  }, [period]);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      await fetchAnalytics(period);
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const result = await MockApiService.exportData('analytics', { period });
      console.log('Analytics export initiated:', result.filename);
    } catch (error) {
      console.error('Failed to export analytics:', error);
    }
  };

  const getPeriodLabel = (p: string) => {
    switch (p) {
      case '7d': return 'Last 7 days';
      case '30d': return 'Last 30 days';
      case '90d': return 'Last 90 days';
      case '1y': return 'Last year';
      default: return 'Last 30 days';
    }
  };

  return (
    <div className="flex-1 space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground">
            Comprehensive insights into your business performance.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Select value={period} onValueChange={(value: any) => setPeriod(value)}>
            <SelectTrigger className="w-[180px]">
              <Calendar className="mr-2 h-4 w-4" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="1y">Last year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Revenue"
          value={analytics?.revenue?.current ? `$${analytics.revenue.current.toLocaleString()}` : '$0'}
          change={analytics?.revenue?.changePercentage}
          changeLabel={`vs previous ${getPeriodLabel(period).toLowerCase()}`}
          icon={DollarSign}
          loading={loading}
        />
        <MetricCard
          title="Orders"
          value={analytics?.orders?.current || 0}
          change={analytics?.orders?.changePercentage}
          changeLabel={`vs previous ${getPeriodLabel(period).toLowerCase()}`}
          icon={ShoppingCart}
          loading={loading}
        />
        <MetricCard
          title="New Customers"
          value={analytics?.customers?.current || 0}
          change={analytics?.customers?.changePercentage}
          changeLabel={`vs previous ${getPeriodLabel(period).toLowerCase()}`}
          icon={Users}
          loading={loading}
        />
        <MetricCard
          title="Avg Order Value"
          value={analytics?.averageOrderValue?.current ? `$${analytics.averageOrderValue.current.toFixed(2)}` : '$0'}
          change={analytics?.averageOrderValue?.changePercentage}
          changeLabel={`vs previous ${getPeriodLabel(period).toLowerCase()}`}
          icon={TrendingUp}
          loading={loading}
        />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-3">
        <motion.div
          className="lg:col-span-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <RevenueChart
            data={analytics?.revenueChart || []}
            title={`Revenue Trend (${getPeriodLabel(period)})`}
            loading={loading}
          />
        </motion.div>
        <motion.div
          className="lg:col-span-1"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <CategoryChart
            data={analytics?.salesByCategory || []}
            title="Sales by Category"
            loading={loading}
          />
        </motion.div>
      </div>

      {/* Additional Analytics */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Top Products */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Package className="mr-2 h-5 w-5" />
                Top Products
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-muted rounded animate-pulse" />
                      <div className="flex-1 space-y-1">
                        <div className="h-3 bg-muted rounded animate-pulse w-24" />
                        <div className="h-2 bg-muted rounded animate-pulse w-16" />
                      </div>
                      <div className="h-4 w-12 bg-muted rounded animate-pulse" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {analytics?.topProducts?.slice(0, 5).map((item, index) => (
                    <div key={item.product.id} className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-primary/10 rounded flex items-center justify-center">
                        <span className="text-xs font-bold text-primary">#{index + 1}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{item.product.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {item.units} units sold
                        </p>
                      </div>
                      <div className="text-sm font-medium">
                        ${item.revenue.toLocaleString()}
                      </div>
                    </div>
                  )) || []}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Sales by Region */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="mr-2 h-5 w-5" />
                Sales by Region
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="h-3 bg-muted rounded animate-pulse w-20" />
                      </div>
                      <div className="h-4 w-16 bg-muted rounded animate-pulse" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {analytics?.salesByRegion?.map((region) => (
                    <div key={region.region} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="text-sm font-medium">{region.region}</div>
                        <Badge variant="secondary" className="text-xs">
                          {region.orders} orders
                        </Badge>
                      </div>
                      <div className="text-sm font-medium">
                        ${region.revenue.toLocaleString()}
                      </div>
                    </div>
                  )) || []}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Performance Insights */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.4 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>Performance Insights</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-4 w-4 text-green-600" />
                  <span className="text-sm font-medium">Conversion Rate</span>
                </div>
                <p className="text-2xl font-bold">
                  {analytics?.conversionRate?.current?.toFixed(1) || 0}%
                </p>
                <p className="text-xs text-muted-foreground">
                  {(analytics?.conversionRate?.changePercentage ?? 0) > 0 ? '+' : ''}
                  {analytics?.conversionRate?.changePercentage?.toFixed(1) ?? '0'}% 
                  vs previous period
                </p>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <ShoppingCart className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-medium">Cart Abandonment</span>
                </div>
                <p className="text-2xl font-bold">68.5%</p>
                <p className="text-xs text-muted-foreground">
                  -2.3% vs previous period
                </p>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Users className="h-4 w-4 text-purple-600" />
                  <span className="text-sm font-medium">Return Customers</span>
                </div>
                <p className="text-2xl font-bold">24.8%</p>
                <p className="text-xs text-muted-foreground">
                  +5.1% vs previous period
                </p>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Package className="h-4 w-4 text-orange-600" />
                  <span className="text-sm font-medium">Products Sold</span>
                </div>
                <p className="text-2xl font-bold">
                  {analytics?.topProducts?.reduce((sum, p) => sum + p.units, 0) || 0}
                </p>
                <p className="text-xs text-muted-foreground">
                  +12.4% vs previous period
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}