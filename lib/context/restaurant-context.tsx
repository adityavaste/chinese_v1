'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { CartItem, MenuItem, Order, CustomerInfo } from '../types';
import {
  calculateSubtotal,
  calculateTax,
  calculateTotal,
  getDeliveryFee,
  generateOrderNumber,
  getEstimatedTime,
} from '../utils-restaurant';

interface RestaurantContextType {
  // Cart
  cart: CartItem[];
  addToCart: (item: MenuItem, quantity: number) => void;
  removeFromCart: (itemId: string) => void;
  updateCartItemQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  cartTotal: {
    subtotal: number;
    tax: number;
    deliveryFee: number;
    total: number;
  };
  setCurrentOrderType: (type: 'delivery' | 'takeaway' | 'dine_in') => void;
  currentOrderType: 'delivery' | 'takeaway' | 'dine_in';

  // Orders
  orders: Order[];
  createOrder: (customerInfo: CustomerInfo) => Order;
  getOrder: (orderNumber: string) => Order | undefined;
  updateOrderStatus: (orderNumber: string, status: any) => void;
  getAllOrders: () => Order[];
  isHydrated: boolean;
}

const RestaurantContext = createContext<RestaurantContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'dragon-palace-cart';
const ORDERS_STORAGE_KEY = 'dragon-palace-orders';
const ORDER_TYPE_STORAGE_KEY = 'dragon-palace-order-type';

export const RestaurantProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [currentOrderType, setCurrentOrderType] = useState<'delivery' | 'takeaway' | 'dine_in'>(
    'delivery'
  );
  const [isHydrated, setIsHydrated] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const storedCart = localStorage.getItem(CART_STORAGE_KEY);
    const storedOrders = localStorage.getItem(ORDERS_STORAGE_KEY);
    const storedOrderType = localStorage.getItem(ORDER_TYPE_STORAGE_KEY);

    if (storedCart) {
      try {
        setCart(JSON.parse(storedCart));
      } catch (error) {
        console.error('Failed to parse cart from storage:', error);
      }
    }

    if (storedOrders) {
      try {
        setOrders(JSON.parse(storedOrders));
      } catch (error) {
        console.error('Failed to parse orders from storage:', error);
      }
    }

    if (storedOrderType) {
      setCurrentOrderType(storedOrderType as 'delivery' | 'takeaway' | 'dine_in');
    }

    setIsHydrated(true);
  }, []);

  // Save cart to localStorage
  useEffect(() => {
    if (isHydrated) {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    }
  }, [cart, isHydrated]);

  // Save orders to localStorage
  useEffect(() => {
    if (isHydrated) {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    }
  }, [orders, isHydrated]);

  // Save order type to localStorage
  useEffect(() => {
    if (isHydrated) {
      localStorage.setItem(ORDER_TYPE_STORAGE_KEY, currentOrderType);
    }
  }, [currentOrderType, isHydrated]);

  const calculateCartTotal = () => {
    const subtotal = calculateSubtotal(cart);
    const tax = calculateTax(subtotal);
    const deliveryFee = getDeliveryFee(currentOrderType);
    const total = calculateTotal(subtotal, tax, deliveryFee);

    return { subtotal, tax, deliveryFee, total };
  };

  const addToCart = (item: MenuItem, quantity: number) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((cartItem) => cartItem.menuItem.id === item.id);

      if (existingItem) {
        return prevCart.map((cartItem) =>
          cartItem.menuItem.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + quantity }
            : cartItem
        );
      }

      return [...prevCart, { id: item.id, menuItem: item, quantity }];
    });
  };

  const removeFromCart = (itemId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.menuItem.id !== itemId));
  };

  const updateCartItemQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }

    setCart((prevCart) =>
      prevCart.map((item) =>
        item.menuItem.id === itemId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const createOrder = (customerInfo: CustomerInfo): Order => {
    const cartTotal = calculateCartTotal();
    const newOrder: Order = {
      id: `order-${Date.now()}`,
      orderNumber: generateOrderNumber(),
      customerInfo,
      items: cart,
      subtotal: cartTotal.subtotal,
      tax: cartTotal.tax,
      deliveryFee: cartTotal.deliveryFee,
      total: cartTotal.total,
      status: 'new',
      createdAt: new Date().toISOString(),
      estimatedPrepTime: getEstimatedTime(customerInfo.orderType),
    };

    setOrders((prevOrders) => [...prevOrders, newOrder]);
    clearCart();

    return newOrder;
  };

  const getOrder = (orderNumber: string): Order | undefined => {
    return orders.find((order) => order.orderNumber === orderNumber);
  };

 const updateOrderStatus = (orderNumber: string, status: any) => {
  setOrders((prevOrders) =>
    prevOrders.map((order) =>
      order.orderNumber === orderNumber
        ? { ...order, status: status } // Ensure this creates a NEW object
        : order
    )
  );
};

const getAllOrders = (): Order[] => {
  return [...orders].sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
};
  const value: RestaurantContextType = {
    cart,
    orders,
    addToCart,
    removeFromCart,
    updateCartItemQuantity,
    clearCart,
    cartTotal: calculateCartTotal(),
    setCurrentOrderType,
    currentOrderType,
    createOrder,
    getOrder,
    updateOrderStatus,
    getAllOrders,
    isHydrated,
  };

  return (
    <RestaurantContext.Provider value={value}>
      {children}
    </RestaurantContext.Provider>
  );
};

export const useRestaurant = () => {
  const context = useContext(RestaurantContext);
  if (!context) {
    throw new Error('useRestaurant must be used within RestaurantProvider');
  }
  return context;
};
