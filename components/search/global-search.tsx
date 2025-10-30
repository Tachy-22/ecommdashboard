'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Package, 
  ShoppingCart, 
  Users, 
  Star,
  Gift,
  X,
  Clock
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MockApiService } from '@/lib/services/mock-api';
import { Product, Customer, Order } from '@/lib/types';

interface SearchResult {
  id: string;
  type: 'product' | 'customer' | 'order' | 'review';
  title: string;
  subtitle: string;
  description?: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

interface GlobalSearchProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function GlobalSearch({ open, onOpenChange }: GlobalSearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const router = useRouter();

  // Load recent searches from localStorage
  useEffect(() => {
    const recent = localStorage.getItem('recentSearches');
    if (recent) {
      setRecentSearches(JSON.parse(recent));
    }
  }, []);

  // Save search to recent searches
  const saveRecentSearch = (searchQuery: string) => {
    if (!searchQuery.trim()) return;
    
    const updated = [searchQuery, ...recentSearches.filter(s => s !== searchQuery)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem('recentSearches', JSON.stringify(updated));
  };

  // Debounced search function
  const performSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }

    setLoading(true);
    try {
      const [productsResult, customersResult, ordersResult] = await Promise.all([
        MockApiService.getProducts({ search: searchQuery, pageSize: 5 }),
        MockApiService.getCustomers({ search: searchQuery, pageSize: 5 }),
        MockApiService.getOrders({ search: searchQuery, pageSize: 5 })
      ]);

      const searchResults: SearchResult[] = [];

      // Add product results
      productsResult.products.forEach((product: Product) => {
        searchResults.push({
          id: product.id,
          type: 'product',
          title: product.name,
          subtitle: `SKU: ${product.sku}`,
          description: `$${product.price.toFixed(2)} • ${product.category}`,
          href: `/dashboard/products`,
          icon: Package,
          badge: product.status
        });
      });

      // Add customer results
      customersResult.customers.forEach((customer: Customer) => {
        searchResults.push({
          id: customer.id,
          type: 'customer',
          title: `${customer.firstName} ${customer.lastName}`,
          subtitle: customer.email,
          description: `${customer.orderCount} orders • $${customer.totalSpent.toFixed(2)} spent`,
          href: `/dashboard/customers`,
          icon: Users,
          badge: customer.segment
        });
      });

      // Add order results
      ordersResult.orders.forEach((order: Order) => {
        searchResults.push({
          id: order.id,
          type: 'order',
          title: order.orderNumber,
          subtitle: `${order.customer.firstName} ${order.customer.lastName}`,
          description: `$${order.total.toFixed(2)} • ${order.items.length} items`,
          href: `/dashboard/orders`,
          icon: ShoppingCart,
          badge: order.status
        });
      });

      setResults(searchResults);
    } catch (error) {
      console.error('Search failed:', error);
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      performSearch(query);
    }, 300);

