'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Clock, CheckCircle2, TrendingUp, ShoppingCart } from 'lucide-react';
import { PageLayout } from '@/components/layout/page-layout';
import { OrderCard } from '@/components/dashboard/order-card';
import { useRestaurant } from '@/lib/context/restaurant-context';
import { formatPrice, getNextOrderStatus } from '@/lib/utils-restaurant';
import { Order, OrderStatus } from '@/lib/types';

type FilterType = 'all' | 'new' | 'preparing' | 'ready' | 'completed';

export default function DashboardPage() {
  const { getAllOrders, updateOrderStatus, isHydrated } = useRestaurant();
  const [selectedFilter, setSelectedFilter] = useState<FilterType>('new');
  const orders = isHydrated ? getAllOrders() : [];

  // Filter orders
  const filteredOrders = useMemo(() => {
    const sorted = [...orders].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    if (selectedFilter === 'all') return sorted;
    return sorted.filter((order) => order.status === selectedFilter);
  }, [orders, selectedFilter]);

  // Calculate statistics
  const stats = useMemo(() => {
    const todayOrders = orders.filter(
      (order) =>
        new Date(order.createdAt).toDateString() === new Date().toDateString()
    );

    const pendingOrders = orders.filter((order) => order.status !== 'completed');
    const completedOrders = orders.filter((order) => order.status === 'completed');
    const todaysRevenue = todayOrders.reduce((sum, order) => sum + order.total, 0);

    return {
      todayOrders: todayOrders.length,
      pendingOrders: pendingOrders.length,
      completedOrders: completedOrders.length,
      todaysRevenue,
    };
  }, [orders]);

  const handleStatusUpdate = (orderNumber: string, newStatus: OrderStatus) => {
    updateOrderStatus(orderNumber, newStatus);
  };

  return (
    <PageLayout showFooter={false}>
      <div className="min-h-screen bg-background">
        {/* Header */}
        <section className="bg-secondary text-card py-8 px-4 border-b border-border">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold">Restaurant Dashboard</h1>
              <p className="text-sm opacity-80 mt-1">Manage orders and track restaurant operations</p>
            </div>
            <Link href="/" className="text-card hover:text-accent transition-colors underline">
              Back to Site
            </Link>
          </div>
        </section>

        {/* Loading State */}
        {!isHydrated && (
          <section className="py-20 px-4 bg-card border-b border-border">
            <div className="max-w-7xl mx-auto text-center">
              <p className="text-lg text-muted-foreground">Loading orders...</p>
            </div>
          </section>
        )}

        {/* Statistics Section */}
        {isHydrated && (
          <>
            <section className="py-8 px-4 bg-card border-b border-border">
              <div className="max-w-7xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Today's Orders */}
                  <div className="bg-background rounded-xl border border-border p-6">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold text-foreground">Today&apos;s Orders</h3>
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <ShoppingCart className="w-5 h-5 text-blue-600" />
                      </div>
                    </div>
                    <p className="text-3xl font-bold text-foreground">{stats.todayOrders}</p>
                    <p className="text-xs text-muted-foreground mt-1">orders placed today</p>
                  </div>

                  {/* Pending Orders */}
                  <div className="bg-background rounded-xl border border-border p-6">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold text-foreground">Pending Orders</h3>
                      <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                        <Clock className="w-5 h-5 text-yellow-600" />
                      </div>
                    </div>
                    <p className="text-3xl font-bold text-foreground">{stats.pendingOrders}</p>
                    <p className="text-xs text-muted-foreground mt-1">being processed</p>
                  </div>

                  {/* Completed Orders */}
                  <div className="bg-background rounded-xl border border-border p-6">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold text-foreground">Completed Orders</h3>
                      <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                        <CheckCircle2 className="w-5 h-5 text-green-600" />
                      </div>
                    </div>
                    <p className="text-3xl font-bold text-foreground">{stats.completedOrders}</p>
                    <p className="text-xs text-muted-foreground mt-1">completed today</p>
                  </div>

                  {/* Today's Revenue */}
                  <div className="bg-background rounded-xl border border-border p-6">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold text-foreground">Today&apos;s Revenue</h3>
                      <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
                        <TrendingUp className="w-5 h-5 text-primary" />
                      </div>
                    </div>
                    <p className="text-3xl font-bold text-primary">{formatPrice(stats.todaysRevenue)}</p>
                    <p className="text-xs text-muted-foreground mt-1">total revenue</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Orders Management Section */}
            <section className="py-8 px-4">
              <div className="max-w-7xl mx-auto">
                {/* Filter Tabs */}
                <div className="flex flex-wrap gap-2 mb-8 bg-card rounded-lg p-2 border border-border w-fit">
                  {(['all', 'new', 'preparing', 'ready', 'completed'] as const).map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setSelectedFilter(filter)}
                      className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 capitalize ${
                        selectedFilter === filter
                          ? 'bg-primary text-card'
                          : 'text-foreground hover:bg-muted'
                      }`}
                    >
                      {filter === 'all'
                        ? 'All Orders'
                        : filter === 'dine_in'
                          ? 'Dine In'
                          : filter.replace('_', ' ')}
                    </button>
                  ))}
                </div>

                {/* Orders List */}
                {filteredOrders.length === 0 ? (
                  <div className="text-center py-20">
                    <p className="text-2xl font-semibold text-foreground mb-2">No orders found</p>
                    <p className="text-muted-foreground">
                      {selectedFilter === 'all'
                        ? 'No orders have been placed yet'
                        : `No ${selectedFilter} orders at the moment`}
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="mb-4">
                      <p className="text-sm text-muted-foreground">
                        Showing {filteredOrders.length} order{filteredOrders.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {filteredOrders.map((order) => (
                        <OrderCard
                          key={order.id}
                          order={order}
                          onStatusUpdate={handleStatusUpdate}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
            </section>
          </>
        )}
      </div>
    </PageLayout>
  );
}
