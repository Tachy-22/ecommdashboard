import { faker } from '@faker-js/faker';
import { Product, ProductVariant } from '../types';

const categories = [
  'Electronics', 'Clothing', 'Home & Garden', 'Sports & Outdoors', 
  'Beauty & Personal Care', 'Books', 'Toys & Games', 'Food & Beverages',
  'Health & Wellness', 'Automotive', 'Pet Supplies', 'Office Supplies'
];

const subcategories: Record<string, string[]> = {
  'Electronics': ['Smartphones', 'Laptops', 'Headphones', 'Cameras', 'Smart Home'],
  'Clothing': ['T-Shirts', 'Jeans', 'Dresses', 'Shoes', 'Accessories'],
  'Home & Garden': ['Furniture', 'Decor', 'Kitchen', 'Bedding', 'Garden Tools'],
  'Sports & Outdoors': ['Fitness Equipment', 'Camping', 'Running', 'Cycling', 'Water Sports'],
  'Beauty & Personal Care': ['Skincare', 'Makeup', 'Hair Care', 'Fragrances', 'Bath & Body'],
  'Books': ['Fiction', 'Non-Fiction', 'Educational', 'Children', 'Comics'],
  'Toys & Games': ['Action Figures', 'Board Games', 'Educational Toys', 'Video Games', 'Puzzles'],
  'Food & Beverages': ['Snacks', 'Beverages', 'Organic', 'Gourmet', 'Supplements']
};

const brands = [
  'TechnoCore', 'StyleCraft', 'HomeEssentials', 'ActiveLife', 'BeautyBlend',
  'ReadWell', 'PlayMaster', 'GourmetChoice', 'WellnessFirst', 'AutoPro',
  'PetLove', 'WorkSmart', 'EcoFriendly', 'LuxuryLine', 'BudgetBest'
];

function generateVariants(productId: string, category: string): ProductVariant[] {
  const variants: ProductVariant[] = [];
  const variantCount = faker.number.int({ min: 1, max: 6 });
  
  for (let i = 0; i < variantCount; i++) {
    const basePrice = faker.number.float({ min: 10, max: 1000, fractionDigits: 2 });
    const variant: ProductVariant = {
      id: faker.string.uuid(),
      productId,
      name: `Variant ${i + 1}`,
      sku: `${faker.string.alphanumeric(3)}-${faker.string.alphanumeric(6)}`.toUpperCase(),
      price: basePrice,
      compareAtPrice: faker.datatype.boolean(0.3) ? basePrice * 1.2 : undefined,
      inventory: faker.number.int({ min: 0, max: 100 }),
      options: generateVariantOptions(category),
      image: `https://picsum.photos/400/400?random=${faker.number.int({ min: 1, max: 1000 })}`
    };
    variants.push(variant);
  }
  
  return variants;
}

function generateVariantOptions(category: string) {
  const options = [];
  
  if (category === 'Clothing') {
    options.push(
      { name: 'Size', value: faker.helpers.arrayElement(['XS', 'S', 'M', 'L', 'XL', 'XXL']) },
      { name: 'Color', value: faker.color.human() }
    );
  } else if (category === 'Electronics') {
    options.push(
      { name: 'Storage', value: faker.helpers.arrayElement(['64GB', '128GB', '256GB', '512GB', '1TB']) },
      { name: 'Color', value: faker.helpers.arrayElement(['Black', 'White', 'Silver', 'Gold', 'Blue']) }
    );
  } else {
    options.push(
      { name: 'Color', value: faker.color.human() },
      { name: 'Size', value: faker.helpers.arrayElement(['Small', 'Medium', 'Large']) }
    );
  }
  
  return options;
}

