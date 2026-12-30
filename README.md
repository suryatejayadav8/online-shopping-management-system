# ELECTROHUB – Full-Stack Electronics E-Commerce Application

A full-stack electronics e-commerce application built with **React.js (TypeScript, Vite, Tailwind CSS)**, **Java 21 + Spring Boot 3.4**, and **MySQL 8.4**, featuring passwordless **6-digit Email OTP authentication**, **Spring Security JWT**, **Role-Based Admin Dashboard**, **Docker & Docker Compose**, **Jenkins CI/CD**, **SonarQube**, and automated portfolio integration.

---

## 1. Project Overview
**ELECTROHUB** is a full-stack electronics shopping platform engineered for customers and store administrators:
- **Customers**: Passwordless registration and sign-in via 6-digit Email OTP, electronics catalog browsing, keyword search, category/price/brand/rating filtering, sorting, persistent MySQL shopping cart, wishlist management, delivery address book, transactional Cash on Delivery (COD) checkout, order tracking, and eligible order cancellation with automatic stock restoration.
- **Administrators**: Role-protected dashboard displaying customer counts, active/total products, order pipeline counts, completed/pipeline revenue, low-stock alerts, product CRUD with image uploads, category management, order fulfillment updates, and customer account activation/deactivation.

## 2. Problem Statement & Objectives
Traditional e-commerce prototypes often rely on static JSON data, insecure plaintext passwords, or non-transactional stock updates that risk overselling. This project solves those challenges by implementing:
1. Cryptographically secure, time-bound, single-use Email OTP authentication.
2. Authoritative backend price, discount, shipping, and total calculation (never trusting frontend-submitted prices).
3. MySQL 8.4 InnoDB ACID transactions with `PESSIMISTIC_WRITE` row locks during checkout and cancellation.
4. Automated multi-stage CI/CD quality gates and containerized builds.

## 3. Technology Stack
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Axios, React Router v6, Lucide Icons, Vitest + React Testing Library
- **Backend**: Java 21, Spring Boot 3.4.5, Spring Security, Spring Data JPA, Hibernate ORM, Flyway, Bean Validation, JJWT 0.12.6, SpringDoc OpenAPI (Swagger UI), Spring Boot Actuator, JUnit 5 + Mockito + JaCoCo
- **Database**: MySQL 8.4 (InnoDB, `utf8mb4`)
- **Email**: SMTP (`JavaMailSender`) or Resend REST API + configurable `local` testing outbox
- **DevOps & Hosting**: Git, GitHub, Docker, Docker Compose, Jenkins (`OnlineShopping-CI-CD`), SonarQube (`online-shopping-management`), Vercel (Frontend), Render (Backend Docker)

## 4. Architecture Diagram

```text
+-------------------+       HTTPS / REST + JWT        +---------------------------+
|  React + Vite UI  | ------------------------------> |  Spring Boot 3.4 Backend  |
| (Vercel / Nginx)  |                                 | (Render Docker / :8090)   |
+-------------------+                                 +-------------+-------------+
                                                                    |
                                         +--------------------------+--------------------------+
                                         |                                                     |
                                         v                                                     v
                           +---------------------------+                         +---------------------------+
                           |    MySQL 8.4 (InnoDB)     |                         |  Email Service (OTP)      |
                           |   shopping_db / Flyway    |                         |  SMTP / Resend / Local    |
                           +---------------------------+                         +---------------------------+

CI/CD Pipeline:
GitHub Push (main) --> Jenkins (OnlineShopping-CI-CD) --> Lint + Vitest + JUnit + Integration Tests
                   --> SonarQube Quality Gate (online-shopping-management)
                   --> Docker Build & Validation --> Deploy Backend (Render) & Frontend (Vercel)
                   --> Health Check --> GitHub repository_dispatch --> Portfolio Auto-Update
```

## 5. Folder Structure
```text
online-shopping-management-system/
├── backend/
│   ├── src/main/java/com/onlineshopping/
│   │   ├── config/          # SecurityConfig, OpenApiConfig, AppProperties, AdminBootstrapRunner, WebConfig
│   │   ├── controller/      # Auth, Product, Category, Cart, Address, Order, Admin REST controllers
│   │   ├── dto/             # Request/Response Java records with Bean Validation
│   │   ├── entity/          # JPA entities & enums mapped to MySQL 8.4 InnoDB tables
│   │   ├── exception/       # GlobalExceptionHandler & domain exceptions
│   │   ├── mapper/          # EntityMapper (DTO isolation)
│   │   ├── repository/      # Spring Data JPA repositories + PESSIMISTIC_WRITE locks
│   │   └── service/         # OTP, Email, Auth, Product, Cart, Address, Order, Payment, Admin services
│   ├── src/main/resources/
│   │   ├── application*.properties
│   │   └── db/migration/    # Flyway V1__init_schema.sql, V2__seed_catalog.sql
│   ├── src/test/java/       # JUnit 5, Mockito & SpringBootTest MockMvc integration tests
│   ├── Dockerfile
│   └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── components/      # Navbar, Footer, ProductCard, ProductGrid, SearchBar, CartItemRow, guards
│   │   ├── context/         # AuthContext, CartContext, NotificationContext
│   │   ├── layouts/         # MainLayout, AdminLayout
│   │   ├── pages/           # 16 customer pages + 5 admin management pages
│   │   ├── services/        # Axios client & typed API wrappers
│   │   └── test/            # Vitest + React Testing Library specs
│   ├── Dockerfile
│   ├── nginx.conf
│   └── vercel.json
├── database/
│   └── migrations/          # MySQL 8.4 schema & seed SQL
├── docker/
│   └── docker-compose.yml   # Isolated MySQL 8.4 + Backend + Frontend stack
├── docs/
│   └── BTech_Project_Report.md
├── Jenkinsfile
├── sonar-project.properties
├── LICENSE
└── .env.example
```

