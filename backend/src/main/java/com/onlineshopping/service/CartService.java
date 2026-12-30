package com.onlineshopping.service;

import com.onlineshopping.dto.CartDtos;
import com.onlineshopping.entity.Cart;
import com.onlineshopping.entity.CartItem;
import com.onlineshopping.entity.Product;
import com.onlineshopping.entity.User;
import com.onlineshopping.exception.BadRequestException;
import com.onlineshopping.exception.ResourceNotFoundException;
import com.onlineshopping.mapper.EntityMapper;
import com.onlineshopping.repository.CartItemRepository;
import com.onlineshopping.repository.CartRepository;
import com.onlineshopping.repository.ProductRepository;
import com.onlineshopping.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class CartService {

    public static final BigDecimal FREE_SHIPPING_THRESHOLD = new BigDecimal("999.00");
    public static final BigDecimal STANDARD_SHIPPING_FEE = new BigDecimal("79.00");

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final EntityMapper mapper;

    public CartService(
            CartRepository cartRepository,
            CartItemRepository cartItemRepository,
            ProductRepository productRepository,
            UserRepository userRepository,
            EntityMapper mapper
    ) {
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.mapper = mapper;
    }

    @Transactional
    public CartDtos.CartDto getCart(Long userId) {
        Cart cart = getOrCreateCart(userId);
        return toCartDto(cart);
    }

    @Transactional
    public CartDtos.CartDto addItem(Long userId, CartDtos.AddCartItemRequest request) {
        Cart cart = getOrCreateCart(userId);
        Product product = productRepository.findByIdWithCategory(request.productId())
                .filter(p -> p.isActive() && p.getCategory().isActive())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found or unavailable."));

        if (product.getStockQuantity() <= 0) {
            throw new BadRequestException("This product is currently out of stock.");
        }

        CartItem item = cartItemRepository.findByCartIdAndProductId(cart.getId(), product.getId())
                .orElse(null);

        int newQty = (item != null ? item.getQuantity() : 0) + request.quantity();
        if (newQty > product.getStockQuantity()) {
            throw new BadRequestException("Only " + product.getStockQuantity() + " unit(s) available in stock.");
        }
        if (newQty > 50) {
            throw new BadRequestException("Maximum 50 units allowed per item.");
        }

        if (item == null) {
            item = new CartItem();
            item.setCart(cart);
            item.setProduct(product);
            item.setQuantity(newQty);
            cart.getItems().add(item);
        } else {
            item.setQuantity(newQty);
        }

        cartRepository.save(cart);
        return toCartDto(getOrCreateCart(userId));
    }

    @Transactional
    public CartDtos.CartDto updateItemQuantity(Long userId, Long itemId, CartDtos.UpdateCartItemRequest request) {
        CartItem item = cartItemRepository.findByIdAndCartUserId(itemId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found."));
        Product product = item.getProduct();
        if (!product.isActive() || !product.getCategory().isActive()) {
            throw new BadRequestException("This product is no longer available.");
        }
        if (request.quantity() > product.getStockQuantity()) {
            throw new BadRequestException("Only " + product.getStockQuantity() + " unit(s) available in stock.");
        }

        item.setQuantity(request.quantity());
        cartItemRepository.save(item);
        return toCartDto(getOrCreateCart(userId));
    }

    @Transactional
    public CartDtos.CartDto removeItem(Long userId, Long itemId) {
        CartItem item = cartItemRepository.findByIdAndCartUserId(itemId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found."));
        Cart cart = item.getCart();
        cart.getItems().remove(item);
        cartItemRepository.delete(item);
        return toCartDto(getOrCreateCart(userId));
    }

    @Transactional
    public CartDtos.CartDto clearCart(Long userId) {
        Cart cart = getOrCreateCart(userId);
        cart.getItems().clear();
        cartRepository.save(cart);
        return toCartDto(cart);
    }

    private Cart getOrCreateCart(Long userId) {
        return cartRepository.findByUserIdWithItems(userId).orElseGet(() -> {
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new ResourceNotFoundException("User not found."));
            Cart created = new Cart();
            created.setUser(user);
            return cartRepository.save(created);
        });
    }

    private CartDtos.CartDto toCartDto(Cart cart) {
        List<CartDtos.CartItemDto> items = cart.getItems().stream()
                .map(mapper::toCartItemDto)
                .toList();

        int totalItems = items.stream().mapToInt(CartDtos.CartItemDto::quantity).sum();
        BigDecimal subtotal = items.stream()
                .map(CartDtos.CartItemDto::lineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal originalTotal = items.stream()
                .map(i -> i.originalPrice().multiply(BigDecimal.valueOf(i.quantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal discountAmount = originalTotal.subtract(subtotal).max(BigDecimal.ZERO);
        BigDecimal shippingAmount = items.isEmpty() || subtotal.compareTo(FREE_SHIPPING_THRESHOLD) >= 0
                ? BigDecimal.ZERO
                : STANDARD_SHIPPING_FEE;
        BigDecimal totalAmount = subtotal.add(shippingAmount);

        return new CartDtos.CartDto(
                cart.getId(),
                items,
                totalItems,
                subtotal,
                discountAmount,
                shippingAmount,
                totalAmount
        );
    }
}
