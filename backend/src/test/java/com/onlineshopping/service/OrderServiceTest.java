package com.onlineshopping.service;

import com.onlineshopping.dto.OrderDtos;
import com.onlineshopping.entity.*;
import com.onlineshopping.exception.BadRequestException;
import com.onlineshopping.mapper.EntityMapper;
import com.onlineshopping.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock private OrderRepository orderRepository;
    @Mock private CartRepository cartRepository;
    @Mock private ProductRepository productRepository;
    @Mock private AddressRepository addressRepository;
    @Mock private UserRepository userRepository;

    private OrderService orderService;

    @BeforeEach
    void setUp() {
        orderService = new OrderService(
                orderRepository,
                cartRepository,
                productRepository,
                addressRepository,
                userRepository,
                new EntityMapper(),
                List.of(new CashOnDeliveryPaymentProcessor())
        );
    }

    @Test
    void placeOrder_deductsInventoryAndCalculatesTotalsOnBackend() {
        User customer = new User();
        customer.setId(1L);
        customer.setEmail("buyer@test.com");
        customer.setFullName("Buyer");

        Category cat = new Category();
        cat.setId(10L);
        cat.setName("Electronics");

        Product product = new Product();
        product.setId(100L);
        product.setCategory(cat);
        product.setName("Mechanical Keyboard");
        product.setSku("KBD-100");
        product.setPrice(new BigDecimal("1000.00"));
        product.setDiscountPercentage(new BigDecimal("10.00")); // effective 900.00
        product.setStockQuantity(5);
        product.setActive(true);

        Cart cart = new Cart();
        cart.setId(20L);
        cart.setUser(customer);
        CartItem cartItem = new CartItem();
        cartItem.setCart(cart);
        cartItem.setProduct(product);
        cartItem.setQuantity(2);
        cart.setItems(new ArrayList<>(List.of(cartItem)));

        Address address = new Address();
        address.setId(30L);
        address.setUser(customer);
        address.setFullName("Buyer");
        address.setPhone("9876543210");
        address.setAddressLine("42 MG Road");
        address.setCity("Hyderabad");
        address.setState("Telangana");
        address.setPostalCode("500001");
        address.setCountry("India");

        when(userRepository.findById(1L)).thenReturn(Optional.of(customer));
        when(cartRepository.findByUserIdWithItems(1L)).thenReturn(Optional.of(cart));
        when(addressRepository.findByIdAndUserId(30L, 1L)).thenReturn(Optional.of(address));
        when(productRepository.findByIdForUpdate(100L)).thenReturn(Optional.of(product));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> {
            Order o = inv.getArgument(0);
            o.setId(500L);
            return o;
        });

        OrderDtos.OrderDto result = orderService.placeOrder(
                1L,
                new OrderDtos.PlaceOrderRequest(30L, null, PaymentMethod.CASH_ON_DELIVERY, "Leave at gate")
        );

        assertThat(product.getStockQuantity()).isEqualTo(3);
        assertThat(result.subtotalAmount()).isEqualByComparingTo("1800.00");
        assertThat(result.discountAmount()).isEqualByComparingTo("200.00");
        assertThat(result.shippingAmount()).isEqualByComparingTo("0.00");
        assertThat(result.totalAmount()).isEqualByComparingTo("1800.00");
        assertThat(result.paymentMethod()).isEqualTo(PaymentMethod.CASH_ON_DELIVERY);
        assertThat(cart.getItems()).isEmpty();
    }

    @Test
    void placeOrder_rejectsInsufficientStock() {
        User customer = new User();
        customer.setId(1L);

        Product product = new Product();
        product.setId(100L);
        product.setName("Limited Item");
        product.setPrice(new BigDecimal("500.00"));
        product.setStockQuantity(1);
        product.setActive(true);

        Cart cart = new Cart();
        cart.setUser(customer);
        CartItem cartItem = new CartItem();
        cartItem.setProduct(product);
        cartItem.setQuantity(3);
        cart.setItems(new ArrayList<>(List.of(cartItem)));

        Address address = new Address();
        address.setId(30L);
        address.setFullName("Buyer");

        when(userRepository.findById(1L)).thenReturn(Optional.of(customer));
        when(cartRepository.findByUserIdWithItems(1L)).thenReturn(Optional.of(cart));
        when(addressRepository.findByIdAndUserId(30L, 1L)).thenReturn(Optional.of(address));
        when(productRepository.findByIdForUpdate(100L)).thenReturn(Optional.of(product));

        assertThatThrownBy(() -> orderService.placeOrder(
                1L, new OrderDtos.PlaceOrderRequest(30L, null, PaymentMethod.CASH_ON_DELIVERY, null)
        ))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("Insufficient stock");

        verify(orderRepository, never()).save(any());
    }

    @Test
    void cancelMyOrder_restoresInventory() {
        User customer = new User();
        customer.setId(1L);
        customer.setEmail("buyer@test.com");

        Product product = new Product();
        product.setId(100L);
        product.setStockQuantity(8);

        Order order = new Order();
        order.setId(500L);
        order.setUser(customer);
        order.setOrderStatus(OrderStatus.PLACED);
        OrderItem item = new OrderItem();
        item.setProduct(product);
        item.setQuantity(2);
        order.setItems(List.of(item));

        when(orderRepository.findByIdAndUserIdWithItems(500L, 1L)).thenReturn(Optional.of(order));
        when(productRepository.findByIdForUpdate(100L)).thenReturn(Optional.of(product));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));

        OrderDtos.OrderDto cancelled = orderService.cancelMyOrder(1L, 500L);

        assertThat(cancelled.orderStatus()).isEqualTo(OrderStatus.CANCELLED);
        assertThat(product.getStockQuantity()).isEqualTo(10);
    }
}
