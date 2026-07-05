'use client';
import { use } from 'react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowLeft, Clock, CheckCircle2 } from 'lucide-react';
import { PageLayout } from '@/components/layout/page-layout';
import { useRestaurant } from '@/lib/context/restaurant-context';
import { formatPrice, formatDate, getStatusLabel } from '@/lib/utils-restaurant';
import { Order, OrderStatus } from '@/lib/types';

interface OrderTrackingPageProps {
  params: Promise<{ // 2. Change to Promise
    orderNumber: string;
  }>;
}
export default function OrderTrackingPage({ params }: OrderTrackingPageProps) {
  const { orderNumber } = use(params);
  const { orders } = useRestaurant(); // Only pull 'orders'

  // Derive the order directly here.
  // Because 'orders' is a state variable from the context, 
  // whenever it changes, this component WILL re-run.
  const order = orders.find((o) => o.orderNumber === orderNumber);

  // ... rest of your logic
  // 3. Keep a simple loading state ONLY for the very first hydration
  const [isHydrated, setIsHydrated] = useState(false);
  useEffect(() => {
    setIsHydrated(true);
  }, []);

  if (!isHydrated) return null; 

  if (!order) {
    return <p>Order not found</p>;
  }

  // Now, whenever 'order' changes, this component re-renders automatically.
  if (!order) {
    return (
      <PageLayout>
        <div className="min-h-screen bg-background">
          <section className="py-20 px-4">
            <div className="max-w-2xl mx-auto">
              <Link
                href="/orders"
                className="flex items-center gap-2 text-primary hover:text-primary/80 transition-colors mb-6"
              >
                <ArrowLeft className="w-5 h-5" />
                Back to Orders
              </Link>
              <div className="text-center">
                <p className="text-2xl font-semibold text-foreground mb-4">Order not found</p>
                <p className="text-muted-foreground mb-8">We couldn&apos;t find your order. Please check the order number.</p>
              </div>
            </div>
          </section>
        </div>
      </PageLayout>
    );
  }

  const statusSteps: OrderStatus[] = ['new', 'preparing', 'ready', 'completed'];
  const currentStatusIndex = statusSteps.indexOf(order.status);

  return (
    <PageLayout>
      <div className="min-h-screen bg-background">
        {/* Header */}
        <section className="bg-primary text-card py-12 px-4">
          <div className="max-w-4xl mx-auto">
            <Link
              href="/orders"
              className="flex items-center gap-2 mb-6 opacity-90 hover:opacity-100 transition-opacity"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Orders
            </Link>
            <div>
              <p className="text-sm opacity-90 mb-2">Order Number</p>
              <h1 className="text-4xl md:text-5xl font-bold">{order.orderNumber}</h1>
            </div>
          </div>
        </section>

        {/* Tracking Content */}
        <section className="py-12 px-4">
          <div className="max-w-4xl mx-auto">
            {/* Status Timeline */}
            <div className="bg-card rounded-xl border border-border p-8 mb-6">
              <h2 className="text-2xl font-bold text-foreground mb-8">Order Status</h2>

              <div className="relative">
                {/* Timeline Container */}
                <div className="space-y-6">
                  {statusSteps.map((status, index) => {
                    const isCompleted = index <= currentStatusIndex;
                    const isCurrent = index === currentStatusIndex;

                    const statusMessages = {
                      new: 'Order received and confirmed',
                      preparing: 'Your order is being prepared',
                      ready: 'Ready for pickup/delivery',
                      completed: 'Order completed',
                    };

                    return (
                      <div key={status} className="flex gap-6">
                        {/* Timeline Dot */}
                        <div className="flex flex-col items-center">
                          <div
                            className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-white transition-all ${
                              isCompleted
                                ? 'bg-primary'
                                : 'bg-muted border-2 border-border text-foreground'
                            }`}
                          >
                            {isCompleted ? <CheckCircle2 className="w-6 h-6" /> : index + 1}
                          </div>
                          {index !== statusSteps.length - 1 && (
                            <div
                              className={`w-1 h-12 mt-2 ${isCompleted ? 'bg-primary' : 'bg-border'}`}
                            ></div>
                          )}
                        </div>

                        {/* Status Info */}
                        <div className="flex-1 pt-1">
                          <h3
                            className={`text-lg font-bold capitalize ${
                              isCurrent
                                ? 'text-primary'
                                : isCompleted
                                  ? 'text-foreground'
                                  : 'text-muted-foreground'
                            }`}
                          >
                            {status === 'dine_in' ? 'Dine In' : status.replace('_', ' ')}
                          </h3>
                          <p className={isCurrent ? 'text-foreground font-semibold' : 'text-muted-foreground'}>
                            {statusMessages[status as OrderStatus]}
                          </p>
                          {isCurrent && (
                            <div className="mt-2 flex items-center gap-2 text-primary">
                              <Clock className="w-4 h-4" />
                              <span className="text-sm font-medium">Currently processing</span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Order Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {/* Timing Information */}
              <div className="bg-card rounded-xl border border-border p-6">
                <h3 className="text-lg font-bold text-foreground mb-4">Timing</h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Order Placed</p>
                    <p className="text-foreground font-semibold">{formatDate(order.createdAt)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Estimated Ready Time</p>
                    <p className="text-foreground font-semibold">
                      {new Date(
                        new Date(order.createdAt).getTime() + order.estimatedPrepTime * 60000
                      ).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true,
                      })}
                    </p>
                  </div>
                  {order.completedAt && (
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Completed</p>
                      <p className="text-foreground font-semibold">{formatDate(order.completedAt)}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Delivery Information */}
              <div className="bg-card rounded-xl border border-border p-6">
                <h3 className="text-lg font-bold text-foreground mb-4">
                  {order.customerInfo.orderType === 'delivery' ? 'Delivery' : 'Order'} Details
                </h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Name</p>
                    <p className="text-foreground font-semibold">{order.customerInfo.fullName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Phone</p>
                    <p className="text-foreground font-semibold">{order.customerInfo.mobileNumber}</p>
                  </div>
                  {order.customerInfo.orderType === 'delivery' && (
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Delivery Address</p>
                      <p className="text-foreground font-semibold whitespace-pre-wrap text-sm">
                        {order.customerInfo.address}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div className="bg-card rounded-xl border border-border p-6 mb-6">
              <h3 className="text-lg font-bold text-foreground mb-6">Order Items</h3>
              <div className="space-y-3">
                {order.items.map((item) => (
                  <div key={item.id} className="flex justify-between pb-3 border-b border-border last:border-b-0 last:pb-0">
                    <div>
                      <p className="font-semibold text-foreground">{item.menuItem.name}</p>
                      <p className="text-sm text-muted-foreground">Quantity: {item.quantity}</p>
                    </div>
                    <p className="font-semibold text-foreground">{formatPrice(item.menuItem.price * item.quantity)}</p>
                  </div>
                ))}
              </div>

              {/* Order Total */}
              <div className="mt-6 pt-6 border-t border-border">
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-foreground">
                    <span>Subtotal</span>
                    <span className="font-semibold">{formatPrice(order.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-foreground">
                    <span>Tax</span>
                    <span className="font-semibold">{formatPrice(order.tax)}</span>
                  </div>
                  {order.deliveryFee > 0 && (
                    <div className="flex justify-between text-foreground">
                      <span>Delivery Fee</span>
                      <span className="font-semibold">{formatPrice(order.deliveryFee)}</span>
                    </div>
                  )}
                </div>
                <div className="flex justify-between text-lg font-bold text-foreground bg-muted p-3 rounded-lg">
                  <span>Total</span>
                  <span className="text-primary">{formatPrice(order.total)}</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <Link
                href="/menu"
                className="flex-1 text-center bg-primary text-card py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors"
              >
                Order Again
              </Link>
              <Link
                href="/orders"
                className="flex-1 text-center border border-primary text-primary py-3 rounded-lg font-semibold hover:bg-primary/5 transition-colors"
              >
                View All Orders
              </Link>
            </div>
          </div>
        </section>
      </div>
    </PageLayout>
  );
}
