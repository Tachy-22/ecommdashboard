import { faker } from '@faker-js/faker';
import { Review } from '../types';
import { mockProducts } from './products';
import { mockCustomers } from './customers';

function generateReview(): Review {
  const product = faker.helpers.arrayElement(mockProducts);
  const customer = faker.helpers.arrayElement(mockCustomers);
  
  return {
    id: faker.string.uuid(),
    productId: product.id,
    customerId: customer.id,
    customer,
    rating: faker.number.int({ min: 1, max: 5 }),
    title: faker.lorem.sentence({ min: 3, max: 8 }),
    content: faker.lorem.paragraphs({ min: 1, max: 3 }),
    images: faker.datatype.boolean(0.2) ? Array.from({ length: faker.number.int({ min: 1, max: 3 }) }, () => 
      `https://picsum.photos/400/300?random=${faker.number.int({ min: 1, max: 1000 })}`
    ) : undefined,
    verified: faker.datatype.boolean(0.8),
    helpful: faker.number.int({ min: 0, max: 50 }),
    status: faker.helpers.weightedArrayElement([
      { weight: 0.8, value: 'approved' },
      { weight: 0.15, value: 'pending' },
      { weight: 0.05, value: 'rejected' }
    ]),
    createdAt: faker.date.past({ years: 1 })
  };
}

export function generateReviews(count: number = 500): Review[] {
  return Array.from({ length: count }, generateReview);
}