# B.Tech Final-Year Project Report
## ELECTROHUB – Full-Stack Electronics E-Commerce Application with End-to-End DevOps CI/CD Automation

**Author:** Surya Teja Yadav  
**Domain:** Java Full-Stack Development & DevOps Engineering  

---

## 1. Abstract
**ELECTROHUB – Full-Stack Electronics E-Commerce Application** is a full-stack electronics shopping platform developed with **React.js, TypeScript, Tailwind CSS, Java 21, Spring Boot 3.4, Spring Security, Spring Data JPA, and MySQL 8.4**, integrated with an end-to-end DevOps CI/CD pipeline using **Docker, Jenkins, SonarQube, GitHub, Vercel, and Render**. The system eliminates traditional static password vulnerabilities through **cryptographically secure, single-use 6-digit Email OTP authentication** and guarantees transactional inventory integrity via MySQL InnoDB pessimistic row locking.

## 2. Introduction
Modern digital commerce demands responsive user experiences, strict role-based security, transactional consistency during concurrent checkouts, and automated software delivery pipelines. This project bridges full-stack software engineering and production DevOps practices into a modular, maintainable monorepo suitable for enterprise-style deployment.

## 3. Existing System vs. Proposed System
- **Existing Basic Systems**: Often rely on static passwords susceptible to credential stuffing, perform price calculations on the client side, lack atomic inventory locks, and require manual deployment steps.
- **Proposed System**:
  - Passwordless 6-digit Email OTP with HMAC-SHA256 hashing, 5-minute TTL, 60-second resend cooldown, max 5 verification attempts, and rate limiting.
  - Authoritative server-side pricing, shipping calculation, and atomic MySQL 8.4 `FOR UPDATE` stock deduction.
  - Dedicated Admin Dashboard protected by Spring Security `@PreAuthorize("hasRole('ADMIN')")`.
  - Automated 14-stage Jenkins CI/CD pipeline with SonarQube Quality Gate enforcement and automated portfolio updates.

## 4. Software & Hardware Requirements
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Axios, React Router
- **Backend**: Java 21 LTS, Spring Boot 3.4.5, Spring Security, Spring Data JPA / Hibernate, Flyway, SpringDoc OpenAPI
- **Database**: MySQL 8.4 (InnoDB storage engine)
- **DevOps**: Git, GitHub, Docker, Docker Compose, Jenkins, SonarQube, Maven, npm

## 5. System Architecture
```text
Browser (React SPA) --HTTPS/JWT--> Spring Boot REST API --JPA/HikariCP--> MySQL 8.4 (InnoDB)
                                         |
                                         +--> Email Service (SMTP / Resend)
```

## 6. UML & Use Case Overview
- **Customer Actor**: Register/Login via Email OTP, Browse/Search/Filter/Sort Products, Manage Cart, Manage Delivery Addresses, Place COD Order, Track Order Status, Cancel Eligible Orders, Update Profile.
- **Admin Actor**: View Dashboard Metrics & Low-Stock Alerts, Manage Products & Images, Manage Categories, Update Order Fulfillment Status (`PLACED` -> `CONFIRMED` -> `PACKED` -> `SHIPPED` -> `OUT_FOR_DELIVERY` -> `DELIVERED` / `CANCELLED`), Activate/Deactivate Customers.

## 7. MySQL Database Design & ER Relationships
- `users (1) ── (N) addresses`
- `users (1) ── (1) carts (1) ── (N) cart_items (N) ── (1) products (N) ── (1) categories`
- `users (1) ── (N) orders (1) ── (N) order_items (N) ── (1) products`
- `otp_verifications` stores hashed OTPs (`otp_hash`), `purpose`, `expires_at`, `cooldown_until`, `attempts`, `used`, and `request_ip`.

## 8. Implementation Highlights
- **DTO Isolation**: Entities are never returned directly from REST controllers; `EntityMapper` maps JPA entities to immutable Java `record` DTOs.
- **Payment Abstraction**: `PaymentProcessor` interface decouples checkout orchestration from `CashOnDeliveryPaymentProcessor`, enabling future online gateway integration without modifying core order logic.
- **Containerization**: Multi-stage Dockerfiles minimize runtime image footprints and run the Spring Boot API as a non-root user.

## 9. Testing Strategy
- **Backend Unit Tests**: JUnit 5 & Mockito verifying OTP generation, HMAC hashing, expiry, single-use enforcement, attempt limits, cooldowns, backend checkout calculations, stock validation, and cancellation inventory restoration.
- **Backend Integration Tests**: `@SpringBootTest` + `MockMvc` end-to-end validation covering registration/login OTP flow, role-based access control (`403` for customers on `/api/admin/**`), cart mutations, checkout, cancellation, and admin product management.
- **Frontend Tests**: Vitest + React Testing Library verifying login validation, OTP verification & error alerts, product listing/details, cart rendering, checkout submission, and admin dashboard rendering.

## 10. Conclusion & Future Scope
The Online Shopping Management System achieves a clean separation of concerns, secure passwordless authentication, ACID MySQL persistence, and automated CI/CD governance. Future extensions include integrating a PCI-compliant online payment provider via `PaymentProcessor`, customer product reviews, and real-time email/webhook order notifications.
