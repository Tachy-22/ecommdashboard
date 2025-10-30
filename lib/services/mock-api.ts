// Mock API service layer with realistic delays and error simulation
import { 
  getProducts, 
  getProductById, 
  getLowStockProducts,
  getTopSellingProducts,
  mockProducts 
} from '../mock-data/products';
import { 
  getCustomers, 
  getCustomerById, 
  getTopCustomers,
  getCustomerSegmentStats,
  getNewCustomersThisMonth,
  getCustomersAtRisk 
} from '../mock-data/customers';
import { 
  getOrders, 
  getOrderById, 
  getRecentOrders,
  getPendingOrders,
  getOrdersRequiringAttention,
  getOrdersByDateRange,
  getOrderStatusCounts,
  getTotalRevenue,
  getAverageOrderValue 
} from '../mock-data/orders';
import { 
  getAnalytics, 
  getDashboardKPIs 
} from '../mock-data/analytics';
import { generateReviews } from '../mock-data/reviews';
import { generateInventoryList } from '../mock-data/inventory';
import { generateCoupons } from '../mock-data/coupons';
import { generateNotifications } from '../mock-data/notifications';

// Simulate network delay
const delay = (ms: number = 300) => new Promise(resolve => setTimeout(resolve, ms));

// Simulate random errors (5% chance)
const maybeThrowError = () => {
  if (Math.random() < 0.05) {
    throw new Error('Network error occurred');
  }
};

export class MockApiService {
  // Products API
  static async getProducts(filters?: any) {
    await delay();
    maybeThrowError();
    return getProducts(filters);
  }

  static async getProduct(id: string) {
    await delay();
    maybeThrowError();
    return getProductById(id);
  }

  static async createProduct(productData: any) {
    await delay();
    maybeThrowError();
    // In a real app, this would create a new product
    return { id: crypto.randomUUID(), ...productData };
  }

  static async updateProduct(id: string, productData: any) {
    await delay();
    maybeThrowError();
    // In a real app, this would update the product
    return { id, ...productData };
  }

  static async deleteProduct(id: string) {
    await delay();
    maybeThrowError();
    return { success: true };
  }

  static async getLowStockProducts() {
    await delay();
    return getLowStockProducts();
  }

  static async getTopSellingProducts(limit?: number) {
    await delay();
    return getTopSellingProducts(limit);
  }

  // Customers API
  static async getCustomers(filters?: any) {
    await delay();
    maybeThrowError();
    return getCustomers(filters);
  }

  static async getCustomer(id: string) {
    await delay();
    maybeThrowError();
    return getCustomerById(id);
  }

  static async createCustomer(customerData: any) {
    await delay();
    maybeThrowError();
    return { id: crypto.randomUUID(), ...customerData };
  }

  static async updateCustomer(id: string, customerData: any) {
    await delay();
    maybeThrowError();
    return { id, ...customerData };
  }

  static async deleteCustomer(id: string) {
    await delay();
    maybeThrowError();
    return { success: true };
  }

  static async getTopCustomers(limit?: number) {
    await delay();
    return getTopCustomers(limit);
  }

  static async getCustomerSegmentStats() {
    await delay();
    return getCustomerSegmentStats();
  }

  static async getNewCustomersThisMonth() {
    await delay();
    return getNewCustomersThisMonth();
  }

  static async getCustomersAtRisk() {
    await delay();
    return getCustomersAtRisk();
  }

  // Orders API
  static async getOrders(filters?: any) {
    await delay();
    maybeThrowError();
    return getOrders(filters);
  }

  static async getOrder(id: string) {
    await delay();
    maybeThrowError();
    return getOrderById(id);
  }

  static async createOrder(orderData: any) {
    await delay();
    maybeThrowError();
    return { id: crypto.randomUUID(), ...orderData };
  }

  static async updateOrder(id: string, orderData: any) {
    await delay();
    maybeThrowError();
    return { id, ...orderData };
  }

  static async updateOrderStatus(id: string, status: string) {
    await delay();
    maybeThrowError();
    return { id, status };
  }

  static async getRecentOrders(limit?: number) {
    await delay();
    return getRecentOrders(limit);
  }

  static async getPendingOrders() {
    await delay();
    return getPendingOrders();
  }

  static async getOrdersRequiringAttention() {
    await delay();
    return getOrdersRequiringAttention();
  }

  static async getOrderStatusCounts() {
    await delay();
    return getOrderStatusCounts();
  }

