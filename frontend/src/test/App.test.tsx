import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { NotificationProvider } from '../context/NotificationContext';
import { AuthProvider } from '../context/AuthContext';
import { CartProvider } from '../context/CartContext';
import { WishlistProvider } from '../context/WishlistContext';
import { LoginPage } from '../pages/LoginPage';
import { VerifyOtpPage } from '../pages/VerifyOtpPage';
import { ProductListPage } from '../pages/ProductListPage';
import { ProductDetailsPage } from '../pages/ProductDetailsPage';
import { WishlistPage } from '../pages/WishlistPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';
import * as apiModule from '../services/api';

vi.mock('../services/api', async () => {
  const actual = await vi.importActual<typeof import('../services/api')>('../services/api');
  return {
    ...actual,
    authApi: {
      sendOtp: vi.fn(),
      resendOtp: vi.fn(),
      verifyOtp: vi.fn(),
      logout: vi.fn(),
      me: vi.fn().mockRejectedValue(new Error('unauthenticated')),
      updateProfile: vi.fn(),
    },
    catalogApi: {
      listCategories: vi.fn().mockResolvedValue([
        { id: 1, name: 'Headphones & Earbuds', description: 'Wireless ANC headphones and earbuds', imageUrl: null, createdAt: '2026-01-01T00:00:00Z' },
        { id: 2, name: 'Laptops & Computers', description: 'Ultrabooks and workstations', imageUrl: null, createdAt: '2026-01-01T00:00:00Z' },
      ]),
      listProducts: vi.fn().mockResolvedValue({
        content: [
          {
            id: 10,
            categoryId: 1,
            categoryName: 'Headphones & Earbuds',
            name: 'Studio Headphones',
            sku: 'HD-10',
            brand: 'Sony',
            description: 'Noise cancelling audio',
            originalPrice: 10000,
            discountPercentage: 10,
            effectivePrice: 9000,
            stockQuantity: 8,
            rating: 4.8,
            reviewCount: 40,
            imageUrl: 'https://example.com/hp.jpg',
            featured: true,
            active: true,
            createdAt: '2026-01-01T00:00:00Z',
          },
        ],
        page: 0,
        size: 12,
        totalElements: 1,
        totalPages: 1,
      }),
      searchProducts: vi.fn(),
      getProduct: vi.fn().mockResolvedValue({
        id: 10,
        categoryId: 1,
        categoryName: 'Headphones & Earbuds',
        name: 'Studio Headphones',
        sku: 'HD-10',
        brand: 'Sony',
        description: 'Noise cancelling audio',
        originalPrice: 10000,
        discountPercentage: 10,
        effectivePrice: 9000,
        stockQuantity: 8,
        rating: 4.8,
        reviewCount: 40,
        imageUrl: 'https://example.com/hp.jpg',
        featured: true,
        active: true,
        createdAt: '2026-01-01T00:00:00Z',
      }),
    },
    cartApi: {
      getCart: vi.fn().mockResolvedValue({
        id: 1,
        items: [
          {
            id: 5,
            productId: 10,
            productName: 'Studio Headphones',
            brand: 'Sony',
            imageUrl: 'https://example.com/hp.jpg',
            originalPrice: 10000,
            discountPercentage: 10,
            unitPrice: 9000,
            quantity: 1,
            availableStock: 8,
            lineTotal: 9000,
          },
        ],
        totalItems: 1,
        subtotalAmount: 9000,
        discountAmount: 1000,
        shippingAmount: 0,
        totalAmount: 9000,
      }),
      addItem: vi.fn(),
      updateItem: vi.fn(),
      removeItem: vi.fn(),
      clearCart: vi.fn(),
    },
    addressApi: {
      list: vi.fn().mockResolvedValue([
        {
          id: 1,
          fullName: 'Surya Teja',
          phone: '9876543210',
          addressLine: '101 Tech Park',
          city: 'Hyderabad',
          state: 'Telangana',
          postalCode: '500081',
          country: 'India',
          label: 'Home',
          defaultAddress: true,
        },
      ]),
      create: vi.fn(),
      update: vi.fn(),
      remove: vi.fn(),
    },
    orderApi: {
      placeOrder: vi.fn().mockResolvedValue({
        id: 77,
        orderNumber: 'ORD-2026-100001',
        customerId: 1,
        customerEmail: 'surya@example.com',
        customerName: 'Surya Teja',
        shippingName: 'Surya Teja',
        shippingPhone: '9876543210',
        shippingAddress: '101 Tech Park',
        shippingCity: 'Hyderabad',
        shippingState: 'Telangana',
        shippingPostalCode: '500081',
        shippingCountry: 'India',
        subtotalAmount: 9000,
        discountAmount: 1000,
        shippingAmount: 0,
        totalAmount: 9000,
        paymentMethod: 'CASH_ON_DELIVERY',
        paymentStatus: 'PENDING',
        orderStatus: 'PLACED',
        items: [],
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z',
      }),
      listMine: vi.fn(),
      getMine: vi.fn(),
      cancelMine: vi.fn(),
    },
    adminApi: {
      dashboard: vi.fn().mockResolvedValue({
        totalCustomers: 12,
        totalProducts: 15,
        activeProducts: 14,
        totalOrders: 9,
        completedRevenue: 54000,
        pipelineRevenue: 72000,
        pendingOrders: 2,
        ordersByStatus: { PLACED: 2, DELIVERED: 7 },
        lowStockProducts: [],
        recentOrders: [],
      }),
    },
  };
});

