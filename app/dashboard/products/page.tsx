'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ColumnDef } from '@tanstack/react-table';
import { 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  Eye, 
  Package,
  AlertTriangle,
  CheckCircle,
  Clock
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Checkbox } from '@/components/ui/checkbox';
import { DataTable } from '@/components/tables/data-table';
import { AdvancedFilters } from '@/components/search/advanced-filters';
import { useDashboardStore } from '@/lib/stores/dashboard-store';
import { MockApiService } from '@/lib/services/mock-api';
import { Product } from '@/lib/types';

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<Record<string, any>>({});
  const { isLoading, setLoading: setGlobalLoading } = useDashboardStore();

  useEffect(() => {
    loadProducts();
  }, [filters]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      setGlobalLoading(true);
      const result = await MockApiService.getProducts({ 
        pageSize: 100,
        ...filters
      });
      setProducts(result.products);
    } catch (error) {
      console.error('Failed to load products:', error);
    } finally {
      setLoading(false);
      setGlobalLoading(false);
    }
  };

  const handleDelete = async (ids: string[]) => {
    try {
      setGlobalLoading(true);
      await Promise.all(ids.map(id => MockApiService.deleteProduct(id)));
      setProducts(prev => prev.filter(product => !ids.includes(product.id)));
    } catch (error) {
      console.error('Failed to delete products:', error);
    } finally {
      setGlobalLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      setGlobalLoading(true);
      const result = await MockApiService.exportData('products');
      // In a real app, this would trigger a download
      console.log('Export initiated:', result.filename);
    } catch (error) {
      console.error('Failed to export products:', error);
    } finally {
      setGlobalLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'inactive':
        return <Clock className="h-4 w-4 text-gray-600" />;
      case 'draft':
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      default:
        return <Package className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'success';
      case 'inactive': return 'secondary';
      case 'draft': return 'warning';
      default: return 'default';
    }
  };

  const getStockStatus = (product: Product) => {
    if (!product.inventory.trackInventory) return null;
    
    if (product.inventory.available === 0) {
      return <Badge variant="destructive">Out of Stock</Badge>;
    } else if (product.inventory.available <= product.inventory.lowStockThreshold) {
      return <Badge variant="secondary">Low Stock</Badge>;
    } else {
      return <Badge variant="default">In Stock</Badge>;
    }
  };

  const filterOptions = [
    {
      key: 'category',
      label: 'Category',
      type: 'select' as const,
      options: [
        { value: 'Electronics', label: 'Electronics' },
        { value: 'Clothing', label: 'Clothing' },
        { value: 'Home & Garden', label: 'Home & Garden' },
        { value: 'Sports & Outdoors', label: 'Sports & Outdoors' },
        { value: 'Beauty & Personal Care', label: 'Beauty & Personal Care' },
        { value: 'Books', label: 'Books' },
        { value: 'Toys & Games', label: 'Toys & Games' },
        { value: 'Food & Beverages', label: 'Food & Beverages' }
      ]
    },
    {
      key: 'status',
      label: 'Status',
      type: 'select' as const,
      options: [
        { value: 'active', label: 'Active' },
        { value: 'inactive', label: 'Inactive' },
        { value: 'draft', label: 'Draft' }
      ]
    },
    {
      key: 'price',
      label: 'Price Range',
      type: 'number' as const
    },
    {
      key: 'featured',
      label: 'Featured',
      type: 'select' as const,
      options: [
        { value: 'true', label: 'Featured' },
        { value: 'false', label: 'Not Featured' }
      ]
    },
    {
      key: 'createdAt',
      label: 'Created Date',
      type: 'date-range' as const
    }
  ];

  const columns: ColumnDef<Product>[] = [
    {
      id: 'select',
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      id: 'product',
      header: 'Product',
      cell: ({ row }) => {
        const product = row.original;
        return (
          <div className="flex items-center space-x-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={product.images[0]} alt={product.name} />
              <AvatarFallback>{product.name.slice(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium truncate">{product.name}</p>
              <p className="text-xs text-muted-foreground">SKU: {product.sku}</p>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: 'category',
      header: 'Category',
      cell: ({ row }) => {
        const product = row.original;
        return (
          <div>
            <p className="text-sm font-medium">{product.category}</p>
            {product.subcategory && (
              <p className="text-xs text-muted-foreground">{product.subcategory}</p>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: 'price',
      header: 'Price',
      cell: ({ row }) => {
        const price = row.getValue('price') as number;
        return <span className="font-medium">${price.toFixed(2)}</span>;
      },
    },
    {
      id: 'inventory',
      header: 'Inventory',
      cell: ({ row }) => {
        const product = row.original;
        return (
          <div className="space-y-1">
            <p className="text-sm font-medium">{product.inventory.available} available</p>
            {getStockStatus(product)}
          </div>
        );
      },
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const status = row.getValue('status') as string;
        return (
          <div className="flex items-center space-x-2">
            {getStatusIcon(status)}
            <Badge variant={getStatusColor(status) as any}>
              {status}
            </Badge>
          </div>
        );
      },
    },
    {
      accessorKey: 'updatedAt',
      header: 'Last Updated',
      cell: ({ row }) => {
        const date = row.getValue('updatedAt') as Date;
        return (
          <span className="text-sm text-muted-foreground">
            {date.toLocaleDateString()}
          </span>
        );
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const product = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem>
                <Eye className="mr-2 h-4 w-4" />
                View Details
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Edit className="mr-2 h-4 w-4" />
                Edit Product
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-red-600"
                onClick={() => handleDelete([product.id])}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  return (
    <div className="flex-1 space-y-6 p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-4"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Products</h1>
            <p className="text-muted-foreground">
              Manage your product catalog, inventory, and pricing.
            </p>
          </div>
        </div>
        
        <AdvancedFilters
          filters={filterOptions}
          activeFilters={filters}
          onFiltersChange={setFilters}
          onClearFilters={() => setFilters({})}
        />
        
        <DataTable
          columns={columns}
          data={products}
          searchKey="name"
          searchPlaceholder="Search products..."
          onAdd={() => console.log('Add product')}
          onExport={handleExport}
          onDelete={handleDelete}
          loading={loading || isLoading}
          hideTitle
        />
      </motion.div>
    </div>
  );
}