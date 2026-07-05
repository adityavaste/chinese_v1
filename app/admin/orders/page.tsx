'use client';
import { useRouter } from 'next/navigation'; // Added this
import { useRestaurant } from '@/lib/context/restaurant-context';
import { OrderStatus } from '@/lib/types';
import { PageLayout } from '@/components/layout/page-layout';

// 1. Defined separately outside the main page component
function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh(); 
  };

  return (
    <button
      onClick={handleLogout}
      className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
    >
      Logout
    </button>
  );
}

export default function AdminOrdersPage() {
  const { orders, updateOrderStatus } = useRestaurant();

  // 2. Sorting logic is now in the correct place
  const sortedOrders = [...orders].sort((a, b) => {
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return (
    <PageLayout>
      <div className="p-8 max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <LogoutButton /> {/* 3. Using the button here */}
        </div>

        <div className="space-y-4">
          {sortedOrders.length === 0 && <p>No orders received yet.</p>}
          
          {sortedOrders.map((order) => (
            <div key={order.id} className="p-6 border border-border rounded-xl bg-card shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <p className="font-bold text-lg">Order #{order.orderNumber}</p>
                <p className="text-sm text-muted-foreground">Customer: {order.customerInfo.fullName}</p>
                <p className="text-sm font-semibold mt-1">Status: <span className="text-primary capitalize">{order.status}</span></p>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {(['new', 'preparing', 'ready', 'completed'] as OrderStatus[]).map((status) => (
                  <button
                    key={status}
                    onClick={() => updateOrderStatus(order.orderNumber, status)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      order.status === status 
                        ? 'bg-primary text-white' 
                        : 'bg-muted hover:bg-muted/80'
                    }`}
                  >
                    {status.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </PageLayout>
  );
}