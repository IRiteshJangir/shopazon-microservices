# Shopazon — Microservices E-Commerce Platform

An Amazon-style, full-stack e-commerce platform built with a **Microservices Architecture**, **MERN Stack**, **Polyglot Persistence**, and **Docker Compose**.

Includes a complete **User Panel** (storefront, filters, product details, cart, checkout, order tracking, about) and an **Admin Panel** (analytics KPIs, inventory management, order status control).

---

## Architecture Overview

Every service is isolated in its own Docker container following the **Database-per-Service** pattern, with a single **API Gateway** acting as the entry point for both frontends.

```text
User Panel (:3000) ─┐
                    ├──► API Gateway (:8000) ──┬──► Auth Service (:8001)     ──► MongoDB (auth_db)
Admin Panel (:3001) ┘    (Rate Limiting)       ├──► Product Service (:8002)  ──► MongoDB (product_db)
                                               ├──► Cart Service (:8003)     ──► Redis
                                               └──► Order Service (:8004)    ──► PostgreSQL (order_db)
                                                         │
                                                         ▼
                                                    RabbitMQ (order_events)
                                                         │
                                                         ▼
                                               Notification Service (Worker)
```
