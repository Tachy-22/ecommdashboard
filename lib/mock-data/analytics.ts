import { faker } from '@faker-js/faker';
import { 
  Analytics, 
  AnalyticsMetric, 
  ChartDataPoint, 
  ProductPerformance, 
  CategorySales, 
  RegionSales 
} from '../types';
import { mockOrders } from './orders';
import { mockProducts } from './products';
import { mockCustomers } from './customers';

function calculateMetric(current: number, previous: number): AnalyticsMetric {
  const change = current - previous;
  const changePercentage = previous > 0 ? (change / previous) * 100 : 0;
  
  return {
    current,
    previous,
    change,
    changePercentage
  };
}

function getDateRange(period: 'today' | '7d' | '30d' | '90d' | '1y') {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  
  switch (period) {
    case 'today':
      return {
        current: { from: today, to: now },
        previous: { 
          from: new Date(today.getTime() - 24 * 60 * 60 * 1000), 
          to: today 
        }
      };
    case '7d':
      const week = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
      return {
        current: { from: week, to: now },
        previous: { 
          from: new Date(week.getTime() - 7 * 24 * 60 * 60 * 1000), 
          to: week 
        }
      };
    case '30d':
      const month = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
      return {
        current: { from: month, to: now },
        previous: { 
          from: new Date(month.getTime() - 30 * 24 * 60 * 60 * 1000), 
          to: month 
        }
      };
    case '90d':
      const quarter = new Date(today.getTime() - 90 * 24 * 60 * 60 * 1000);
      return {
        current: { from: quarter, to: now },
        previous: { 
          from: new Date(quarter.getTime() - 90 * 24 * 60 * 60 * 1000), 
          to: quarter 
        }
      };
    case '1y':
      const year = new Date(today.getTime() - 365 * 24 * 60 * 60 * 1000);
      return {
        current: { from: year, to: now },
        previous: { 
          from: new Date(year.getTime() - 365 * 24 * 60 * 60 * 1000), 
          to: year 
        }
      };
    default:
      return {
        current: { from: today, to: now },
        previous: { from: new Date(today.getTime() - 24 * 60 * 60 * 1000), to: today }
      };
  }
}

function getOrdersInRange(from: Date, to: Date) {
  return mockOrders.filter(o => 
    o.createdAt >= from && 
    o.createdAt <= to &&
    o.paymentStatus === 'paid'
  );
}

function generateChartData(period: 'today' | '7d' | '30d' | '90d' | '1y', type: 'revenue' | 'orders'): ChartDataPoint[] {
  const now = new Date();
  const points: ChartDataPoint[] = [];
  
  let days: number;
  let format: Intl.DateTimeFormatOptions;
  
  switch (period) {
    case 'today':
      days = 1;
      format = { hour: '2-digit', minute: '2-digit' };
      // Generate hourly data for today
      for (let i = 23; i >= 0; i--) {
        const date = new Date(now.getTime() - i * 60 * 60 * 1000);
        const value = type === 'revenue' ? 
          faker.number.float({ min: 100, max: 2000, fractionDigits: 2 }) :
          faker.number.int({ min: 1, max: 20 });
        
        points.push({
          date: date.toLocaleTimeString('en-US', format),
          value,
          label: date.toLocaleTimeString('en-US', format)
        });
      }
      break;
      
    case '7d':
      days = 7;
      format = { weekday: 'short' };
      break;
      
    case '30d':
      days = 30;
      format = { month: 'short', day: 'numeric' };
      break;
      
    case '90d':
      days = 90;
      format = { month: 'short', day: 'numeric' };
      break;
      
    case '1y':
      days = 365;
      format = { month: 'short' };
      break;
      
    default:
      days = 7;
      format = { weekday: 'short' };
  }
  
  if (period !== 'today') {
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const value = type === 'revenue' ? 
        faker.number.float({ min: 500, max: 15000, fractionDigits: 2 }) :
        faker.number.int({ min: 5, max: 100 });
      
      points.push({
        date: date.toLocaleDateString('en-US', format),
        value,
        label: date.toLocaleDateString('en-US', format)
      });
    }
  }
  
  return points;
}

