'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ColumnDef } from '@tanstack/react-table';
import { 
  MoreHorizontal, 
  Edit, 
  Eye, 
  Mail,
  Phone,
  MapPin,
  Star,
  TrendingUp,
  AlertTriangle,
  Users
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
import { Customer, CustomerSegment } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const { isLoading, setLoading: setGlobalLoading } = useDashboardStore();

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    try {
      setLoading(true);
      setGlobalLoading(true);
      const result = await MockApiService.getCustomers({ pageSize: 100 });
      setCustomers(result.customers);
    } catch (error) {
      console.error('Failed to load customers:', error);
    } finally {
      setLoading(false);
      setGlobalLoading(false);
    }
  };

  const getSegmentIcon = (segment: CustomerSegment) => {
    switch (segment) {
      case 'new':
        return <Users className="h-4 w-4 text-blue-600" />;
      case 'returning':
        return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'vip':
        return <Star className="h-4 w-4 text-yellow-600" />;
      case 'at_risk':
        return <AlertTriangle className="h-4 w-4 text-red-600" />;
      case 'loyal':
        return <Star className="h-4 w-4 text-purple-600" />;
      default:
        return <Users className="h-4 w-4" />;
    }
  };

  const getSegmentColor = (segment: CustomerSegment) => {
    switch (segment) {
      case 'new': return 'default';
      case 'returning': return 'success';
      case 'vip': return 'warning';
      case 'at_risk': return 'destructive';
      case 'loyal': return 'secondary';
      default: return 'default';
    }
  };

  const columns: ColumnDef<Customer>[] = [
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
      id: 'customer',
      header: 'Customer',
      cell: ({ row }) => {
        const customer = row.original;
        return (
          <div className="flex items-center space-x-3">
            <Avatar className="h-10 w-10">
              <AvatarFallback>
                {customer.firstName[0]}{customer.lastName[0]}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">
                {customer.firstName} {customer.lastName}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {customer.email}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      id: 'contact',
      header: 'Contact',
      cell: ({ row }) => {
        const customer = row.original;
        const defaultAddress = customer.addresses.find(a => a.isDefault) || customer.addresses[0];
        return (
          <div className="space-y-1">
            {customer.phone && (
              <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                <Phone className="h-3 w-3" />
                <span>{customer.phone}</span>
              </div>
            )}
            {defaultAddress && (
              <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3" />
                <span>{defaultAddress.city}, {defaultAddress.province}</span>
              </div>
            )}
          </div>
        );
      },
    },
    {
      id: 'orders',
      header: 'Orders',
      cell: ({ row }) => {
        const customer = row.original;
        return (
          <div className="space-y-1">
            <p className="text-sm font-medium">{customer.orderCount}</p>
            <p className="text-xs text-muted-foreground">
              ${customer.averageOrderValue.toFixed(2)} avg
            </p>
          </div>
        );
      },
    },
    {
      id: 'totalSpent',
      header: 'Total Spent',
      cell: ({ row }) => {
        const customer = row.original;
        return (
          <div className="space-y-1">
            <p className="text-sm font-medium">${customer.totalSpent.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground">
              ${customer.customerLifetimeValue.toFixed(2)} LTV
            </p>
          </div>
        );
      },
    },
    {
      accessorKey: 'segment',
      header: 'Segment',
      cell: ({ row }) => {
        const segment = row.getValue('segment') as CustomerSegment;
        return (
          <div className="flex items-center space-x-2">
            {getSegmentIcon(segment)}
            <Badge variant={getSegmentColor(segment) as any}>
              {segment.replace('_', ' ')}
            </Badge>
          </div>
        );
      },
    },
    {
      id: 'lastOrder',
      header: 'Last Order',
      cell: ({ row }) => {
        const customer = row.original;
        return (
          <span className="text-sm text-muted-foreground">
            {customer.lastOrderAt ? 
              formatDistanceToNow(customer.lastOrderAt, { addSuffix: true }) :
              'Never'
            }
          </span>
        );
      },
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const status = row.getValue('status') as string;
        const customer = row.original;
        return (
          <div className="space-y-1">
            <Badge variant={status === 'active' ? 'success' : 'secondary'}>
              {status}
            </Badge>
            {customer.acceptsMarketing && (
              <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                <Mail className="h-3 w-3" />
                <span>Marketing</span>
              </div>
            )}
          </div>
        );
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const customer = row.original;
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
                View Profile
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Edit className="mr-2 h-4 w-4" />
                Edit Customer
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <Mail className="mr-2 h-4 w-4" />
                Send Email
              </DropdownMenuItem>
              {customer.phone && (
                <DropdownMenuItem>
                  <Phone className="mr-2 h-4 w-4" />
                  Call Customer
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
          data={customers}
          searchKey="firstName"
          searchPlaceholder="Search customers..."
          onAdd={() => console.log('Add customer')}
          onExport={() => console.log('Export customers')}
          loading={loading || isLoading}
          title="Customers"
          description="Manage customer relationships, segments, and communication."
        />
      </motion.div>
    </div>
  );
}