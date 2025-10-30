import { faker } from '@faker-js/faker';
import { Order, OrderItem, OrderStatus, PaymentStatus, FulfillmentStatus, Product, Customer } from '../types';

function generateOrderItems(orderId: string, products: Product[]): OrderItem[] {
  const itemCount = faker.number.int({ min: 1, max: 5 });
  const items: OrderItem[] = [];
  
  for (let i = 0; i < itemCount; i++) {
    const product = faker.helpers.arrayElement(products);
    const variant = product.variants.length > 0 ? faker.helpers.arrayElement(product.variants) : undefined;
    const quantity = faker.number.int({ min: 1, max: 3 });
    const price = variant ? variant.price : product.price;
    
    items.push({
      id: faker.string.uuid(),
      productId: product.id,
      variantId: variant?.id,
      product,
      variant,
      quantity,
      price,
      total: price * quantity
    });
  }
  
  return items;
}

function generateOrder(customers: Customer[], products: Product[]): Order {
  const customer = faker.helpers.arrayElement(customers);
  const items = generateOrderItems(faker.string.uuid(), products);
  const subtotal = items.reduce((sum, item) => sum + item.total, 0);
  const tax = subtotal * 0.08; // 8% tax
  const shipping = subtotal > 50 ? 0 : faker.number.float({ min: 5, max: 20, fractionDigits: 2 });
  const discount = faker.datatype.boolean(0.3) ? subtotal * faker.number.float({ min: 0.05, max: 0.25, fractionDigits: 2 }) : 0;
  const total = subtotal + tax + shipping - discount;
  
  const status: OrderStatus = faker.helpers.weightedArrayElement([
    { weight: 0.1, value: 'pending' },
    { weight: 0.15, value: 'confirmed' },
    { weight: 0.2, value: 'processing' },
    { weight: 0.3, value: 'shipped' },
    { weight: 0.2, value: 'delivered' },
    { weight: 0.03, value: 'cancelled' },
    { weight: 0.02, value: 'refunded' }
  ]);
  
  const paymentStatus: PaymentStatus = faker.helpers.weightedArrayElement([
    { weight: 0.85, value: 'paid' },
    { weight: 0.05, value: 'pending' },
    { weight: 0.05, value: 'failed' },
    { weight: 0.03, value: 'refunded' },
    { weight: 0.02, value: 'partially_refunded' }
  ]);
  
  const fulfillmentStatus: FulfillmentStatus = faker.helpers.weightedArrayElement([
    { weight: 0.3, value: 'unfulfilled' },
    { weight: 0.1, value: 'partially_fulfilled' },
    { weight: 0.6, value: 'fulfilled' }
  ]);
  
  const createdAt = faker.date.past({ years: 1 });
  const updatedAt = faker.date.between({ from: createdAt, to: new Date() });
  
  const estimatedDelivery = ['shipped', 'processing'].includes(status) ? 
    faker.date.future() : 
    undefined;
  
  return {
    id: faker.string.uuid(),
    orderNumber: `#${faker.number.int({ min: 1000, max: 99999 })}`,
    customerId: customer.id,
    customer,
    items,
    subtotal,
    tax,
    shipping,
    discount,
    total,
    status,
    paymentStatus,
    fulfillmentStatus,
    shippingAddress: customer.addresses.find(a => a.isDefault) || customer.addresses[0],
    billingAddress: customer.addresses.find(a => a.isDefault) || customer.addresses[0],
    notes: faker.datatype.boolean(0.2) ? faker.lorem.sentence() : undefined,
    trackingNumber: ['shipped', 'delivered'].includes(status) ? 
      `${faker.string.alphanumeric(2).toUpperCase()}${faker.number.int({ min: 100000000, max: 999999999 })}` : 
      undefined,
    createdAt,
    updatedAt,
    estimatedDelivery
  };
}

export function generateOrders(count: number = 1000): Order[] {
  // Import dynamically to avoid circular dependencies
  const { getMockCustomers } = require('./customers');
  const { getMockProducts } = require('./products');
  
  const customers = getMockCustomers();
  const products = getMockProducts();
  
  return Array.from({ length: count }, () => generateOrder(customers, products));
}

let _mockOrders: Order[] | null = null;