export function generateAnalytics(period: 'today' | '7d' | '30d' | '90d' | '1y' = '30d'): Analytics {
  const dateRange = getDateRange(period);
  
  const currentOrders = getOrdersInRange(dateRange.current.from, dateRange.current.to);
  const previousOrders = getOrdersInRange(dateRange.previous.from, dateRange.previous.to);
  
  const currentRevenue = currentOrders.reduce((sum, o) => sum + o.total, 0);
  const previousRevenue = previousOrders.reduce((sum, o) => sum + o.total, 0);
  
  const currentOrderCount = currentOrders.length;
  const previousOrderCount = previousOrders.length;
  
  const currentCustomers = new Set(currentOrders.map(o => o.customerId)).size;
  const previousCustomers = new Set(previousOrders.map(o => o.customerId)).size;
  
  const currentAOV = currentOrderCount > 0 ? currentRevenue / currentOrderCount : 0;
  const previousAOV = previousOrderCount > 0 ? previousRevenue / previousOrderCount : 0;
  
  // Mock conversion rate
  const currentConversionRate = faker.number.float({ min: 1.5, max: 4.5, fractionDigits: 2 });
  const previousConversionRate = faker.number.float({ min: 1.5, max: 4.5, fractionDigits: 2 });
  
  return {
    period,
    revenue: calculateMetric(currentRevenue, previousRevenue),
    orders: calculateMetric(currentOrderCount, previousOrderCount),
    customers: calculateMetric(currentCustomers, previousCustomers),
    averageOrderValue: calculateMetric(currentAOV, previousAOV),
    conversionRate: calculateMetric(currentConversionRate, previousConversionRate),
    topProducts: generateTopProducts(),
    salesByCategory: generateSalesByCategory(),
    salesByRegion: generateSalesByRegion(),
    revenueChart: generateChartData(period, 'revenue'),
    ordersChart: generateChartData(period, 'orders')
  };
}

function generateTopProducts(): ProductPerformance[] {
  return mockProducts
    .slice(0, 20)
    .map(product => ({
      product,
      revenue: faker.number.float({ min: 1000, max: 50000, fractionDigits: 2 }),
      units: faker.number.int({ min: 10, max: 500 }),
      orders: faker.number.int({ min: 5, max: 200 })
    }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 10);
}

function generateSalesByCategory(): CategorySales[] {
  const categories = ['Electronics', 'Clothing', 'Home & Garden', 'Sports & Outdoors', 'Beauty & Personal Care'];
  const totalRevenue = faker.number.float({ min: 100000, max: 500000, fractionDigits: 2 });
  
  return categories.map(category => {
    const percentage = faker.number.float({ min: 10, max: 30, fractionDigits: 1 });
    return {
      category,
      revenue: (totalRevenue * percentage) / 100,
      percentage
    };
  });
}

function generateSalesByRegion(): RegionSales[] {
  const regions = ['North America', 'Europe', 'Asia Pacific', 'South America', 'Africa'];
  
  return regions.map(region => ({
    region,
    revenue: faker.number.float({ min: 10000, max: 200000, fractionDigits: 2 }),
    orders: faker.number.int({ min: 50, max: 1000 }),
    customers: faker.number.int({ min: 25, max: 500 })
  }));
}

export const mockAnalytics = {
  today: generateAnalytics('today'),
  '7d': generateAnalytics('7d'),
  '30d': generateAnalytics('30d'),
  '90d': generateAnalytics('90d'),
  '1y': generateAnalytics('1y')
};

export function getAnalytics(period: 'today' | '7d' | '30d' | '90d' | '1y' = '30d'): Analytics {
  return mockAnalytics[period];
}

export function getDashboardKPIs() {
  const analytics = getAnalytics('30d');
  
  return {
    revenue: {
      value: analytics.revenue.current,
      change: analytics.revenue.changePercentage,
      icon: 'DollarSign',
      label: 'Revenue (30d)'
    },
    orders: {
      value: analytics.orders.current,
      change: analytics.orders.changePercentage,
      icon: 'ShoppingCart',
      label: 'Orders (30d)'
    },
    customers: {
      value: analytics.customers.current,
      change: analytics.customers.changePercentage,
      icon: 'Users',
      label: 'New Customers (30d)'
    },
    conversionRate: {
      value: analytics.conversionRate.current,
      change: analytics.conversionRate.changePercentage,
      icon: 'TrendingUp',
      label: 'Conversion Rate'
    }
  };
}