    return () => clearTimeout(timer);
  }, [query, performSearch]);

  const handleResultClick = (result: SearchResult) => {
    saveRecentSearch(query);
    router.push(result.href);
    onOpenChange(false);
    setQuery('');
  };

  const handleRecentSearchClick = (recentQuery: string) => {
    setQuery(recentQuery);
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem('recentSearches');
  };

  const getResultIcon = (type: string) => {
    switch (type) {
      case 'product': return Package;
      case 'customer': return Users;
      case 'order': return ShoppingCart;
      case 'review': return Star;
      default: return Search;
    }
  };

  const getBadgeVariant = (type: string, badge: string) => {
    if (type === 'product') {
      switch (badge) {
        case 'active': return 'success';
        case 'inactive': return 'secondary';
        case 'draft': return 'warning';
        default: return 'default';
      }
    }
    if (type === 'customer') {
      switch (badge) {
        case 'vip': return 'warning';
        case 'loyal': return 'secondary';
        case 'at_risk': return 'destructive';
        default: return 'default';
      }
    }
    if (type === 'order') {
      switch (badge) {
        case 'delivered': return 'success';
        case 'cancelled': return 'destructive';
        case 'pending': return 'warning';
        default: return 'default';
      }
    }
    return 'default';
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] p-0">
        <DialogHeader className="px-6 py-4 border-b">
          <DialogTitle className="flex items-center">
            <Search className="mr-2 h-5 w-5" />
            Search
          </DialogTitle>
        </DialogHeader>

        <div className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search products, customers, orders..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-10 pr-4 h-12 text-base"
              autoFocus
            />
          </div>
        </div>

        <ScrollArea className="max-h-80">
          <div className="px-4 pb-4">
            {/* Recent Searches */}
            {!query && recentSearches.length > 0 && (
              <div className="space-y-2 mb-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium text-muted-foreground">Recent Searches</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearRecentSearches}
                    className="text-xs"
                  >
                    Clear
                  </Button>
                </div>
                <div className="space-y-1">
                  {recentSearches.map((recentQuery, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="flex items-center space-x-2 p-2 rounded-lg hover:bg-accent cursor-pointer"
                      onClick={() => handleRecentSearchClick(recentQuery)}
                    >
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{recentQuery}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Search Results */}
            {query && (
              <div className="space-y-2">
                {loading ? (
                  <div className="space-y-2">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="flex items-center space-x-3 p-3">
                        <div className="w-8 h-8 bg-muted rounded animate-pulse" />
                        <div className="flex-1 space-y-1">
                          <div className="h-4 bg-muted rounded animate-pulse w-32" />
                          <div className="h-3 bg-muted rounded animate-pulse w-48" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : results.length > 0 ? (
                  <AnimatePresence>
                    {results.map((result, index) => {
                      const Icon = result.icon;
                      return (
                        <motion.div
                          key={result.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ delay: index * 0.05 }}
                          className="flex items-center space-x-3 p-3 rounded-lg hover:bg-accent cursor-pointer transition-colors"
                          onClick={() => handleResultClick(result)}
                        >
                          <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                            <Icon className="h-4 w-4 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-2">
                              <p className="text-sm font-medium truncate">{result.title}</p>
                              {result.badge && (
                                <Badge 
                                  variant={getBadgeVariant(result.type, result.badge) as any}
                                  className="text-xs"
                                >
                                  {result.badge}
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground truncate">
                              {result.subtitle}
                            </p>
                            {result.description && (
                              <p className="text-xs text-muted-foreground truncate">
                                {result.description}
                              </p>
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground capitalize">
                            {result.type}
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                ) : (
                  <div className="text-center py-6 text-muted-foreground">
                    <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No results found for "{query}"</p>
                  </div>
                )}
              </div>
            )}

            {/* Quick Actions */}
            {!query && (
              <div className="space-y-2 mt-4">
                <h3 className="text-sm font-medium text-muted-foreground">Quick Actions</h3>
                <div className="grid grid-cols-2 gap-2">
                  <Button 
                    variant="outline" 
                    className="justify-start h-auto p-3"
                    onClick={() => router.push('/dashboard/products')}
                  >
                    <Package className="mr-2 h-4 w-4" />
                    <div className="text-left">
                      <div className="text-sm font-medium">Products</div>
                      <div className="text-xs text-muted-foreground">Manage inventory</div>
                    </div>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="justify-start h-auto p-3"
                    onClick={() => router.push('/dashboard/orders')}
                  >
                    <ShoppingCart className="mr-2 h-4 w-4" />
                    <div className="text-left">
                      <div className="text-sm font-medium">Orders</div>
                      <div className="text-xs text-muted-foreground">Track fulfillment</div>
                    </div>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="justify-start h-auto p-3"
                    onClick={() => router.push('/dashboard/customers')}
                  >
                    <Users className="mr-2 h-4 w-4" />
                    <div className="text-left">
                      <div className="text-sm font-medium">Customers</div>
                      <div className="text-xs text-muted-foreground">Manage relationships</div>
                    </div>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="justify-start h-auto p-3"
                    onClick={() => router.push('/dashboard/analytics')}
                  >
                    <Star className="mr-2 h-4 w-4" />
                    <div className="text-left">
                      <div className="text-sm font-medium">Analytics</div>
                      <div className="text-xs text-muted-foreground">View reports</div>
                    </div>
                  </Button>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        <div className="px-4 py-3 border-t bg-muted/10 text-xs text-muted-foreground">
          <div className="flex items-center justify-between">
            <span>Press Enter to search, Esc to close</span>
            <div className="flex items-center space-x-1">
              <kbd className="px-2 py-1 bg-muted rounded text-xs">⌘</kbd>
              <kbd className="px-2 py-1 bg-muted rounded text-xs">K</kbd>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}