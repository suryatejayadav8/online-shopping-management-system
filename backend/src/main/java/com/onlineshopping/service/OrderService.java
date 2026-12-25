package com.onlineshopping.service;

import com.onlineshopping.dto.AddressDtos;
import com.onlineshopping.dto.OrderDtos;
import com.onlineshopping.entity.*;
import com.onlineshopping.exception.BadRequestException;
import com.onlineshopping.exception.ResourceNotFoundException;
import com.onlineshopping.mapper.EntityMapper;
import com.onlineshopping.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.Year;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class OrderService {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final ProductRepository productRepository;
    private final AddressRepository addressRepository;
    private final UserRepository userRepository;
    private final EntityMapper mapper;
    private final Map<PaymentMethod, PaymentProcessor> paymentProcessors;

    public OrderService(
            OrderRepository orderRepository,
            CartRepository cartRepository,
            ProductRepository productRepository,
            AddressRepository addressRepository,
            UserRepository userRepository,
            EntityMapper mapper,
            List<PaymentProcessor> processors
    ) {
        this.orderRepository = orderRepository;
        this.cartRepository = cartRepository;
        this.productRepository = productRepository;
        this.addressRepository = addressRepository;
        this.userRepository = userRepository;
        this.mapper = mapper;
        this.paymentProcessors = processors.stream()
                .collect(Collectors.toMap(PaymentProcessor::supportedMethod, Function.identity()));
    }

    @Transactional
    public OrderDtos.OrderDto placeOrder(Long userId, OrderDtos.PlaceOrderRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        Cart cart = cartRepository.findByUserIdWithItems(userId)
                .orElseThrow(() -> new BadRequestException("Your shopping cart is empty."));
        if (cart.getItems().isEmpty()) {
            throw new BadRequestException("Your shopping cart is empty.");
        }

        Address shippingAddress = resolveShippingAddress(user, request);

        PaymentMethod method = request.paymentMethod() != null
                ? request.paymentMethod()
                : PaymentMethod.CASH_ON_DELIVERY;
        PaymentProcessor processor = paymentProcessors.get(method);
        if (processor == null) {
            throw new BadRequestException("Unsupported payment method: " + method);
        }

        Order order = new Order();
        order.setOrderNumber(generateOrderNumber());
        order.setUser(user);
        order.setAddress(shippingAddress);
        order.setShippingName(shippingAddress.getFullName());
        order.setShippingPhone(shippingAddress.getPhone());
        order.setShippingAddress(shippingAddress.getAddressLine());
        order.setShippingCity(shippingAddress.getCity());
        order.setShippingState(shippingAddress.getState());
        order.setShippingPostalCode(shippingAddress.getPostalCode());
        order.setShippingCountry(shippingAddress.getCountry());
        order.setPaymentMethod(method);
        order.setOrderStatus(OrderStatus.PLACED);
        order.setNotes(request.notes() != null && !request.notes().isBlank() ? request.notes().trim() : null);

        BigDecimal subtotal = BigDecimal.ZERO;
        BigDecimal originalTotal = BigDecimal.ZERO;

        for (CartItem cartItem : cart.getItems()) {
            Product lockedProduct = productRepository.findByIdForUpdate(cartItem.getProduct().getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found during checkout."));

            if (!lockedProduct.isActive()) {
                throw new BadRequestException("Product '" + lockedProduct.getName() + "' is no longer available.");
            }
            if (cartItem.getQuantity() <= 0) {
                throw new BadRequestException("Invalid quantity for product '" + lockedProduct.getName() + "'.");
            }
            if (lockedProduct.getStockQuantity() < cartItem.getQuantity()) {
                throw new BadRequestException(
                        "Insufficient stock for '" + lockedProduct.getName() + "'. Available: " + lockedProduct.getStockQuantity()
                );
            }

            lockedProduct.setStockQuantity(lockedProduct.getStockQuantity() - cartItem.getQuantity());
            productRepository.save(lockedProduct);

            BigDecimal unitPrice = lockedProduct.getEffectivePrice();
            BigDecimal lineSubtotal = unitPrice.multiply(BigDecimal.valueOf(cartItem.getQuantity()));
            BigDecimal originalLine = lockedProduct.getPrice().multiply(BigDecimal.valueOf(cartItem.getQuantity()));

            subtotal = subtotal.add(lineSubtotal);
            originalTotal = originalTotal.add(originalLine);

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setProduct(lockedProduct);
            orderItem.setProductName(lockedProduct.getName());
            orderItem.setProductSku(lockedProduct.getSku());
            orderItem.setProductImage(lockedProduct.getImageUrl());
            orderItem.setQuantity(cartItem.getQuantity());
            orderItem.setUnitPrice(unitPrice);
            orderItem.setSubtotal(lineSubtotal);
            order.getItems().add(orderItem);
        }

        BigDecimal discount = originalTotal.subtract(subtotal).max(BigDecimal.ZERO);
        BigDecimal shipping = subtotal.compareTo(CartService.FREE_SHIPPING_THRESHOLD) >= 0
                ? BigDecimal.ZERO
                : CartService.STANDARD_SHIPPING_FEE;
        BigDecimal total = subtotal.add(shipping);

        order.setSubtotalAmount(subtotal);
        order.setDiscountAmount(discount);
        order.setShippingAmount(shipping);
        order.setTotalAmount(total);
        order.setPaymentStatus(processor.initiatePayment(order));

        Order savedOrder = orderRepository.save(order);

        cart.getItems().clear();
        cartRepository.save(cart);

        return mapper.toOrderDto(savedOrder);
    }

    @Transactional(readOnly = true)
    public List<OrderDtos.OrderDto> listMyOrders(Long userId) {
        return orderRepository.findByUserIdWithItemsOrderByCreatedAtDesc(userId).stream()
                .map(mapper::toOrderDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public OrderDtos.OrderDto getMyOrder(Long userId, Long orderId) {
        Order order = orderRepository.findByIdAndUserIdWithItems(orderId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found."));
        return mapper.toOrderDto(order);
    }

    @Transactional
    public OrderDtos.OrderDto cancelMyOrder(Long userId, Long orderId) {
        Order order = orderRepository.findByIdAndUserIdWithItems(orderId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found."));

        if (order.getOrderStatus() == OrderStatus.CANCELLED) {
            throw new BadRequestException("Order is already cancelled.");
        }
        if (order.getOrderStatus() == OrderStatus.SHIPPED
                || order.getOrderStatus() == OrderStatus.OUT_FOR_DELIVERY
                || order.getOrderStatus() == OrderStatus.DELIVERED) {
            throw new BadRequestException("Orders that have already shipped or been delivered cannot be cancelled.");
        }

        restoreInventory(order);
        order.setOrderStatus(OrderStatus.CANCELLED);
        if (order.getPaymentStatus() == PaymentStatus.PAID) {
            order.setPaymentStatus(PaymentStatus.REFUNDED);
        }
        return mapper.toOrderDto(orderRepository.save(order));
    }

    @Transactional(readOnly = true)
    public List<OrderDtos.OrderDto> listAllOrdersAdmin() {
        return orderRepository.findAllWithItemsAndUserOrderByCreatedAtDesc().stream()
                .map(mapper::toOrderDto)
                .toList();
    }

    @Transactional
    public OrderDtos.OrderDto updateOrderStatusAdmin(Long orderId, OrderStatus newStatus) {
        Order order = orderRepository.findByIdWithItemsAndUser(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found."));
        OrderStatus currentStatus = order.getOrderStatus();

        if (currentStatus == newStatus) {
            return mapper.toOrderDto(order);
        }
        if (currentStatus == OrderStatus.CANCELLED) {
            throw new BadRequestException("Cancelled orders cannot be transitioned to another status.");
        }
        if (currentStatus == OrderStatus.DELIVERED) {
            throw new BadRequestException("Delivered orders are already completed.");
        }

        if (newStatus == OrderStatus.CANCELLED) {
            restoreInventory(order);
            if (order.getPaymentStatus() == PaymentStatus.PAID) {
                order.setPaymentStatus(PaymentStatus.REFUNDED);
            }
        } else if (newStatus == OrderStatus.DELIVERED && order.getPaymentMethod() == PaymentMethod.CASH_ON_DELIVERY) {
            order.setPaymentStatus(PaymentStatus.PAID);
        }

        order.setOrderStatus(newStatus);
        return mapper.toOrderDto(orderRepository.save(order));
    }

    private void restoreInventory(Order order) {
        for (OrderItem item : order.getItems()) {
            productRepository.findByIdForUpdate(item.getProduct().getId()).ifPresent(product -> {
                product.setStockQuantity(product.getStockQuantity() + item.getQuantity());
                productRepository.save(product);
            });
        }
    }

    private Address resolveShippingAddress(User user, OrderDtos.PlaceOrderRequest request) {
        if (request.addressId() != null) {
            return addressRepository.findByIdAndUserId(request.addressId(), user.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Selected shipping address not found."));
        }
        AddressDtos.AddressRequest newAddr = request.newAddress();
        if (newAddr == null) {
            throw new BadRequestException("Please select an existing shipping address or enter a new address.");
        }

        List<Address> existing = addressRepository.findByUserIdOrderByDefaultAddressDescCreatedAtDesc(user.getId());
        boolean makeDefault = newAddr.defaultAddress() || existing.isEmpty();
        if (makeDefault) {
            existing.forEach(a -> a.setDefaultAddress(false));
        }

        Address address = new Address();
        address.setUser(user);
        address.setFullName(newAddr.fullName().trim());
        address.setPhone(newAddr.phone().trim());
        address.setAddressLine(newAddr.addressLine().trim());
        address.setCity(newAddr.city().trim());
        address.setState(newAddr.state().trim());
        address.setPostalCode(newAddr.postalCode().trim());
        address.setCountry(newAddr.country() != null && !newAddr.country().isBlank() ? newAddr.country().trim() : "India");
        address.setLabel(newAddr.label() != null && !newAddr.label().isBlank() ? newAddr.label().trim() : "Home");
        address.setDefaultAddress(makeDefault);
        return addressRepository.save(address);
    }

    private String generateOrderNumber() {
        int suffix = 100000 + RANDOM.nextInt(900000);
        return "ORD-" + Year.now().getValue() + "-" + suffix;
    }
}
