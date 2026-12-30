package com.onlineshopping.service;

import com.onlineshopping.config.AppProperties;
import com.onlineshopping.dto.CatalogDtos;
import com.onlineshopping.entity.Category;
import com.onlineshopping.entity.Product;
import com.onlineshopping.exception.BadRequestException;
import com.onlineshopping.exception.ConflictException;
import com.onlineshopping.exception.ResourceNotFoundException;
import com.onlineshopping.mapper.EntityMapper;
import com.onlineshopping.repository.CategoryRepository;
import com.onlineshopping.repository.ProductRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class ProductService {

    private static final Map<String, String> ALLOWED_IMAGE_TYPES = Map.of(
            "image/jpeg", ".jpg",
            "image/png", ".png",
            "image/webp", ".webp"
    );

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final EntityMapper mapper;
    private final AppProperties appProperties;

    public ProductService(
            ProductRepository productRepository,
            CategoryRepository categoryRepository,
            EntityMapper mapper,
            AppProperties appProperties
    ) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.mapper = mapper;
        this.appProperties = appProperties;
    }

    @Transactional(readOnly = true)
    public List<CatalogDtos.CategoryDto> listCategories() {
        return categoryRepository.findByActiveTrueOrderByNameAsc().stream()
                .map(mapper::toCategoryDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public CatalogDtos.CategoryDto getCategory(Long id) {
        Category category = categoryRepository.findById(id)
                .filter(Category::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found."));
        return mapper.toCategoryDto(category);
    }

    @Transactional(readOnly = true)
    public CatalogDtos.ProductPageResponse listActiveProducts(
            Long categoryId,
            boolean featuredOnly,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            String query,
            String sort,
            int page,
            int size
    ) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(1, size), 48);
        Sort springSort = resolveSort(sort);
        Pageable pageable = PageRequest.of(safePage, safeSize, springSort);
        String trimmedQuery = (query != null && !query.isBlank()) ? query.trim() : null;

        Page<Product> result = productRepository.searchActiveProducts(
                categoryId, featuredOnly, minPrice, maxPrice, trimmedQuery, pageable
        );
        return new CatalogDtos.ProductPageResponse(
                result.getContent().stream().map(mapper::toProductDto).toList(),
                result.getNumber(),
                result.getSize(),
                result.getTotalElements(),
                result.getTotalPages()
        );
    }

    @Transactional(readOnly = true)
    public CatalogDtos.ProductDto getActiveProduct(Long id) {
        Product product = productRepository.findByIdWithCategory(id)
                .filter(p -> p.isActive() && p.getCategory().isActive())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found."));
        return mapper.toProductDto(product);
    }

    @Transactional(readOnly = true)
    public List<CatalogDtos.ProductDto> listAllProductsAdmin() {
        return productRepository.findAllWithCategoryOrderByCreatedAtDesc().stream()
                .map(mapper::toProductDto)
                .toList();
    }

    @Transactional
    public CatalogDtos.ProductDto createProduct(CatalogDtos.ProductRequest request) {
        String sku = request.sku().trim().toUpperCase();
        if (productRepository.existsBySkuIgnoreCase(sku)) {
            throw new ConflictException("A product with SKU '" + sku + "' already exists.");
        }
        Category category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found."));

        Product product = new Product();
        applyProductFields(product, category, request, sku);
        return mapper.toProductDto(productRepository.save(product));
    }

    @Transactional
    public CatalogDtos.ProductDto updateProduct(Long id, CatalogDtos.ProductRequest request) {
        Product product = productRepository.findByIdWithCategory(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found."));
        String sku = request.sku().trim().toUpperCase();
        if (!product.getSku().equalsIgnoreCase(sku) && productRepository.existsBySkuIgnoreCase(sku)) {
            throw new ConflictException("A product with SKU '" + sku + "' already exists.");
        }
        Category category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found."));

        applyProductFields(product, category, request, sku);
        return mapper.toProductDto(productRepository.save(product));
    }

    @Transactional
    public void deleteProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found."));
        // Soft-deactivate so existing order_items foreign keys remain intact
        product.setActive(false);
        productRepository.save(product);
    }

    @Transactional
    public CatalogDtos.ProductDto uploadProductImage(Long productId, MultipartFile file) {
        Product product = productRepository.findByIdWithCategory(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found."));
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Please select an image file to upload.");
        }
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_IMAGE_TYPES.containsKey(contentType.toLowerCase())) {
            throw new BadRequestException("Only JPEG, PNG, and WebP images are supported.");
        }
        String extension = ALLOWED_IMAGE_TYPES.get(contentType.toLowerCase());
        String filename = UUID.randomUUID() + extension;

        String uploadBase = appProperties.upload() != null && appProperties.upload().dir() != null
                ? appProperties.upload().dir()
                : "uploads";
        Path productDir = Paths.get(uploadBase, "products").toAbsolutePath().normalize();
        try {
            Files.createDirectories(productDir);
            Path destination = productDir.resolve(filename).normalize();
            if (!destination.startsWith(productDir)) {
                throw new BadRequestException("Invalid upload path.");
            }
            Files.copy(file.getInputStream(), destination, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to store uploaded product image.", ex);
        }

        product.setImageUrl("/uploads/products/" + filename);
        return mapper.toProductDto(productRepository.save(product));
    }

    @Transactional
    public CatalogDtos.CategoryDto createCategory(CatalogDtos.CategoryRequest request) {
        String name = request.name().trim();
        if (categoryRepository.existsByNameIgnoreCase(name)) {
            throw new ConflictException("Category '" + name + "' already exists.");
        }
        Category category = new Category();
        category.setName(name);
        category.setDescription(trimOrNull(request.description()));
        category.setImageUrl(trimOrNull(request.imageUrl()));
        return mapper.toCategoryDto(categoryRepository.save(category));
    }

    @Transactional
    public CatalogDtos.CategoryDto updateCategory(Long id, CatalogDtos.CategoryRequest request) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found."));
        String name = request.name().trim();
        if (!category.getName().equalsIgnoreCase(name) && categoryRepository.existsByNameIgnoreCase(name)) {
            throw new ConflictException("Category '" + name + "' already exists.");
        }
        category.setName(name);
        category.setDescription(trimOrNull(request.description()));
        category.setImageUrl(trimOrNull(request.imageUrl()));
        return mapper.toCategoryDto(categoryRepository.save(category));
    }

    @Transactional
    public void deleteCategory(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found."));
        long productCount = productRepository.countByCategoryId(id);
        if (productCount > 0) {
            throw new ConflictException("Cannot delete category while " + productCount + " product(s) are assigned to it.");
        }
        categoryRepository.delete(category);
    }

    private void applyProductFields(Product product, Category category, CatalogDtos.ProductRequest req, String sku) {
        product.setCategory(category);
        product.setName(req.name().trim());
        product.setSku(sku);
        product.setBrand(trimOrNull(req.brand()));
        product.setDescription(req.description().trim());
        product.setPrice(req.price());
        product.setDiscountPercentage(req.discountPercentage() != null ? req.discountPercentage() : BigDecimal.ZERO);
        product.setStockQuantity(req.stockQuantity());
        product.setRating(req.rating() != null ? req.rating() : new BigDecimal("4.50"));
        product.setImageUrl(req.imageUrl().trim());
        product.setFeatured(req.featured());
        product.setActive(req.active());
    }

    private Sort resolveSort(String sort) {
        if (sort == null) {
            return Sort.by(Sort.Direction.DESC, "createdAt");
        }
        return switch (sort.trim().toLowerCase()) {
            case "price_asc" -> Sort.by(Sort.Direction.ASC, "price");
            case "price_desc" -> Sort.by(Sort.Direction.DESC, "price");
            case "rating" -> Sort.by(Sort.Direction.DESC, "rating");
            default -> Sort.by(Sort.Direction.DESC, "createdAt");
        };
    }

    private String trimOrNull(String value) {
        return (value == null || value.isBlank()) ? null : value.trim();
    }
}
