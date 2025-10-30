'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ColumnDef } from '@tanstack/react-table';
import { 
  MoreHorizontal, 
  Edit, 
  Truck, 
  Eye, 
  Package,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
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
import { useDashboardStore } from '@/lib/stores/dashboard-store';
import { MockApiService } from '@/lib/services/mock-api';
import { Order } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const { isLoading, setLoading: setGlobalLoading } = useDashboardStore();

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      setGlobalLoading(true);
      const result = await MockApiService.getOrders({ pageSize: 100 });
      setOrders(result.orders);
    } catch (error) {
      console.error('Failed to load orders:', error);
    } finally {
      setLoading(false);
      setGlobalLoading(false);
    }
  };

  const handleUpdateStatus = async (orderId: string, status: string) => {
    try {
      setGlobalLoading(true);
      await MockApiService.updateOrderStatus(orderId, status);
      setOrders(prev => prev.map(order => 
        order.id === orderId ? { ...order, status: status as any } : order
      ));
    } catch (error) {
      console.error('Failed to update order status:', error);
    } finally {
      setGlobalLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'confirmed':
        return <CheckCircle className="h-4 w-4 text-blue-600" />;
      case 'processing':
        return <Package className="h-4 w-4 text-purple-600" />;
      case 'shipped':
        return <Truck className="h-4 w-4 text-indigo-600" />;
      case 'delivered':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'cancelled':
        return <XCircle className="h-4 w-4 text-red-600" />;
      case 'refunded':
        return <AlertCircle className="h-4 w-4 text-orange-600" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'warning';
      case 'confirmed': return 'default';
      case 'processing': return 'secondary';
      case 'shipped': return 'default';
      case 'delivered': return 'success';
      case 'cancelled': return 'destructive';
      case 'refunded': return 'warning';
      default: return 'default';
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'success';
      case 'pending': return 'warning';
      case 'failed': return 'destructive';
      case 'refunded': return 'secondary';
      case 'partially_refunded': return 'warning';
      default: return 'default';
    }
  };

  const columns: ColumnDef<Order>[] = [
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
      id: 'order',
      header: 'Order',
      cell: ({ row }) => {
        const order = row.original;
        return (
          <div className="space-y-1">
            <p className="text-sm font-medium">{order.orderNumber}</p>
            <p className="text-xs text-muted-foreground">
              {formatDistanceToNow(order.createdAt, { addSuffix: true })}
            </p>
          </div>
        );
      },
    },
    {
      id: 'customer',
      header: 'Customer',
      cell: ({ row }) => {
        const order = row.original;
        return (
          <div className="flex items-center space-x-3">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="text-xs">
                {order.customer.firstName[0]}{order.customer.lastName[0]}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">
                {order.customer.firstName} {order.customer.lastName}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {order.customer.email}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      id: 'items',
      header: 'Items',
      cell: ({ row }) => {
        const order = row.original;
        const totalItems = order.items.reduce((sum, item) => sum + item.quantity, 0);
        return (
          <div className="space-y-1">
            <p className="text-sm font-medium">{totalItems} items</p>
            <p className="text-xs text-muted-foreground">
              {order.items.length} products
            </p>
          </div>
        );
      },
    },
    {
      accessorKey: 'total',
      header: 'Total',
      cell: ({ row }) => {
        const total = row.getValue('total') as number;
        return <span className="font-medium">${total.toFixed(2)}</span>;
      },
    },
    {
      id: 'payment',
      header: 'Payment',
      cell: ({ row }) => {
        const order = row.original;
        return (
          <Badge variant={getPaymentStatusColor(order.paymentStatus) as any}>
            {order.paymentStatus.replace('_', ' ')}
          </Badge>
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
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const order = row.original;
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
                Edit Order
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Update Status</DropdownMenuLabel>
              {order.status === 'pending' && (
                <DropdownMenuItem
                  onClick={() => handleUpdateStatus(order.id, 'confirmed')}
                >
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Confirm Order
                </DropdownMenuItem>
              )}
              {order.status === 'confirmed' && (
                <DropdownMenuItem
                  onClick={() => handleUpdateStatus(order.id, 'processing')}
                >
                  <Package className="mr-2 h-4 w-4" />
                  Start Processing
                </DropdownMenuItem>
              )}
              {order.status === 'processing' && (
                <DropdownMenuItem
                  onClick={() => handleUpdateStatus(order.id, 'shipped')}
                >
                  <Truck className="mr-2 h-4 w-4" />
                  Mark as Shipped
                </DropdownMenuItem>
              )}
              {order.status === 'shipped' && (
                <DropdownMenuItem
                  onClick={() => handleUpdateStatus(order.id, 'delivered')}
                >
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Mark as Delivered
                </DropdownMenuItem>
              )}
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
          data={orders}
          searchKey="orderNumber"
          searchPlaceholder="Search orders..."
          onAdd={() => console.log('Add order')}
          onExport={() => console.log('Export orders')}
          loading={loading || isLoading}
          title="Orders"
          description="Manage and track all customer orders and their fulfillment status."
        />
      </motion.div>
    </div>
  );
}