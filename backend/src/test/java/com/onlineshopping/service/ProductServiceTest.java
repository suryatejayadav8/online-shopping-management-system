package com.onlineshopping.service;

import com.onlineshopping.config.AppProperties;
import com.onlineshopping.dto.CatalogDtos;
import com.onlineshopping.entity.Category;
import com.onlineshopping.entity.Product;
import com.onlineshopping.exception.ResourceNotFoundException;
import com.onlineshopping.mapper.EntityMapper;
import com.onlineshopping.repository.CategoryRepository;
import com.onlineshopping.repository.ProductRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock private ProductRepository productRepository;
    @Mock private CategoryRepository categoryRepository;

    private ProductService productService;

    @BeforeEach
    void setUp() {
        AppProperties props = new AppProperties(
                "ELECTROHUB",
                null,
                null,
                null,
                null,
                new AppProperties.Upload("uploads"),
                null
        );
        productService = new ProductService(productRepository, categoryRepository, new EntityMapper(), props);
    }

    @Test
    void listCategories_returnsOnlyActiveElectronicsCategories() {
        Category cat = new Category();
        cat.setId(1L);
        cat.setName("Mobiles & Smartphones");
        cat.setDescription("5G flagship smartphones");
        cat.setActive(true);

        when(categoryRepository.findByActiveTrueOrderByNameAsc()).thenReturn(List.of(cat));

        List<CatalogDtos.CategoryDto> result = productService.listCategories();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).name()).isEqualTo("Mobiles & Smartphones");
    }

    @Test
    void getCategory_throwsWhenCategoryIsInactive() {
        Category inactive = new Category();
        inactive.setId(2L);
        inactive.setName("Fashion & Apparel");
        inactive.setActive(false);

        when(categoryRepository.findById(2L)).thenReturn(Optional.of(inactive));

        assertThatThrownBy(() -> productService.getCategory(2L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Category not found");
    }

    @Test
    void getActiveProduct_throwsWhenCategoryIsInactive() {
        Category inactiveCategory = new Category();
        inactiveCategory.setId(2L);
        inactiveCategory.setName("Fashion & Apparel");
        inactiveCategory.setActive(false);

        Product product = new Product();
        product.setId(5L);
        product.setCategory(inactiveCategory);
        product.setName("Legacy Item");
        product.setSku("FASH-001");
        product.setPrice(new BigDecimal("1999.00"));
        product.setActive(true);

        when(productRepository.findByIdWithCategory(5L)).thenReturn(Optional.of(product));

        assertThatThrownBy(() -> productService.getActiveProduct(5L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Product not found");
    }

    @Test
    void getActiveProduct_returnsActiveElectronicProduct() {
        Category activeCategory = new Category();
        activeCategory.setId(10L);
        activeCategory.setName("Headphones & Earbuds");
        activeCategory.setActive(true);

        Product product = new Product();
        product.setId(1L);
        product.setCategory(activeCategory);
        product.setName("Sony WH-1000XM5 Wireless ANC Headphones");
        product.setSku("ELEC-ANC-001");
        product.setBrand("Sony");
        product.setDescription("Noise cancelling headphones");
        product.setPrice(new BigDecimal("29990.00"));
        product.setDiscountPercentage(new BigDecimal("15.00"));
        product.setStockQuantity(28);
        product.setImageUrl("https://example.com/headphones.jpg");
        product.setActive(true);

        when(productRepository.findByIdWithCategory(1L)).thenReturn(Optional.of(product));

        CatalogDtos.ProductDto dto = productService.getActiveProduct(1L);

        assertThat(dto.categoryName()).isEqualTo("Headphones & Earbuds");
        assertThat(dto.name()).isEqualTo("Sony WH-1000XM5 Wireless ANC Headphones");
    }
}