function generateProduct(): Product {
  const category = faker.helpers.arrayElement(categories);
  const subcategoryList = subcategories[category] || [];
  const subcategory = subcategoryList.length > 0 ? faker.helpers.arrayElement(subcategoryList) : undefined;
  const productId = faker.string.uuid();
  const basePrice = faker.number.float({ min: 10, max: 1000, fractionDigits: 2 });
  const inventory = faker.number.int({ min: 0, max: 500 });
  const reserved = faker.number.int({ min: 0, max: Math.floor(inventory * 0.2) });
  
  return {
    id: productId,
    name: faker.commerce.productName(),
    description: faker.commerce.productDescription(),
    price: basePrice,
    sku: `${faker.string.alphanumeric(3)}-${faker.string.alphanumeric(6)}`.toUpperCase(),
    category,
    subcategory,
    brand: faker.helpers.arrayElement(brands),
    images: Array.from({ length: faker.number.int({ min: 1, max: 5 }) }, () => 
      `https://picsum.photos/600/600?random=${faker.number.int({ min: 1, max: 1000 })}`
    ),
    variants: generateVariants(productId, category),
    inventory: {
      quantity: inventory,
      reserved,
      available: inventory - reserved,
      lowStockThreshold: faker.number.int({ min: 5, max: 20 }),
      trackInventory: faker.datatype.boolean(0.9)
    },
    status: faker.helpers.weightedArrayElement([
      { weight: 0.8, value: 'active' },
      { weight: 0.15, value: 'inactive' },
      { weight: 0.05, value: 'draft' }
    ]),
    featured: faker.datatype.boolean(0.2),
    tags: faker.helpers.arrayElements([
      'new', 'sale', 'popular', 'trending', 'limited', 'bestseller', 
      'eco-friendly', 'premium', 'budget', 'seasonal'
    ], { min: 0, max: 3 }),
    seoTitle: faker.datatype.boolean(0.7) ? faker.lorem.sentence() : undefined,
    seoDescription: faker.datatype.boolean(0.7) ? faker.lorem.paragraph() : undefined,
    weight: faker.number.float({ min: 0.1, max: 50, fractionDigits: 2 }),
    dimensions: {
      length: faker.number.float({ min: 1, max: 100, fractionDigits: 1 }),
      width: faker.number.float({ min: 1, max: 100, fractionDigits: 1 }),
      height: faker.number.float({ min: 1, max: 100, fractionDigits: 1 }),
      unit: faker.helpers.arrayElement(['cm', 'in'])
    },
    createdAt: faker.date.past({ years: 2 }),
    updatedAt: faker.date.recent({ days: 30 })
  };
}

export function generateProducts(count: number = 500): Product[] {
  return Array.from({ length: count }, generateProduct);
}

let _mockProducts: Product[] | null = null;

export function getMockProducts(): Product[] {
  if (!_mockProducts) {
    _mockProducts = generateProducts();
  }
  return _mockProducts;
}

export const mockProducts = getMockProducts();

export function getProducts(filters?: {
  category?: string;
  status?: string;
  search?: string;
  featured?: boolean | string;
  price_min?: string;
  price_max?: string;
  createdAt?: { from: Date; to: Date };
  page?: number;
  pageSize?: number;
}) {
  let filtered = [...getMockProducts()];
  
  if (filters?.category) {
    filtered = filtered.filter(p => p.category === filters.category);
  }
  
  if (filters?.status) {
    filtered = filtered.filter(p => p.status === filters.status);
  }
  
  if (filters?.search) {
    const search = filters.search.toLowerCase();
    filtered = filtered.filter(p => 
      p.name.toLowerCase().includes(search) ||
      p.description.toLowerCase().includes(search) ||
      p.sku.toLowerCase().includes(search) ||
      p.brand.toLowerCase().includes(search) ||
      p.category.toLowerCase().includes(search) ||
      p.subcategory?.toLowerCase().includes(search) ||
      p.tags.some(tag => tag.toLowerCase().includes(search))
    );
  }
  
  if (filters?.featured !== undefined) {
    const featuredValue = typeof filters.featured === 'string' ? filters.featured === 'true' : filters.featured;
    filtered = filtered.filter(p => p.featured === featuredValue);
  }
  
  if (filters?.price_min) {
    const minPrice = parseFloat(filters.price_min);
    filtered = filtered.filter(p => p.price >= minPrice);
  }
  
  if (filters?.price_max) {
    const maxPrice = parseFloat(filters.price_max);
    filtered = filtered.filter(p => p.price <= maxPrice);
  }
  
  if (filters?.createdAt) {
    filtered = filtered.filter(p => 
      p.createdAt >= filters.createdAt!.from && p.createdAt <= filters.createdAt!.to
    );
  }
  
  const page = filters?.page || 1;
  const pageSize = filters?.pageSize || 20;
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  
  return {
    products: filtered.slice(start, end),
    total: filtered.length,
    page,
    pageSize,
    totalPages: Math.ceil(filtered.length / pageSize)
  };
}

export function getProductById(id: string): Product | undefined {
  return getMockProducts().find(p => p.id === id);
}

export function getLowStockProducts(): Product[] {
  return getMockProducts().filter(p => 
    p.inventory.trackInventory && 
    p.inventory.available <= p.inventory.lowStockThreshold
  );
}

export function getTopSellingProducts(limit: number = 10): Product[] {
  return getMockProducts()
    .filter(p => p.status === 'active')
    .sort(() => Math.random() - 0.5)
    .slice(0, limit);
}