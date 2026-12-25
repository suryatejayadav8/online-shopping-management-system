package com.onlineshopping;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.onlineshopping.entity.Category;
import com.onlineshopping.entity.Product;
import com.onlineshopping.repository.CategoryRepository;
import com.onlineshopping.repository.ProductRepository;
import com.onlineshopping.service.LocalEmailOutbox;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.math.BigDecimal;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ShoppingSystemIntegrationIT {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private LocalEmailOutbox localEmailOutbox;
    @Autowired private CategoryRepository categoryRepository;
    @Autowired private ProductRepository productRepository;

    private Product seededProduct;
    private Category seededCategory;

    @BeforeEach
    void setupCatalog() {
        localEmailOutbox.clear();
        if (categoryRepository.count() == 0) {
            Category cat = new Category();
            cat.setName("Electronics");
            cat.setDescription("Tech gadgets");
            seededCategory = categoryRepository.save(cat);

            Product p = new Product();
            p.setCategory(seededCategory);
            p.setName("Wireless Studio Headphones");
            p.setSku("TEST-HD-001");
            p.setBrand("SoundPro");
            p.setDescription("Active noise cancelling headphones");
            p.setPrice(new BigDecimal("4000.00"));
            p.setDiscountPercentage(new BigDecimal("10.00"));
            p.setStockQuantity(10);
            p.setImageUrl("https://example.com/headphones.jpg");
            p.setFeatured(true);
            p.setActive(true);
            seededProduct = productRepository.save(p);
        } else {
            seededCategory = categoryRepository.findAll().get(0);
            seededProduct = productRepository.findAll().get(0);
            seededProduct.setStockQuantity(10);
            seededProduct = productRepository.save(seededProduct);
        }
    }

    @Test
    void fullCustomerAndAdminEndToEndFlow() throws Exception {
        String customerEmail = "surya.customer@example.com";

        // 1. Validation rejects malformed email
        mockMvc.perform(post("/api/auth/send-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("email", "not-an-email"))))
                .andExpect(status().isBadRequest());

        // 2. Customer requests OTP (OTP must NOT be in JSON response)
        MvcResult sendRes = mockMvc.perform(post("/api/auth/send-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", customerEmail,
                                "fullName", "Surya Customer"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.expiresInSeconds").value(300))
                .andReturn();

        assertThat(sendRes.getResponse().getContentAsString()).doesNotContain("otp");

        // 3. Immediate resend triggers 60-second cooldown (429)
        mockMvc.perform(post("/api/auth/resend-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("email", customerEmail))))
                .andExpect(status().isTooManyRequests());

        // 4. Verify OTP from local email test outbox
        String otp = localEmailOutbox.getLatestFor(customerEmail)
                .orElseThrow()
                .otp();

        MvcResult verifyRes = mockMvc.perform(post("/api/auth/verify-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", customerEmail,
                                "otp", otp,
                                "fullName", "Surya Customer"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.user.role").value("CUSTOMER"))
                .andReturn();

        String customerToken = objectMapper.readTree(verifyRes.getResponse().getContentAsString())
                .get("token").asText();

        // 5. Public catalog search works
        mockMvc.perform(get("/api/products/search").param("q", "Headphones"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].sku").value("TEST-HD-001"));

        // 6. Customer cannot access admin APIs (403)
        mockMvc.perform(get("/api/admin/dashboard")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isForbidden());

        // 7. Customer adds item to cart and checks backend totals
        MvcResult cartRes = mockMvc.perform(post("/api/cart/items")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "productId", seededProduct.getId(),
                                "quantity", 2
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalItems").value(2))
                .andExpect(jsonPath("$.totalAmount").value(7200.00))
                .andReturn();

        Long cartItemId = objectMapper.readTree(cartRes.getResponse().getContentAsString())
                .get("items").get(0).get("id").asLong();

        // 8. Customer updates cart quantity
        mockMvc.perform(put("/api/cart/items/" + cartItemId)
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("quantity", 3))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalItems").value(3));

        // 9. Customer places COD order with inline shipping address
        MvcResult orderRes = mockMvc.perform(post("/api/orders")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "paymentMethod", "CASH_ON_DELIVERY",
                                "newAddress", Map.of(
                                        "fullName", "Surya Customer",
                                        "phone", "9876543210",
                                        "addressLine", "101 Tech Park",
                                        "city", "Hyderabad",
                                        "state", "Telangana",
                                        "postalCode", "500081",
                                        "country", "India",
                                        "label", "Home",
                                        "defaultAddress", true
                                )
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.orderStatus").value("PLACED"))
                .andExpect(jsonPath("$.totalAmount").value(10800.00))
                .andReturn();

        Long orderId = objectMapper.readTree(orderRes.getResponse().getContentAsString())
                .get("id").asLong();

        // Verify inventory deducted (10 - 3 = 7)
        assertThat(productRepository.findById(seededProduct.getId()).orElseThrow().getStockQuantity())
                .isEqualTo(7);

        // 10. Customer cancels order -> inventory restored to 10
        mockMvc.perform(post("/api/orders/" + orderId + "/cancel")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.orderStatus").value("CANCELLED"));

        assertThat(productRepository.findById(seededProduct.getId()).orElseThrow().getStockQuantity())
                .isEqualTo(10);

        // 11. Admin authenticates via OTP and accesses dashboard & product creation
        String adminEmail = "admin@novamart.test";
        mockMvc.perform(post("/api/auth/send-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("email", adminEmail))))
                .andExpect(status().isOk());

        String adminOtp = localEmailOutbox.getLatestFor(adminEmail).orElseThrow().otp();
        MvcResult adminAuthRes = mockMvc.perform(post("/api/auth/verify-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("email", adminEmail, "otp", adminOtp))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.role").value("ADMIN"))
                .andReturn();

        String adminToken = objectMapper.readTree(adminAuthRes.getResponse().getContentAsString())
                .get("token").asText();

        mockMvc.perform(get("/api/admin/dashboard")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalOrders").value(1))
                .andExpect(jsonPath("$.totalCustomers").value(1));

        JsonNode createdProd = objectMapper.readTree(
                mockMvc.perform(post("/api/admin/products")
                                .header("Authorization", "Bearer " + adminToken)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(Map.ofEntries(
                                        Map.entry("categoryId", seededCategory.getId()),
                                        Map.entry("name", "USB-C Dock"),
                                        Map.entry("sku", "ADMIN-DOCK-01"),
                                        Map.entry("brand", "Anker"),
                                        Map.entry("description", "Multiport hub"),
                                        Map.entry("price", 2999.00),
                                        Map.entry("discountPercentage", 10.00),
                                        Map.entry("stockQuantity", 15),
                                        Map.entry("imageUrl", "https://example.com/dock.jpg"),
                                        Map.entry("featured", false),
                                        Map.entry("active", true)
                                ))))
                        .andExpect(status().isCreated())
                        .andReturn().getResponse().getContentAsString()
        );

        assertThat(createdProd.get("effectivePrice").decimalValue()).isEqualByComparingTo("2699.10");
    }
}
