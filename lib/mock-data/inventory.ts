import { faker } from '@faker-js/faker';
import { Inventory, InventoryMovement } from '../types';

const locations = ['Main Warehouse', 'Store A', 'Store B', 'Distribution Center'];

function generateInventoryMovement(productId: string, variantId?: string): InventoryMovement {
  return {
    id: faker.string.uuid(),
    productId,
    variantId,
    type: faker.helpers.arrayElement(['sale', 'return', 'adjustment', 'restock', 'damage', 'transfer']),
    quantity: faker.number.int({ min: -50, max: 100 }),
    reason: faker.lorem.sentence(),
    reference: faker.string.alphanumeric(8).toUpperCase(),
    createdAt: faker.date.past()
  };
}

export function generateInventory(productId?: string, variantId?: string): Inventory {
  const actualProductId = productId || faker.string.uuid();
  const quantity = faker.number.int({ min: 0, max: 1000 });
  const reserved = faker.number.int({ min: 0, max: Math.floor(quantity * 0.3) });
  const committed = faker.number.int({ min: 0, max: Math.floor(quantity * 0.2) });
  
  return {
    id: faker.string.uuid(),
    productId: actualProductId,
    variantId,
    location: faker.helpers.arrayElement(locations),
    quantity,
    reserved,
    available: quantity - reserved - committed,
    committed,
    incoming: faker.number.int({ min: 0, max: 200 }),
    lastMovement: faker.datatype.boolean(0.8) ? generateInventoryMovement(actualProductId, variantId) : undefined,
    updatedAt: faker.date.recent()
  };
}

export function generateInventoryList(count: number = 800): Inventory[] {
  return Array.from({ length: count }, () => generateInventory());
}