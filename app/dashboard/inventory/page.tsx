'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ColumnDef } from '@tanstack/react-table';
import { 
  MoreHorizontal, 
  Edit, 
  Package,
  AlertTriangle,
  CheckCircle,
  Truck,
  Plus,
  Minus
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { DataTable } from '@/components/tables/data-table';
import { useDashboardStore } from '@/lib/stores/dashboard-store';
import { MockApiService } from '@/lib/services/mock-api';
import { Inventory } from '@/lib/types';

interface InventoryWithProduct extends Inventory {
  productName: string;
  productSku: string;
  productPrice: number;
}

export default function InventoryPage() {
  const [inventory, setInventory] = useState<InventoryWithProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [adjustmentDialog, setAdjustmentDialog] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryWithProduct | null>(null);
  const [adjustmentQuantity, setAdjustmentQuantity] = useState('');
  const [adjustmentReason, setAdjustmentReason] = useState('');
  const { isLoading, setLoading: setGlobalLoading } = useDashboardStore();

  useEffect(() => {
    loadInventory();
  }, []);

  const loadInventory = async () => {
    try {
      setLoading(true);
      setGlobalLoading(true);
      
      // Get products and inventory data
      const [productsResult, inventoryData] = await Promise.all([
        MockApiService.getProducts({ pageSize: 100 }),
        MockApiService.getInventory()
      ]);

      // Combine inventory with product data
      const enrichedInventory = inventoryData.map((inv: Inventory) => {
        const product = productsResult.products.find(p => p.id === inv.productId);
        return {
          ...inv,
          productName: product?.name || 'Unknown Product',
          productSku: product?.sku || 'N/A',
          productPrice: product?.price || 0
        };
      });

      setInventory(enrichedInventory);
    } catch (error) {
      console.error('Failed to load inventory:', error);
    } finally {
      setLoading(false);
      setGlobalLoading(false);
    }
  };

  const handleAdjustment = async () => {
    if (!selectedItem || !adjustmentQuantity) return;

    try {
      setGlobalLoading(true);
      const newQuantity = selectedItem.quantity + parseInt(adjustmentQuantity);
      
      await MockApiService.updateInventory(selectedItem.id, {
        quantity: newQuantity,
        available: newQuantity - selectedItem.reserved - selectedItem.committed,
        reason: adjustmentReason || 'Manual adjustment'
      });

      // Update local state
      setInventory(prev => prev.map(item => 
        item.id === selectedItem.id 
          ? { 
              ...item, 
              quantity: newQuantity,
              available: newQuantity - item.reserved - item.committed 
            }
          : item
      ));

      setAdjustmentDialog(false);
      setSelectedItem(null);
      setAdjustmentQuantity('');
      setAdjustmentReason('');
    } catch (error) {
      console.error('Failed to adjust inventory:', error);
    } finally {
      setGlobalLoading(false);
    }
  };

  const getStockStatus = (item: InventoryWithProduct) => {
    if (item.available === 0) {
      return <Badge variant="destructive">Out of Stock</Badge>;
    } else if (item.available <= 10) {
      return <Badge variant="warning">Low Stock</Badge>;
    } else if (item.available <= 20) {
      return <Badge variant="secondary">Medium Stock</Badge>;
    } else {
      return <Badge variant="success">In Stock</Badge>;
    }
  };

  const columns: ColumnDef<InventoryWithProduct>[] = [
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
        const item = row.original;
        return (
          <div className="space-y-1">
            <p className="text-sm font-medium">{item.productName}</p>
            <p className="text-xs text-muted-foreground">SKU: {item.productSku}</p>
            <p className="text-xs text-muted-foreground">${item.productPrice.toFixed(2)}</p>
          </div>
        );
      },
    },
    {
      accessorKey: 'location',
      header: 'Location',
      cell: ({ row }) => {
        const location = row.getValue('location') as string;
        return <Badge variant="outline">{location}</Badge>;
      },
    },
    {
      id: 'stock',
      header: 'Stock Levels',
      cell: ({ row }) => {
        const item = row.original;
        return (
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <Package className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">{item.quantity} total</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span className="text-sm">{item.available} available</span>
            </div>
            {item.reserved > 0 && (
              <div className="flex items-center space-x-2">
                <AlertTriangle className="h-4 w-4 text-yellow-600" />
                <span className="text-sm">{item.reserved} reserved</span>
              </div>
            )}
            {item.committed > 0 && (
              <div className="flex items-center space-x-2">
                <Truck className="h-4 w-4 text-blue-600" />
                <span className="text-sm">{item.committed} committed</span>
              </div>
            )}
          </div>
        );
      },
    },
    {
      id: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const item = row.original;
        return (
          <div className="space-y-1">
            {getStockStatus(item)}
            {item.incoming > 0 && (
              <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                <Truck className="h-3 w-3" />
                <span>{item.incoming} incoming</span>
              </div>
            )}
          </div>
        );
      },
    },
    {
      id: 'lastUpdated',
      header: 'Last Updated',
      cell: ({ row }) => {
        const item = row.original;
        return (
          <span className="text-sm text-muted-foreground">
            {item.updatedAt.toLocaleDateString()}
          </span>
        );
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const item = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem
                onClick={() => {
                  setSelectedItem(item);
                  setAdjustmentDialog(true);
                }}
              >
                <Edit className="mr-2 h-4 w-4" />
                Adjust Stock
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <Plus className="mr-2 h-4 w-4" />
                Restock
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Truck className="mr-2 h-4 w-4" />
                Transfer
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
      >
        <DataTable
          columns={columns}
          data={inventory}
          searchKey="productName"
          searchPlaceholder="Search inventory..."
          onAdd={() => console.log('Add inventory')}
          onExport={() => console.log('Export inventory')}
          loading={loading || isLoading}
          title="Inventory"
          description="Monitor and manage stock levels across all locations."
        />
      </motion.div>

      {/* Stock Adjustment Dialog */}
      <Dialog open={adjustmentDialog} onOpenChange={setAdjustmentDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Adjust Stock</DialogTitle>
            <DialogDescription>
              Make adjustments to the inventory levels for {selectedItem?.productName}.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Current Stock</Label>
              <div className="text-2xl font-bold">{selectedItem?.quantity || 0}</div>
              <div className="text-sm text-muted-foreground">
                {selectedItem?.available || 0} available, {selectedItem?.reserved || 0} reserved
              </div>
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="adjustment" className="text-right">
                Adjustment
              </Label>
              <div className="col-span-3 flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setAdjustmentQuantity(String(Math.max(-10, parseInt(adjustmentQuantity || '0') - 1)))}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <Input
                  id="adjustment"
                  type="number"
                  value={adjustmentQuantity}
                  onChange={(e) => setAdjustmentQuantity(e.target.value)}
                  placeholder="0"
                  className="text-center"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setAdjustmentQuantity(String(parseInt(adjustmentQuantity || '0') + 1))}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="reason" className="text-right">
                Reason
              </Label>
              <Input
                id="reason"
                value={adjustmentReason}
                onChange={(e) => setAdjustmentReason(e.target.value)}
                placeholder="Reason for adjustment"
                className="col-span-3"
              />
            </div>
            
            {adjustmentQuantity && (
              <div className="space-y-2">
                <Label>New Stock Level</Label>
                <div className="text-lg font-semibold">
                  {(selectedItem?.quantity || 0) + parseInt(adjustmentQuantity)}
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              type="submit"
              onClick={handleAdjustment}
              disabled={!adjustmentQuantity || isLoading}
            >
              Apply Adjustment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}