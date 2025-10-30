'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ColumnDef } from '@tanstack/react-table';
import { 
  MoreHorizontal, 
  Star,
  Eye,
  Check,
  X,
  Flag,
  Image as ImageIcon,
  ThumbsUp
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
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
import { Review } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const { isLoading, setLoading: setGlobalLoading } = useDashboardStore();

  useEffect(() => {
    loadReviews();
  }, []);

  const loadReviews = async () => {
    try {
      setLoading(true);
      setGlobalLoading(true);
      const result = await MockApiService.getReviews({ pageSize: 100 });
      setReviews(result.reviews);
    } catch (error) {
      console.error('Failed to load reviews:', error);
    } finally {
      setLoading(false);
      setGlobalLoading(false);
    }
  };

  const handleUpdateStatus = async (reviewId: string, status: string) => {
    try {
      setGlobalLoading(true);
      await MockApiService.updateReviewStatus(reviewId, status);
      setReviews(prev => prev.map(review => 
        review.id === reviewId ? { ...review, status: status as any } : review
      ));
    } catch (error) {
      console.error('Failed to update review status:', error);
    } finally {
      setGlobalLoading(false);
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center space-x-1">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={`h-4 w-4 ${
              i < rating 
                ? 'text-yellow-400 fill-yellow-400' 
                : 'text-gray-300'
            }`}
          />
        ))}
        <span className="text-sm font-medium ml-2">{rating}.0</span>
      </div>
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'success';
      case 'pending': return 'warning';
      case 'rejected': return 'destructive';
      default: return 'default';
    }
  };

  const columns: ColumnDef<Review>[] = [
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
      id: 'review',
      header: 'Review',
      cell: ({ row }) => {
        const review = row.original;
        return (
          <div className="space-y-2 max-w-md">
            <div className="flex items-center space-x-2">
              {renderStars(review.rating)}
              {review.verified && (
                <Badge variant="secondary" className="text-xs">
                  Verified
                </Badge>
              )}
            </div>
            <h4 className="font-medium text-sm">{review.title}</h4>
            <p className="text-sm text-muted-foreground line-clamp-2">
              {review.content}
            </p>
            {review.images && review.images.length > 0 && (
              <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                <ImageIcon className="h-3 w-3" />
                <span>{review.images.length} images</span>
              </div>
            )}
            {review.helpful > 0 && (
              <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                <ThumbsUp className="h-3 w-3" />
                <span>{review.helpful} found helpful</span>
              </div>
            )}
          </div>
        );
      },
    },
    {
      id: 'customer',
      header: 'Customer',
      cell: ({ row }) => {
        const review = row.original;
        return (
          <div className="flex items-center space-x-3">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="text-xs">
                {review.customer.firstName[0]}{review.customer.lastName[0]}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="text-sm font-medium">
                {review.customer.firstName} {review.customer.lastName}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {review.customer.email}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      id: 'product',
      header: 'Product',
      cell: ({ row }) => {
        const review = row.original;
        // In a real app, you'd fetch the product details
        return (
          <div className="space-y-1">
            <p className="text-sm font-medium">Product #{review.productId.slice(0, 8)}</p>
            <p className="text-xs text-muted-foreground">View product details</p>
          </div>
        );
      },
    },
    {
      id: 'date',
      header: 'Date',
      cell: ({ row }) => {
        const review = row.original;
        return (
          <span className="text-sm text-muted-foreground">
            {formatDistanceToNow(review.createdAt, { addSuffix: true })}
          </span>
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
        const review = row.original;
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
                View Full Review
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {review.status === 'pending' && (
                <>
                  <DropdownMenuItem
                    onClick={() => handleUpdateStatus(review.id, 'approved')}
                  >
                    <Check className="mr-2 h-4 w-4" />
                    Approve
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleUpdateStatus(review.id, 'rejected')}
                  >
                    <X className="mr-2 h-4 w-4" />
                    Reject
                  </DropdownMenuItem>
                </>
              )}
              {review.status === 'approved' && (
                <DropdownMenuItem
                  onClick={() => handleUpdateStatus(review.id, 'rejected')}
                >
                  <X className="mr-2 h-4 w-4" />
                  Reject
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-red-600">
                <Flag className="mr-2 h-4 w-4" />
                Flag as Inappropriate
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  // Calculate review metrics
  const totalReviews = reviews.length;
  const pendingReviews = reviews.filter(r => r.status === 'pending').length;
  const averageRating = reviews.length > 0 ? 
    reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;
  const verifiedReviews = reviews.filter(r => r.verified).length;

  return (
    <div className="flex-1 space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reviews</h1>
          <p className="text-muted-foreground">
            Manage customer reviews and feedback.
          </p>
        </div>
      </div>

      {/* Review Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Reviews</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalReviews}</div>
            <p className="text-xs text-muted-foreground">
              {pendingReviews} pending approval
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
            <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{averageRating.toFixed(1)}</div>
            <div className="flex items-center space-x-1 mt-1">
              {renderStars(Math.round(averageRating))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Verified Reviews</CardTitle>
            <Check className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{verifiedReviews}</div>
            <p className="text-xs text-muted-foreground">
              {((verifiedReviews / totalReviews) * 100).toFixed(1)}% of total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Response Rate</CardTitle>
            <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">87%</div>
            <p className="text-xs text-muted-foreground">
              Avg response time: 2.3 days
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Reviews Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <DataTable
          columns={columns}
          data={reviews}
          searchKey="title"
          searchPlaceholder="Search reviews..."
          onExport={() => console.log('Export reviews')}
          loading={loading || isLoading}
          title="Customer Reviews"
          description="Moderate and respond to customer feedback."
        />
      </motion.div>
    </div>
  );
}