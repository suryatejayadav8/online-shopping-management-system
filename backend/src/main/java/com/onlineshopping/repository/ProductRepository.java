package com.onlineshopping.repository;

import com.onlineshopping.entity.Product;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {

    @Query(value = """
        SELECT p FROM Product p
        JOIN FETCH p.category c
        WHERE p.active = true
          AND c.active = true
          AND (:categoryId IS NULL OR c.id = :categoryId)
          AND (:featuredOnly = false OR p.featured = true)
          AND (:minPrice IS NULL OR (p.price * (1 - p.discountPercentage / 100.0)) >= :minPrice)
          AND (:maxPrice IS NULL OR (p.price * (1 - p.discountPercentage / 100.0)) <= :maxPrice)
          AND (:query IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :query, '%'))
               OR LOWER(p.brand) LIKE LOWER(CONCAT('%', :query, '%'))
               OR LOWER(p.description) LIKE LOWER(CONCAT('%', :query, '%')))
        """,
        countQuery = """
        SELECT COUNT(p) FROM Product p
        JOIN p.category c
        WHERE p.active = true
          AND c.active = true
          AND (:categoryId IS NULL OR c.id = :categoryId)
          AND (:featuredOnly = false OR p.featured = true)
          AND (:minPrice IS NULL OR (p.price * (1 - p.discountPercentage / 100.0)) >= :minPrice)
          AND (:maxPrice IS NULL OR (p.price * (1 - p.discountPercentage / 100.0)) <= :maxPrice)
          AND (:query IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :query, '%'))
               OR LOWER(p.brand) LIKE LOWER(CONCAT('%', :query, '%'))
               OR LOWER(p.description) LIKE LOWER(CONCAT('%', :query, '%')))
        """)
    Page<Product> searchActiveProducts(
            @Param("categoryId") Long categoryId,
            @Param("featuredOnly") boolean featuredOnly,
            @Param("minPrice") BigDecimal minPrice,
            @Param("maxPrice") BigDecimal maxPrice,
            @Param("query") String query,
            Pageable pageable
    );

    @Query("SELECT p FROM Product p JOIN FETCH p.category ORDER BY p.createdAt DESC")
    List<Product> findAllWithCategoryOrderByCreatedAtDesc();

    @Query("SELECT p FROM Product p JOIN FETCH p.category WHERE p.id = :id")
    Optional<Product> findByIdWithCategory(@Param("id") Long id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM Product p WHERE p.id = :id")
    Optional<Product> findByIdForUpdate(@Param("id") Long id);

    @Query("SELECT p FROM Product p JOIN FETCH p.category WHERE p.active = true AND p.category.active = true AND p.stockQuantity <= :threshold ORDER BY p.stockQuantity ASC")
    List<Product> findLowStockProducts(@Param("threshold") int threshold);

    boolean existsBySkuIgnoreCase(String sku);
    long countByCategoryId(Long categoryId);
    long countByActiveTrue();
}
