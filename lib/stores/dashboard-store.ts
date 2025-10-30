import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { 
  Product, 
  Customer, 
  Order, 
  Analytics, 
  Notification,
  DashboardFilters 
} from '../types';
import { MockApiService } from '../services/mock-api';

interface DashboardState {
  // Loading states
  isLoading: boolean;
  error: string | null;
  
  // Data
  products: Product[];
  customers: Customer[];
  orders: Order[];
  analytics: Analytics | null;
  notifications: Notification[];
  
  // UI state
  sidebarCollapsed: boolean;
  currentView: string;
  filters: DashboardFilters;
  
  // Actions
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setCurrentView: (view: string) => void;
  setFilters: (filters: Partial<DashboardFilters>) => void;
  
  // Data actions
  fetchProducts: (filters?: any) => Promise<void>;
  fetchCustomers: (filters?: any) => Promise<void>;
  fetchOrders: (filters?: any) => Promise<void>;
  fetchAnalytics: (period?: string) => Promise<void>;
  fetchNotifications: () => Promise<void>;
  
  // Product actions
  createProduct: (productData: any) => Promise<void>;
  updateProduct: (id: string, productData: any) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  
  // Customer actions
  createCustomer: (customerData: any) => Promise<void>;
  updateCustomer: (id: string, customerData: any) => Promise<void>;
  
  // Order actions
  updateOrderStatus: (id: string, status: string) => Promise<void>;
  
  // Notification actions
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
}

export const useDashboardStore = create<DashboardState>()(
  persist(
    (set) => ({
      // Initial state
      isLoading: false,
      error: null,
      products: [],
      customers: [],
      orders: [],
      analytics: null,
      notifications: [],
      sidebarCollapsed: false,
      currentView: 'dashboard',
      filters: {
        dateRange: {
          from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
          to: new Date()
        }
      },

      // Basic actions
      setLoading: (loading) => set({ isLoading: loading }),
      setError: (error) => set({ error }),
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
      setCurrentView: (view) => set({ currentView: view }),
      setFilters: (newFilters) => set((state) => ({ 
        filters: { ...state.filters, ...newFilters } 
      })),

      // Data fetching actions
      fetchProducts: async (filters) => {
        try {
          set({ isLoading: true, error: null });
          const result = await MockApiService.getProducts(filters);
          set({ products: result.products, isLoading: false });
        } catch (error) {
          set({ error: (error as Error).message, isLoading: false });
        }
      },

      fetchCustomers: async (filters) => {
        try {
          set({ isLoading: true, error: null });
          const result = await MockApiService.getCustomers(filters);
          set({ customers: result.customers, isLoading: false });
        } catch (error) {
          set({ error: (error as Error).message, isLoading: false });
        }
      },

      fetchOrders: async (filters) => {
        try {
          set({ isLoading: true, error: null });
          const result = await MockApiService.getOrders(filters);
          set({ orders: result.orders, isLoading: false });
        } catch (error) {
          set({ error: (error as Error).message, isLoading: false });
        }
      },

      fetchAnalytics: async (period = '30d') => {
        try {
          set({ isLoading: true, error: null });
          const analytics = await MockApiService.getAnalytics(period);
          set({ analytics, isLoading: false });
        } catch (error) {
          set({ error: (error as Error).message, isLoading: false });
        }
      },

      fetchNotifications: async () => {
        try {
          const notifications = await MockApiService.getNotifications();
          set({ notifications });
        } catch (error) {
          console.error('Failed to fetch notifications:', error);
        }
      },

      // Product CRUD actions
      createProduct: async (productData) => {
        try {
          set({ isLoading: true, error: null });
          const newProduct = await MockApiService.createProduct(productData);
          set((state) => ({ 
            products: [newProduct, ...state.products],
            isLoading: false 
          }));
        } catch (error) {
          set({ error: (error as Error).message, isLoading: false });
        }
      },

      updateProduct: async (id, productData) => {
        try {
          set({ isLoading: true, error: null });
          const updatedProduct = await MockApiService.updateProduct(id, productData);
          set((state) => ({
            products: state.products.map(p => p.id === id ? updatedProduct : p),
            isLoading: false
          }));
        } catch (error) {
          set({ error: (error as Error).message, isLoading: false });
        }
      },

      deleteProduct: async (id) => {
        try {
          set({ isLoading: true, error: null });
          await MockApiService.deleteProduct(id);
          set((state) => ({
            products: state.products.filter(p => p.id !== id),
            isLoading: false
          }));
        } catch (error) {
          set({ error: (error as Error).message, isLoading: false });
        }
      },

      // Customer CRUD actions
      createCustomer: async (customerData) => {
        try {
          set({ isLoading: true, error: null });
          const newCustomer = await MockApiService.createCustomer(customerData);
          set((state) => ({ 
            customers: [newCustomer, ...state.customers],
            isLoading: false 
          }));
        } catch (error) {
          set({ error: (error as Error).message, isLoading: false });
        }
      },

      updateCustomer: async (id, customerData) => {
        try {
          set({ isLoading: true, error: null });
          const updatedCustomer = await MockApiService.updateCustomer(id, customerData);
          set((state) => ({
            customers: state.customers.map(c => c.id === id ? updatedCustomer : c),
            isLoading: false
          }));
        } catch (error) {
          set({ error: (error as Error).message, isLoading: false });
        }
      },

      // Order actions
      updateOrderStatus: async (id, status) => {
        try {
          set({ isLoading: true, error: null });
          await MockApiService.updateOrderStatus(id, status);
          set((state) => ({
            orders: state.orders.map(o => o.id === id ? { ...o, status: status as any } : o),
            isLoading: false
          }));
        } catch (error) {
          set({ error: (error as Error).message, isLoading: false });
        }
      },

      // Notification actions
      markNotificationAsRead: (id) => {
        set((state) => ({
          notifications: state.notifications.map(n => 
            n.id === id ? { ...n, read: true } : n
          )
        }));
        MockApiService.markNotificationAsRead(id).catch(console.error);
      },

      markAllNotificationsAsRead: () => {
        set((state) => ({
          notifications: state.notifications.map(n => ({ ...n, read: true }))
        }));
        MockApiService.markAllNotificationsAsRead().catch(console.error);
      }
    }),
    {
      name: 'dashboard-store',
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
        currentView: state.currentView,
        filters: state.filters
      })
    }
  )
);