import axios from 'axios';
import type {
  Address,
  AdminCustomer,
  AdminDashboardStats,
  Cart,
  Category,
  Order,
  OrderStatus,
  Product,
  ProductPage,
  UserProfile,
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const TOKEN_KEY = 'novamart_jwt_token';

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // ignore storage failures
  }
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      setStoredToken(null);
      window.dispatchEvent(new CustomEvent('novamart:unauthorized'));
    }
    return Promise.reject(error);
  },
);

export function extractErrorMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: string; fieldErrors?: Record<string, string> } | undefined;
    if (data?.fieldErrors) {
      const first = Object.values(data.fieldErrors)[0];
      if (first) return first;
    }
    if (data?.message) return data.message;
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

export const authApi = {
  sendOtp: (payload: { email: string; fullName?: string; purpose?: 'REGISTER' | 'LOGIN' }) =>
    apiClient
      .post<{ message: string; expiresInSeconds: number; resendCooldownSeconds: number }>('/auth/send-otp', payload)
      .then((r) => r.data),
  resendOtp: (payload: { email: string; fullName?: string; purpose?: 'REGISTER' | 'LOGIN' }) =>
    apiClient
      .post<{ message: string; expiresInSeconds: number; resendCooldownSeconds: number }>('/auth/resend-otp', payload)
      .then((r) => r.data),
  verifyOtp: (payload: { email: string; otp: string; fullName?: string }) =>
    apiClient
      .post<{ message: string; token: string; user: UserProfile }>('/auth/verify-otp', payload)
      .then((r) => r.data),
  logout: () => apiClient.post('/auth/logout').then((r) => r.data),
  me: () => apiClient.get<UserProfile>('/auth/me').then((r) => r.data),
  updateProfile: (payload: { fullName: string; phone?: string }) =>
    apiClient.put<UserProfile>('/auth/me', payload).then((r) => r.data),
};

export const catalogApi = {
  listCategories: () => apiClient.get<Category[]>('/categories').then((r) => r.data),
  listProducts: (params?: {
    categoryId?: number;
    featured?: boolean;
    minPrice?: number;
    maxPrice?: number;
    q?: string;
    sort?: string;
    page?: number;
    size?: number;
  }) => apiClient.get<ProductPage>('/products', { params }).then((r) => r.data),
  searchProducts: (params: {
    q?: string;
    categoryId?: number;
    minPrice?: number;
    maxPrice?: number;
    sort?: string;
    page?: number;
    size?: number;
  }) => apiClient.get<ProductPage>('/products/search', { params }).then((r) => r.data),
  getProduct: (id: number) => apiClient.get<Product>(`/products/${id}`).then((r) => r.data),
};

export const cartApi = {
  getCart: () => apiClient.get<Cart>('/cart').then((r) => r.data),
  addItem: (productId: number, quantity = 1) =>
    apiClient.post<Cart>('/cart/items', { productId, quantity }).then((r) => r.data),
  updateItem: (itemId: number, quantity: number) =>
    apiClient.put<Cart>(`/cart/items/${itemId}`, { quantity }).then((r) => r.data),
  removeItem: (itemId: number) => apiClient.delete<Cart>(`/cart/items/${itemId}`).then((r) => r.data),
  clearCart: () => apiClient.delete<Cart>('/cart').then((r) => r.data),
};

export const addressApi = {
  list: () => apiClient.get<Address[]>('/addresses').then((r) => r.data),
  create: (payload: Omit<Address, 'id'>) => apiClient.post<Address>('/addresses', payload).then((r) => r.data),
  update: (id: number, payload: Omit<Address, 'id'>) =>
    apiClient.put<Address>(`/addresses/${id}`, payload).then((r) => r.data),
  remove: (id: number) => apiClient.delete(`/addresses/${id}`),
};

export const orderApi = {
  placeOrder: (payload: {
    addressId?: number;
    newAddress?: Omit<Address, 'id'>;
    paymentMethod?: 'CASH_ON_DELIVERY';
    notes?: string;
  }) => apiClient.post<Order>('/orders', payload).then((r) => r.data),
  listMine: () => apiClient.get<Order[]>('/orders').then((r) => r.data),
  getMine: (id: number) => apiClient.get<Order>(`/orders/${id}`).then((r) => r.data),
  cancelMine: (id: number) => apiClient.post<Order>(`/orders/${id}/cancel`).then((r) => r.data),
};

export const adminApi = {
  dashboard: () => apiClient.get<AdminDashboardStats>('/admin/dashboard').then((r) => r.data),
  listProducts: () => apiClient.get<Product[]>('/admin/products').then((r) => r.data),
  createProduct: (payload: Record<string, unknown>) =>
    apiClient.post<Product>('/admin/products', payload).then((r) => r.data),
  updateProduct: (id: number, payload: Record<string, unknown>) =>
    apiClient.put<Product>(`/admin/products/${id}`, payload).then((r) => r.data),
  deleteProduct: (id: number) => apiClient.delete(`/admin/products/${id}`),
  uploadProductImage: (id: number, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient
      .post<Product>(`/admin/products/${id}/image`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data);
  },
  listCategories: () => apiClient.get<Category[]>('/admin/categories').then((r) => r.data),
  createCategory: (payload: { name: string; description?: string; imageUrl?: string }) =>
    apiClient.post<Category>('/admin/categories', payload).then((r) => r.data),
  updateCategory: (id: number, payload: { name: string; description?: string; imageUrl?: string }) =>
    apiClient.put<Category>(`/admin/categories/${id}`, payload).then((r) => r.data),
  deleteCategory: (id: number) => apiClient.delete(`/admin/categories/${id}`),
  listOrders: () => apiClient.get<Order[]>('/admin/orders').then((r) => r.data),
  updateOrderStatus: (id: number, orderStatus: OrderStatus) =>
    apiClient.put<Order>(`/admin/orders/${id}/status`, { orderStatus }).then((r) => r.data),
  listCustomers: () => apiClient.get<AdminCustomer[]>('/admin/customers').then((r) => r.data),
  updateCustomerStatus: (id: number, accountStatus: 'ACTIVE' | 'INACTIVE') =>
    apiClient.put<AdminCustomer>(`/admin/customers/${id}/status`, { accountStatus }).then((r) => r.data),
};
