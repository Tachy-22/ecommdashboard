import { faker } from '@faker-js/faker';
import { Notification } from '../types';

function generateNotification(): Notification {
  const type = faker.helpers.arrayElement(['order', 'inventory', 'customer', 'system']);
  
  const templates = {
    order: [
      { title: 'New Order Received', message: 'Order #{{orderNumber}} has been placed by {{customerName}}' },
      { title: 'Payment Failed', message: 'Payment for order #{{orderNumber}} has failed' },
      { title: 'Order Shipped', message: 'Order #{{orderNumber}} has been shipped' },
      { title: 'Refund Requested', message: 'Customer has requested a refund for order #{{orderNumber}}' }
    ],
    inventory: [
      { title: 'Low Stock Alert', message: '{{productName}} is running low ({{quantity}} remaining)' },
      { title: 'Out of Stock', message: '{{productName}} is now out of stock' },
      { title: 'Stock Replenished', message: '{{productName}} has been restocked' },
      { title: 'Inventory Adjustment', message: 'Inventory levels have been adjusted for {{productName}}' }
    ],
    customer: [
      { title: 'New Customer Registration', message: '{{customerName}} has created a new account' },
      { title: 'VIP Customer Alert', message: '{{customerName}} has reached VIP status' },
      { title: 'Customer Support Ticket', message: 'New support ticket from {{customerName}}' },
      { title: 'Review Submitted', message: '{{customerName}} left a {{rating}}-star review' }
    ],
    system: [
      { title: 'System Maintenance', message: 'Scheduled maintenance will begin at {{time}}' },
      { title: 'Database Backup Complete', message: 'Daily database backup completed successfully' },
      { title: 'Security Alert', message: 'Unusual login activity detected' },
      { title: 'Performance Alert', message: 'System performance is below optimal levels' }
    ]
  };
  
  const template = faker.helpers.arrayElement(templates[type]);
  
  return {
    id: faker.string.uuid(),
    type,
    title: template.title,
    message: template.message
      .replace('{{orderNumber}}', `#${faker.number.int({ min: 1000, max: 9999 })}`)
      .replace('{{customerName}}', faker.person.fullName())
      .replace('{{productName}}', faker.commerce.productName())
      .replace('{{quantity}}', faker.number.int({ min: 1, max: 10 }).toString())
      .replace('{{rating}}', faker.number.int({ min: 1, max: 5 }).toString())
      .replace('{{time}}', faker.date.future().toLocaleTimeString()),
    priority: faker.helpers.weightedArrayElement([
      { weight: 0.6, value: 'low' },
      { weight: 0.3, value: 'medium' },
      { weight: 0.1, value: 'high' }
    ]),
    read: faker.datatype.boolean(0.7),
    actionUrl: faker.datatype.boolean(0.5) ? `/dashboard/${type}s` : undefined,
    createdAt: faker.date.recent({ days: 7 })
  };
}

export function generateNotifications(count: number = 25): Notification[] {
  return Array.from({ length: count }, generateNotification)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}