  static async getTotalRevenue(dateRange?: any) {
    await delay();
    return getTotalRevenue(dateRange);
  }

  static async getAverageOrderValue(dateRange?: any) {
    await delay();
    return getAverageOrderValue(dateRange);
  }

  // Analytics API
  static async getAnalytics(period?: any) {
    await delay();
    return getAnalytics(period);
  }

  static async getDashboardKPIs() {
    await delay();
    return getDashboardKPIs();
  }

  // Reviews API
  static async getReviews(filters?: any) {
    await delay();
    const reviews = generateReviews();
    
    let filtered = reviews;
    if (filters?.productId) {
      filtered = filtered.filter(r => r.productId === filters.productId);
    }
    if (filters?.status) {
      filtered = filtered.filter(r => r.status === filters.status);
    }
    
    const page = filters?.page || 1;
    const pageSize = filters?.pageSize || 20;
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    
    return {
      reviews: filtered.slice(start, end),
      total: filtered.length,
      page,
      pageSize,
      totalPages: Math.ceil(filtered.length / pageSize)
    };
  }

  static async updateReviewStatus(id: string, status: string) {
    await delay();
    return { id, status };
  }

  // Inventory API
  static async getInventory(filters?: any) {
    await delay();
    // Generate inventory for existing products
    const { products } = getProducts({ pageSize: 100 });
    const inventory = products.map(product => 
      generateInventoryList(1)[0] // Generate one inventory item
    );
    
    let filtered = inventory;
    if (filters?.location) {
      filtered = filtered.filter((i: any) => i.location === filters.location);
    }
    if (filters?.lowStock) {
      filtered = filtered.filter((i: any) => i.available <= 10);
    }
    
    return filtered;
  }

  static async updateInventory(id: string, inventoryData: any) {
    await delay();
    return { id, ...inventoryData };
  }

  // Coupons API
  static async getCoupons(filters?: any) {
    await delay();
    const coupons = generateCoupons();
    
    let filtered = coupons;
    if (filters?.status) {
      filtered = filtered.filter(c => c.status === filters.status);
    }
    
    return filtered;
  }

  static async createCoupon(couponData: any) {
    await delay();
    return { id: crypto.randomUUID(), ...couponData };
  }

  static async updateCoupon(id: string, couponData: any) {
    await delay();
    return { id, ...couponData };
  }

  static async deleteCoupon(id: string) {
    await delay();
    return { success: true };
  }

  // Notifications API
  static async getNotifications() {
    await delay();
    return generateNotifications();
  }

  static async markNotificationAsRead(id: string) {
    await delay();
    return { id, read: true };
  }

  static async markAllNotificationsAsRead() {
    await delay();
    return { success: true };
  }

  // File upload simulation
  static async uploadFile(file: File, type: 'product' | 'avatar' = 'product') {
    await delay(1000); // Longer delay for file uploads
    maybeThrowError();
    
    // Simulate file upload and return URL
    const url = `https://picsum.photos/600/600?random=${Math.floor(Math.random() * 1000)}`;
    return { url, name: file.name, size: file.size };
  }

  // Bulk operations
  static async bulkUpdateProducts(ids: string[], updates: any) {
    await delay(1500);
    maybeThrowError();
    return { updatedCount: ids.length };
  }

  static async bulkDeleteProducts(ids: string[]) {
    await delay(1000);
    maybeThrowError();
    return { deletedCount: ids.length };
  }

  static async exportData(type: string, filters?: any) {
    await delay(2000);
    maybeThrowError();
    
    // Simulate file generation
    const filename = `${type}-export-${new Date().toISOString().split('T')[0]}.csv`;
    return { filename, url: '/downloads/' + filename };
  }
}

// Export individual service functions for convenience
export const {
  getProducts: apiGetProducts,
  getProduct: apiGetProduct,
  createProduct: apiCreateProduct,
  updateProduct: apiUpdateProduct,
  deleteProduct: apiDeleteProduct,
  getCustomers: apiGetCustomers,
  getCustomer: apiGetCustomer,
  createCustomer: apiCreateCustomer,
  updateCustomer: apiUpdateCustomer,
  getOrders: apiGetOrders,
  getOrder: apiGetOrder,
  createOrder: apiCreateOrder,
  updateOrder: apiUpdateOrder,
  getAnalytics: apiGetAnalytics,
  getDashboardKPIs: apiGetDashboardKPIs
} = MockApiService;