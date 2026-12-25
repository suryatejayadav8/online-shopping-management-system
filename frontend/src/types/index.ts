export type Role = 'CUSTOMER' | 'ADMIN';
export type AccountStatus = 'ACTIVE' | 'INACTIVE';
export type OrderStatus =
  | 'PLACED'
  | 'CONFIRMED'
  | 'PACKED'
  | 'SHIPPED'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED';

export interface UserProfile {
  id: number;
  email: string;
  fullName: string;
  phone?: string | null;
  role: Role;
  accountStatus: AccountStatus;
  emailVerified: boolean;
  createdAt: string;
  lastLoginAt?: string | null;
}

export interface Category {
  id: number;
  name: string;
  description?: string | null;
  imageUrl?: string | null;
  createdAt: string;
}

export interface Product {
  id: number;
  categoryId: number;
  categoryName: string;
  name: string;
  sku: string;
  brand?: string | null;
  description: string;
  originalPrice: number;
  discountPercentage: number;
  effectivePrice: number;
  stockQuantity: number;
  rating: number;
  reviewCount: number;
  imageUrl: string;
  featured: boolean;
  active: boolean;
  createdAt: string;
}

export interface ProductPage {
  content: Product[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface CartItem {
  id: number;
  productId: number;
  productName: string;
  brand?: string | null;
  imageUrl: string;
  originalPrice: number;
  discountPercentage: number;
  unitPrice: number;
  quantity: number;
  availableStock: number;
  lineTotal: number;
}

export interface Cart {
  id: number;
  items: CartItem[];
  totalItems: number;
  subtotalAmount: number;
  discountAmount: number;
  shippingAmount: number;
  totalAmount: number;
}

export interface Address {
  id: number;
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  label: string;
  defaultAddress: boolean;
}

export interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  productSku: string;
  productImage?: string | null;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Order {
  id: number;
  orderNumber: string;
  customerId: number;
  customerEmail: string;
  customerName: string;
  shippingName: string;
  shippingPhone: string;
  shippingAddress: string;
  shippingCity: string;
  shippingState: string;
  shippingPostalCode: string;
  shippingCountry: string;
  subtotalAmount: number;
  discountAmount: number;
  shippingAmount: number;
  totalAmount: number;
  paymentMethod: 'CASH_ON_DELIVERY';
  paymentStatus: 'PENDING' | 'PAID' | 'REFUNDED';
  orderStatus: OrderStatus;
  notes?: string | null;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface AdminDashboardStats {
  totalCustomers: number;
  totalProducts: number;
  activeProducts: number;
  totalOrders: number;
  completedRevenue: number;
  pipelineRevenue: number;
  pendingOrders: number;
  ordersByStatus: Record<string, number>;
  lowStockProducts: Product[];
  recentOrders: Order[];
}

export interface AdminCustomer {
  id: number;
  email: string;
  fullName: string;
  phone?: string | null;
  role: Role;
  accountStatus: AccountStatus;
  emailVerified: boolean;
  createdAt: string;
  lastLoginAt?: string | null;
}
