
export type UserRole = 'customer' | 'operator';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  mobileNumber?: string;
  role: UserRole;
  password?: string; // For mock login
}

export type OrderStatus = 'pending' | 'in-progress' | 'completed' | 'shipped';

export interface OrderMeasurements {
  length: number;
  breadth: number;
  width: number;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerMobile?: string;
  measurements: OrderMeasurements;
  expectedDuration: string; // ISO string for date/time
  referenceImage?: string; // base64 or URL
  cdrFile?: {
    name: string;
    size: number;
    type: string;
    url?: string; // Mock URL or placeholder
  };
  comments: string;
  status: OrderStatus;
  createdAt: string; // ISO string
}
