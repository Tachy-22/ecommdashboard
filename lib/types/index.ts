export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  sku: string;
  category: string;
  subcategory?: string;
  brand: string;
  images: string[];
  variants: ProductVariant[];
  inventory: ProductInventory;
  status: 'active' | 'inactive' | 'draft';
  featured: boolean;
  tags: string[];
  seoTitle?: string;
  seoDescription?: string;
  weight?: number;
  dimensions?: ProductDimensions;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductVariant {
  id: string;
  productId: string;
  name: string;
  sku: string;
  price: number;
  compareAtPrice?: number;
  inventory: number;
  options: VariantOption[];
  image?: string;
}

export interface VariantOption {
  name: string;
  value: string;
}

export interface ProductInventory {
  quantity: number;
  reserved: number;
  available: number;
  lowStockThreshold: number;
  trackInventory: boolean;
}

export interface ProductDimensions {
  length: number;
  width: number;
  height: number;
  unit: 'cm' | 'in';
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customer: Customer;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  shipping: number;
  discount: number;
  total: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  fulfillmentStatus: FulfillmentStatus;
  shippingAddress: Address;
  billingAddress: Address;
  notes?: string;
  trackingNumber?: string;
  createdAt: Date;
  updatedAt: Date;
  estimatedDelivery?: Date;
}

export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded' | 'partially_refunded';
export type FulfillmentStatus = 'unfulfilled' | 'partially_fulfilled' | 'fulfilled';

export interface OrderItem {
  id: string;
  productId: string;
  variantId?: string;
  product: Product;
  variant?: ProductVariant;
  quantity: number;
  price: number;
  total: number;
}

export interface Customer {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  dateOfBirth?: Date;
  gender?: 'male' | 'female' | 'other';
  addresses: Address[];
  defaultAddressId?: string;
  orders: Order[];
  totalSpent: number;
  orderCount: number;
  averageOrderValue: number;
  customerLifetimeValue: number;
  segment: CustomerSegment;
  tags: string[];
  notes?: string;
  acceptsMarketing: boolean;
  createdAt: Date;
  lastOrderAt?: Date;
  status: 'active' | 'inactive';
}

export type CustomerSegment = 'new' | 'returning' | 'vip' | 'at_risk' | 'loyal';

export interface Address {
  id: string;
  customerId?: string;
  firstName: string;
  lastName: string;
  company?: string;
  address1: string;
  address2?: string;
  city: string;
  province: string;
  country: string;
  zip: string;
  phone?: string;
  isDefault: boolean;
}

export interface Analytics {
  period: 'today' | '7d' | '30d' | '90d' | '1y';
  revenue: AnalyticsMetric;
  orders: AnalyticsMetric;
  customers: AnalyticsMetric;
  averageOrderValue: AnalyticsMetric;
  conversionRate: AnalyticsMetric;
  topProducts: ProductPerformance[];
  salesByCategory: CategorySales[];
  salesByRegion: RegionSales[];
  revenueChart: ChartDataPoint[];
  ordersChart: ChartDataPoint[];
}

export interface AnalyticsMetric {
  current: number;
  previous: number;
  change: number;
  changePercentage: number;
}

export interface ChartDataPoint {
  date: string;
  value: number;
  label?: string;
}

export interface ProductPerformance {
  product: Product;
  revenue: number;
  units: number;
  orders: number;
}

export interface CategorySales {
  category: string;
  revenue: number;
  percentage: number;
}

export interface RegionSales {
  region: string;
  revenue: number;
  orders: number;
  customers: number;
}

export interface Inventory {
  id: string;
  productId: string;
  variantId?: string;
  location: string;
  quantity: number;
  reserved: number;
  available: number;
  committed: number;
  incoming: number;
  lastMovement?: InventoryMovement;
  updatedAt: Date;
}

export interface InventoryMovement {
  id: string;
  productId: string;
  variantId?: string;
  type: 'sale' | 'return' | 'adjustment' | 'restock' | 'damage' | 'transfer';
  quantity: number;
  reason?: string;
  reference?: string;
  createdAt: Date;
}

export interface Supplier {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: Address;
  products: string[];
  status: 'active' | 'inactive';
}

export interface Coupon {
  id: string;
  code: string;
  type: 'percentage' | 'fixed' | 'free_shipping';
  value: number;
  minimumAmount?: number;
  maximumAmount?: number;
  usageLimit?: number;
  usageCount: number;
  customerLimit?: number;
  status: 'active' | 'inactive' | 'expired';
  startsAt: Date;
  expiresAt?: Date;
  createdAt: Date;
}

export interface Review {
  id: string;
  productId: string;
  customerId: string;
  customer: Customer;
  rating: number;
  title: string;
  content: string;
  images?: string[];
  verified: boolean;
  helpful: number;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: Date;
}

export interface Notification {
  id: string;
  type: 'order' | 'inventory' | 'customer' | 'system';
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high';
  read: boolean;
  actionUrl?: string;
  createdAt: Date;
}

export interface DashboardFilters {
  dateRange: {
    from: Date;
    to: Date;
  };
  status?: string[];
  category?: string[];
  customer?: string[];
}

export interface TableColumn<T = any> {
  id: keyof T;
  label: string;
  sortable?: boolean;
  searchable?: boolean;
  render?: (value: any, row: T) => React.ReactNode;
}

export interface PaginationInfo {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface SearchFilters {
  query?: string;
  category?: string;
  status?: string;
  dateFrom?: Date;
  dateTo?: Date;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}