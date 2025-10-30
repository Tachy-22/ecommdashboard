import { faker } from '@faker-js/faker';
import { Customer, Address, CustomerSegment } from '../types';

function generateAddress(customerId?: string): Address {
  return {
    id: faker.string.uuid(),
    customerId,
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    company: faker.datatype.boolean(0.3) ? faker.company.name() : undefined,
    address1: faker.location.streetAddress(),
    address2: faker.datatype.boolean(0.3) ? faker.location.secondaryAddress() : undefined,
    city: faker.location.city(),
    province: faker.location.state(),
    country: faker.location.country(),
    zip: faker.location.zipCode(),
    phone: faker.datatype.boolean(0.7) ? faker.phone.number() : undefined,
    isDefault: false
  };
}

function determineCustomerSegment(orderCount: number, totalSpent: number, lastOrderAt?: Date): CustomerSegment {
  const daysSinceLastOrder = lastOrderAt ? 
    Math.floor((Date.now() - lastOrderAt.getTime()) / (1000 * 60 * 60 * 24)) : 
    Infinity;
  
  if (orderCount === 0) return 'new';
  if (totalSpent > 5000 || orderCount > 20) return 'vip';
  if (daysSinceLastOrder > 365) return 'at_risk';
  if (orderCount > 5 && daysSinceLastOrder < 90) return 'loyal';
  return 'returning';
}

function generateCustomer(): Customer {
  const customerId = faker.string.uuid();
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();
  const orderCount = faker.number.int({ min: 0, max: 50 });
  const totalSpent = orderCount > 0 ? faker.number.float({ min: 50, max: 10000, fractionDigits: 2 }) : 0;
  const averageOrderValue = orderCount > 0 ? totalSpent / orderCount : 0;
  const lastOrderAt = orderCount > 0 ? faker.date.past({ years: 2 }) : undefined;
  
  // Generate 1-3 addresses
  const addressCount = faker.number.int({ min: 1, max: 3 });
  const addresses = Array.from({ length: addressCount }, () => generateAddress(customerId));
  addresses[0].isDefault = true;
  
  const segment = determineCustomerSegment(orderCount, totalSpent, lastOrderAt);
  
  return {
    id: customerId,
    email: faker.internet.email({ firstName, lastName }),
    firstName,
    lastName,
    phone: faker.datatype.boolean(0.8) ? faker.phone.number() : undefined,
    dateOfBirth: faker.datatype.boolean(0.6) ? faker.date.birthdate({ min: 18, max: 80, mode: 'age' }) : undefined,
    gender: faker.datatype.boolean(0.7) ? faker.helpers.arrayElement(['male', 'female', 'other']) : undefined,
    addresses,
    defaultAddressId: addresses[0].id,
    orders: [], // Will be populated by orders data
    totalSpent,
    orderCount,
    averageOrderValue,
    customerLifetimeValue: totalSpent * faker.number.float({ min: 1.2, max: 3.0, fractionDigits: 2 }),
    segment,
    tags: faker.helpers.arrayElements([
      'high-value', 'frequent-buyer', 'seasonal', 'bulk-buyer', 'price-sensitive',
      'brand-loyal', 'mobile-user', 'social-media', 'newsletter-subscriber'
    ], { min: 0, max: 4 }),
    notes: faker.datatype.boolean(0.2) ? faker.lorem.sentence() : undefined,
    acceptsMarketing: faker.datatype.boolean(0.7),
    createdAt: faker.date.past({ years: 3 }),
    lastOrderAt,
    status: faker.helpers.weightedArrayElement([
      { weight: 0.9, value: 'active' },
      { weight: 0.1, value: 'inactive' }
    ])
  };
}

export function generateCustomers(count: number = 300): Customer[] {
  return Array.from({ length: count }, generateCustomer);
}

let _mockCustomers: Customer[] | null = null;

export function getMockCustomers(): Customer[] {
  if (!_mockCustomers) {
    _mockCustomers = generateCustomers();
  }
  return _mockCustomers;
}

export const mockCustomers = getMockCustomers();

export function getCustomers(filters?: {
  segment?: CustomerSegment;
  status?: string;
  search?: string;
  acceptsMarketing?: boolean;
  page?: number;
  pageSize?: number;
}) {
  let filtered = [...getMockCustomers()];
  
  if (filters?.segment) {
    filtered = filtered.filter(c => c.segment === filters.segment);
  }
  
  if (filters?.status) {
    filtered = filtered.filter(c => c.status === filters.status);
  }
  
  if (filters?.search) {
    const search = filters.search.toLowerCase();
    filtered = filtered.filter(c => 
      c.firstName.toLowerCase().includes(search) ||
      c.lastName.toLowerCase().includes(search) ||
      c.email.toLowerCase().includes(search) ||
      (c.phone && c.phone.includes(search)) ||
      c.segment.toLowerCase().includes(search) ||
      c.tags.some(tag => tag.toLowerCase().includes(search)) ||
      c.addresses.some(addr => 
        addr.city.toLowerCase().includes(search) ||
        addr.province.toLowerCase().includes(search) ||
        addr.country.toLowerCase().includes(search)
      )
    );
  }
  
  if (filters?.acceptsMarketing !== undefined) {
    filtered = filtered.filter(c => c.acceptsMarketing === filters.acceptsMarketing);
  }
  
  const page = filters?.page || 1;
  const pageSize = filters?.pageSize || 20;
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  
  return {
    customers: filtered.slice(start, end),
    total: filtered.length,
    page,
    pageSize,
    totalPages: Math.ceil(filtered.length / pageSize)
  };
}

export function getCustomerById(id: string): Customer | undefined {
  return getMockCustomers().find(c => c.id === id);
}

export function getTopCustomers(limit: number = 10): Customer[] {
  return [...getMockCustomers()]
    .sort((a, b) => b.totalSpent - a.totalSpent)
    .slice(0, limit);
}

export function getCustomerSegmentStats() {
  const customers = getMockCustomers();
  const segments = customers.reduce((acc, customer) => {
    acc[customer.segment] = (acc[customer.segment] || 0) + 1;
    return acc;
  }, {} as Record<CustomerSegment, number>);
  
  const total = customers.length;
  
  return Object.entries(segments).map(([segment, count]) => ({
    segment: segment as CustomerSegment,
    count,
    percentage: (count / total) * 100,
    averageValue: customers
      .filter(c => c.segment === segment)
      .reduce((sum, c) => sum + c.totalSpent, 0) / count
  }));
}

export function getNewCustomersThisMonth(): Customer[] {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  
  return getMockCustomers().filter(c => c.createdAt >= startOfMonth);
}

export function getCustomersAtRisk(): Customer[] {
  return getMockCustomers().filter(c => c.segment === 'at_risk');
}