'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ColumnDef } from '@tanstack/react-table';
import { 
  MoreHorizontal, 
  Edit, 
  Copy,
  Eye,
  Gift,
  Percent,
  DollarSign,
  Truck,
  Calendar,
  Users,
  TrendingUp
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { Coupon } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';

export default function MarketingPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const { isLoading, setLoading: setGlobalLoading } = useDashboardStore();

  useEffect(() => {
    loadCoupons();
  }, []);

  const loadCoupons = async () => {
    try {
      setLoading(true);
      setGlobalLoading(true);
      const couponsData = await MockApiService.getCoupons();
      setCoupons(couponsData);
    } catch (error) {
      console.error('Failed to load coupons:', error);
    } finally {
      setLoading(false);
      setGlobalLoading(false);
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    console.log('Coupon code copied:', code);
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'percentage':
        return <Percent className="h-4 w-4 text-green-600" />;
      case 'fixed':
        return <DollarSign className="h-4 w-4 text-blue-600" />;
      case 'free_shipping':
        return <Truck className="h-4 w-4 text-purple-600" />;
      default:
        return <Gift className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'success';
      case 'inactive': return 'secondary';
      case 'expired': return 'destructive';
      default: return 'default';
    }
  };

  const formatValue = (type: string, value: number) => {
    switch (type) {
      case 'percentage':
        return `${value}%`;
      case 'fixed':
        return `$${value.toFixed(2)}`;
      case 'free_shipping':
        return 'Free Shipping';
      default:
        return value.toString();
    }
  };

  const columns: ColumnDef<Coupon>[] = [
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
      id: 'coupon',
      header: 'Coupon',
      cell: ({ row }) => {
        const coupon = row.original;
        return (
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <code className="text-sm font-mono bg-muted px-2 py-1 rounded">
                {coupon.code}
              </code>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleCopyCode(coupon.code)}
              >
                <Copy className="h-3 w-3" />
              </Button>
            </div>
            <div className="flex items-center space-x-2">
              {getTypeIcon(coupon.type)}
              <span className="text-sm font-medium">
                {formatValue(coupon.type, coupon.value)}
              </span>
            </div>
          </div>
        );
      },
    },
    {
      id: 'conditions',
      header: 'Conditions',
      cell: ({ row }) => {
        const coupon = row.original;
        return (
          <div className="space-y-1 text-xs text-muted-foreground">
            {coupon.minimumAmount && (
              <div>Min: ${coupon.minimumAmount.toFixed(2)}</div>
            )}
            {coupon.maximumAmount && (
              <div>Max: ${coupon.maximumAmount.toFixed(2)}</div>
            )}
            {coupon.customerLimit && (
              <div>Limit: {coupon.customerLimit} per customer</div>
            )}
          </div>
        );
      },
    },
    {
      id: 'usage',
      header: 'Usage',
      cell: ({ row }) => {
        const coupon = row.original;
        const usageRate = coupon.usageLimit ? 
          (coupon.usageCount / coupon.usageLimit) * 100 : 0;
        
        return (
          <div className="space-y-1">
            <div className="text-sm font-medium">
              {coupon.usageCount} used
            </div>
            {coupon.usageLimit && (
              <div className="text-xs text-muted-foreground">
                of {coupon.usageLimit} ({usageRate.toFixed(0)}%)
              </div>
            )}
          </div>
        );
      },
    },
    {
      id: 'validity',
      header: 'Validity',
      cell: ({ row }) => {
        const coupon = row.original;
        return (
          <div className="space-y-1">
            <div className="text-sm">
              Started {formatDistanceToNow(coupon.startsAt, { addSuffix: true })}
            </div>
            {coupon.expiresAt && (
              <div className="text-xs text-muted-foreground">
                Expires {formatDistanceToNow(coupon.expiresAt, { addSuffix: true })}
              </div>
            )}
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
          <Badge variant={getStatusColor(status) as any}>
            {status}
          </Badge>
        );
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const coupon = row.original;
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
                Edit Coupon
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleCopyCode(coupon.code)}>
                <Copy className="mr-2 h-4 w-4" />
                Copy Code
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-red-600">
                Deactivate
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  // Calculate marketing metrics
  const totalCoupons = coupons.length;
  const activeCoupons = coupons.filter(c => c.status === 'active').length;
  const totalUsage = coupons.reduce((sum, c) => sum + c.usageCount, 0);
  const avgUsageRate = coupons.length > 0 ? 
    (coupons.reduce((sum, c) => sum + (c.usageLimit ? (c.usageCount / c.usageLimit) * 100 : 0), 0) / coupons.length) : 0;

  return (
    <div className="flex-1 space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Marketing</h1>
          <p className="text-muted-foreground">
            Manage coupons, promotions, and marketing campaigns.
          </p>
        </div>
        <Button>
          <Gift className="mr-2 h-4 w-4" />
          Create Coupon
        </Button>
      </div>

      {/* Marketing Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Coupons</CardTitle>
            <Gift className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCoupons}</div>
            <p className="text-xs text-muted-foreground">
              {activeCoupons} active
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Usage</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUsage}</div>
            <p className="text-xs text-muted-foreground">
              Across all coupons
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Usage Rate</CardTitle>
            <Percent className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgUsageRate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              Of usage limits
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Campaigns</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">
              Running campaigns
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Coupons Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <DataTable
          columns={columns}
          data={coupons}
          searchKey="code"
          searchPlaceholder="Search coupons..."
          onAdd={() => console.log('Add coupon')}
          onExport={() => console.log('Export coupons')}
          loading={loading || isLoading}
          title="Coupons & Promotions"
          description="Manage discount codes and promotional offers."
        />
      </motion.div>
    </div>
  );
}