export function getMockOrders(): Order[] {
  if (!_mockOrders) {
    _mockOrders = generateOrders();
  }
  return _mockOrders;
}

export const mockOrders = getMockOrders();

export function getOrders(filters?: {
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  fulfillmentStatus?: FulfillmentStatus;
  customerId?: string;
  search?: string;
  dateFrom?: Date;
  dateTo?: Date;
  page?: number;
  pageSize?: number;
}) {
  let filtered = [...getMockOrders()];
  
  if (filters?.status) {
    filtered = filtered.filter(o => o.status === filters.status);
  }
  
  if (filters?.paymentStatus) {
    filtered = filtered.filter(o => o.paymentStatus === filters.paymentStatus);
  }
  
  if (filters?.fulfillmentStatus) {
    filtered = filtered.filter(o => o.fulfillmentStatus === filters.fulfillmentStatus);
  }
  
  if (filters?.customerId) {
    filtered = filtered.filter(o => o.customerId === filters.customerId);
  }
  
  if (filters?.search) {
    const search = filters.search.toLowerCase();
    filtered = filtered.filter(o => 
      o.orderNumber.toLowerCase().includes(search) ||
      o.customer.email.toLowerCase().includes(search) ||
      `${o.customer.firstName} ${o.customer.lastName}`.toLowerCase().includes(search) ||
      (o.trackingNumber && o.trackingNumber.toLowerCase().includes(search)) ||
      o.status.toLowerCase().includes(search) ||
      o.paymentStatus.toLowerCase().includes(search) ||
      o.items.some(item => 
        item.product.name.toLowerCase().includes(search) ||
        item.product.sku.toLowerCase().includes(search)
      )
    );
  }
  
  if (filters?.dateFrom) {
    filtered = filtered.filter(o => o.createdAt >= filters.dateFrom!);
  }
  
  if (filters?.dateTo) {
    filtered = filtered.filter(o => o.createdAt <= filters.dateTo!);
  }
  
  // Sort by creation date (newest first)
  filtered.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  
  const page = filters?.page || 1;
  const pageSize = filters?.pageSize || 20;
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  
  return {
    orders: filtered.slice(start, end),
    total: filtered.length,
    page,
    pageSize,
    totalPages: Math.ceil(filtered.length / pageSize)
  };
}

export function getOrderById(id: string): Order | undefined {
  return getMockOrders().find(o => o.id === id);
}

export function getRecentOrders(limit: number = 10): Order[] {
  return [...getMockOrders()]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, limit);
}

export function getPendingOrders(): Order[] {
  return getMockOrders().filter(o => o.status === 'pending' || o.status === 'confirmed');
}

export function getOrdersRequiringAttention(): Order[] {
  return getMockOrders().filter(o => 
    o.status === 'pending' ||
    o.paymentStatus === 'failed' ||
    o.fulfillmentStatus === 'unfulfilled'
  );
}

export function getOrdersByDateRange(from: Date, to: Date): Order[] {
  return getMockOrders().filter(o => 
    o.createdAt >= from && o.createdAt <= to
  );
}

export function getOrderStatusCounts() {
  const orders = getMockOrders();
  const statuses = orders.reduce((acc, order) => {
    acc[order.status] = (acc[order.status] || 0) + 1;
    return acc;
  }, {} as Record<OrderStatus, number>);
  
  return statuses;
}

export function getTotalRevenue(dateRange?: { from: Date; to: Date }): number {
  let orders = getMockOrders();
  
  if (dateRange) {
    orders = orders.filter(o => 
      o.createdAt >= dateRange.from && o.createdAt <= dateRange.to
    );
  }
  
  return orders
    .filter(o => o.paymentStatus === 'paid')
    .reduce((sum, o) => sum + o.total, 0);
}

export function getAverageOrderValue(dateRange?: { from: Date; to: Date }): number {
  let orders = getMockOrders();
  
  if (dateRange) {
    orders = orders.filter(o => 
      o.createdAt >= dateRange.from && o.createdAt <= dateRange.to
    );
  }
  
  const paidOrders = orders.filter(o => o.paymentStatus === 'paid');
  
  if (paidOrders.length === 0) return 0;
  
  return paidOrders.reduce((sum, o) => sum + o.total, 0) / paidOrders.length;
}