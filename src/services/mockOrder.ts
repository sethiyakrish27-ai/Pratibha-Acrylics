import { Order, OrderStatus } from '../types';

const ORDERS_KEY = 'pratibha_acrylic_orders';

export const mockOrders = {
  getOrders: (): Order[] => {
    const data = localStorage.getItem(ORDERS_KEY);
    return data ? JSON.parse(data) : [];
  },

  createOrder: (orderData: Omit<Order, 'id' | 'status' | 'createdAt'>): Order => {
    const orders = mockOrders.getOrders();
    const newOrder: Order = {
      ...orderData,
      id: `ORD-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    orders.push(newOrder);
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    return newOrder;
  },

  updateStatus: (orderId: string, status: OrderStatus): void => {
    const orders = mockOrders.getOrders();
    const index = orders.findIndex(o => o.id === orderId);
    if (index !== -1) {
      orders[index].status = status;
      localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    }
  },

  getOrdersByCustomer: (customerId: string): Order[] => {
    return mockOrders.getOrders().filter(o => o.customerId === customerId);
  }
};
