import { faker } from '@faker-js/faker';
import { Coupon } from '../types';

function generateCoupon(): Coupon {
  const type = faker.helpers.arrayElement(['percentage', 'fixed', 'free_shipping']);
  const value = type === 'percentage' ? 
    faker.number.int({ min: 5, max: 50 }) : 
    type === 'fixed' ? 
      faker.number.float({ min: 5, max: 100, fractionDigits: 2 }) : 
      0;
  
  const startsAt = faker.date.past();
  const expiresAt = faker.datatype.boolean(0.8) ? faker.date.future() : undefined;
  
  return {
    id: faker.string.uuid(),
    code: faker.string.alphanumeric(8).toUpperCase(),
    type,
    value,
    minimumAmount: faker.datatype.boolean(0.6) ? faker.number.float({ min: 25, max: 200, fractionDigits: 2 }) : undefined,
    maximumAmount: type === 'percentage' && faker.datatype.boolean(0.4) ? 
      faker.number.float({ min: 50, max: 500, fractionDigits: 2 }) : undefined,
    usageLimit: faker.datatype.boolean(0.7) ? faker.number.int({ min: 10, max: 1000 }) : undefined,
    usageCount: faker.number.int({ min: 0, max: 100 }),
    customerLimit: faker.datatype.boolean(0.3) ? faker.number.int({ min: 1, max: 5 }) : undefined,
    status: faker.helpers.weightedArrayElement([
      { weight: 0.6, value: 'active' },
      { weight: 0.3, value: 'inactive' },
      { weight: 0.1, value: 'expired' }
    ]),
    startsAt,
    expiresAt,
    createdAt: startsAt
  };
}

export function generateCoupons(count: number = 50): Coupon[] {
  return Array.from({ length: count }, generateCoupon);
}