function renderWithProviders(
  ui: React.ReactElement,
  initialEntries: ComponentProps<typeof MemoryRouter>['initialEntries'] = ['/'],
) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <NotificationProvider>
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>{ui}</WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </NotificationProvider>
    </MemoryRouter>,
  );
}

describe('Online Shopping Management Frontend', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('validates login email and sends OTP to navigate to verification page', async () => {
    const user = userEvent.setup();
    vi.mocked(apiModule.authApi.sendOtp).mockResolvedValue({
      message: 'Verification code sent.',
      expiresInSeconds: 300,
      resendCooldownSeconds: 60,
    });

    renderWithProviders(
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/verify-otp" element={<VerifyOtpPage />} />
      </Routes>,
      ['/login'],
    );

    await user.click(screen.getByRole('button', { name: /send otp/i }));
    expect(await screen.findByText(/valid email address/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/email address/i), 'customer@novamart.test');
    await user.click(screen.getByRole('button', { name: /send otp/i }));

    await waitFor(() => {
      expect(apiModule.authApi.sendOtp).toHaveBeenCalledWith(
        expect.objectContaining({ email: 'customer@novamart.test', purpose: 'LOGIN' }),
      );
      expect(screen.getByText(/verify email otp/i)).toBeInTheDocument();
    });
  });

  it('verifies 6-digit OTP and handles incorrect OTP error', async () => {
    const user = userEvent.setup();
    vi.mocked(apiModule.authApi.verifyOtp).mockRejectedValueOnce(new Error('Incorrect verification code.'));

    renderWithProviders(
      <Routes>
        <Route path="/verify-otp" element={<VerifyOtpPage />} />
      </Routes>,
      [{ pathname: '/verify-otp', state: { email: 'customer@novamart.test', cooldown: 60 } }],
    );

    await user.type(screen.getByLabelText(/6-digit verification code/i), '123456');
    await user.click(screen.getByRole('button', { name: /verify & sign in/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/incorrect verification code/i);
  });

  it('renders product listing and product details pages', async () => {
    renderWithProviders(
      <Routes>
        <Route path="/products" element={<ProductListPage />} />
      </Routes>,
      ['/products'],
    );

    expect(await screen.findByText('Studio Headphones')).toBeInTheDocument();

    renderWithProviders(
      <Routes>
        <Route path="/products/:id" element={<ProductDetailsPage />} />
      </Routes>,
      ['/products/10'],
    );

    expect(await screen.findByText(/noise cancelling audio/i)).toBeInTheDocument();
  });

  it('displays persisted cart items and completes COD checkout', async () => {
    const user = userEvent.setup();
    localStorage.setItem('novamart_jwt_token', 'fake-jwt');
    vi.mocked(apiModule.authApi.me).mockResolvedValue({
      id: 1,
      email: 'surya@example.com',
      fullName: 'Surya Teja',
      role: 'CUSTOMER',
      accountStatus: 'ACTIVE',
      emailVerified: true,
      createdAt: '2026-01-01T00:00:00Z',
    });

    renderWithProviders(
      <Routes>
        <Route path="/cart" element={<CartPage />} />
      </Routes>,
      ['/cart'],
    );

    expect(await screen.findByText('Studio Headphones')).toBeInTheDocument();

    renderWithProviders(
      <Routes>
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/order-confirmation" element={<div>Order Confirmed Screen</div>} />
      </Routes>,
      ['/checkout'],
    );

    const placeBtn = await screen.findByRole('button', { name: /place order \(cod\)/i });
    await user.click(placeBtn);

    await waitFor(() => {
      expect(apiModule.orderApi.placeOrder).toHaveBeenCalled();
      expect(screen.getByText('Order Confirmed Screen')).toBeInTheDocument();
    });
  });

  it('renders Admin Dashboard statistics', async () => {
    renderWithProviders(<AdminDashboardPage />);
    expect(await screen.findByText('Admin Dashboard')).toBeInTheDocument();
    expect(screen.getByText('12')).toBeInTheDocument();
  });

  it('saves electronics product to wishlist and displays it on WishlistPage', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <Routes>
        <Route path="/products" element={<ProductListPage />} />
        <Route path="/wishlist" element={<WishlistPage />} />
      </Routes>,
      ['/products'],
    );

    const wishlistBtn = await screen.findByRole('button', { name: /save studio headphones to wishlist/i });
    await user.click(wishlistBtn);
    expect(screen.getByRole('button', { name: /remove studio headphones from wishlist/i })).toBeInTheDocument();

    renderWithProviders(
      <Routes>
        <Route path="/wishlist" element={<WishlistPage />} />
      </Routes>,
      ['/wishlist'],
    );

    expect(await screen.findByText('Studio Headphones')).toBeInTheDocument();
    expect(screen.getByText(/1 saved electronics item/i)).toBeInTheDocument();
  });
});