## 6. MySQL 8.4 Database Design & ER Overview
All 9 tables use `InnoDB` and `utf8mb4_unicode_ci`:
- `users` 1---N `addresses`
- `users` 1---1 `carts` 1---N `cart_items` N---1 `products` N---1 `categories`
- `users` 1---N `orders` 1---N `order_items` N---1 `products`
- `otp_verifications` (indexed by `(email, created_at)` and `expires_at`)

## 7. Email OTP Security Flow
1. User enters email (and optional full name for registration) and clicks **Send OTP**.
2. Backend checks 60-second resend cooldown and per-email / per-IP rate limits (returning HTTP `429` with `Retry-After` if exceeded).
3. `SecureRandom` generates a 6-digit OTP; only its HMAC-SHA256 hash is stored in `otp_verifications` with a 5-minute expiration.
4. HTML email containing app name, recipient email, 6-digit OTP, 5-minute expiry, and security notice is sent via SMTP, Resend, or `local` test outbox.
5. On `/verify-otp`, up to 5 wrong attempts are allowed before locking the OTP. Successful verification marks `used = true`, updates `last_login_at`, and issues a JWT via `HttpOnly` cookie and JSON token response.

## 8. REST API Endpoints (Swagger UI at `/swagger-ui.html`)
- **Auth**: `POST /api/auth/send-otp`, `POST /api/auth/verify-otp`, `POST /api/auth/resend-otp`, `POST /api/auth/logout`, `GET /api/auth/me`, `PUT /api/auth/me`
- **Catalog**: `GET /api/products`, `GET /api/products/{id}`, `GET /api/products/search`, `GET /api/products/category/{categoryId}`, `GET /api/categories`, `GET /api/categories/{id}`
- **Cart**: `GET /api/cart`, `POST /api/cart/items`, `PUT /api/cart/items/{itemId}`, `DELETE /api/cart/items/{itemId}`, `DELETE /api/cart`
- **Addresses**: `GET /api/addresses`, `POST /api/addresses`, `PUT /api/addresses/{id}`, `DELETE /api/addresses/{id}`
- **Orders**: `POST /api/orders`, `GET /api/orders`, `GET /api/orders/{id}`, `POST /api/orders/{id}/cancel`
- **Admin (`ROLE_ADMIN`)**: `GET /api/admin/dashboard`, `GET/POST/PUT/DELETE /api/admin/products`, `POST /api/admin/products/{id}/image`, `GET/POST/PUT/DELETE /api/admin/categories`, `GET /api/admin/orders`, `PUT /api/admin/orders/{id}/status`, `GET /api/admin/customers`, `PUT /api/admin/customers/{id}/status`

## 9. Local Setup & Docker Compose
1. Copy `.env.example` to `.env` and fill in strong secrets (`DB_PASSWORD`, `MYSQL_ROOT_PASSWORD`, `JWT_SECRET`, `OTP_HMAC_SECRET`).
2. Start the full MySQL 8.4 + Spring Boot + React stack:
   ```bash
   docker compose --env-file .env -f docker/docker-compose.yml up --build
   ```
3. Access:
   - Frontend: `http://localhost:5175`
   - Backend Swagger UI: `http://localhost:8095/swagger-ui.html`
   - Backend Health: `http://localhost:8095/actuator/health`
   - MySQL 8.4: `localhost:3308` (`shopping_db`)

## 10. Running Automated Tests
```bash
# Backend unit tests, integration tests, and JaCoCo coverage report
cd backend
./mvnw clean verify

# Frontend lint, Vitest unit tests, and Vite production build
cd frontend
npm ci
npm run lint
npm run test
npm run build
```

## 11. Jenkins (`OnlineShopping-CI-CD`) & SonarQube (`online-shopping-management`)
- Create a dedicated Jenkins Pipeline job named **`OnlineShopping-CI-CD`** pointing to `Jenkinsfile` (completely separate from `PeopleDesk-CI-CD`).
- Configure Jenkins Credentials: `osm-sonar-token`, `osm-render-deploy-hook`, `osm-vercel-token`, `osm-vercel-org-id`, `osm-vercel-project-id`, `osm-backend-health-url`, `osm-frontend-url`, and `PORTFOLIO_REPO_TOKEN`.
- SonarQube uses project key **`online-shopping-management`** via `sonar-project.properties`.

## 12. Future Enhancements
- Pluggable online payment gateway implementation (Stripe / Razorpay) implementing `PaymentProcessor`.
- Product reviews & wishlist persistence.
- Email order status notifications.
