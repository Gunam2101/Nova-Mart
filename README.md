# 🛍️ NOVA MART — Modern Full-Stack E-Commerce Platform

<p align="center">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=28&pause=1000&color=14B8A6&center=true&vCenter=true&width=650&lines=Welcome+to+NOVA+MART;A+Modern+E-Commerce+Experience;Built+with+React+%2B+TypeScript+%2B+SQLite" alt="Typing SVG" />
</p>

<p align="center">
  A modern, responsive, and full-stack e-commerce application built for the Indian market.
  <br />
  Designed with clean architecture, secure order processing, and reliable database transactions.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/Node.js-Backend-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/SQLite-Database-003B57?style=for-the-badge&logo=sqlite&logoColor=white" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Frontend-Vite-646CFF?style=flat-square&logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/Styling-Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" />
  <img src="https://img.shields.io/badge/ORM-Drizzle-C5F74F?style=flat-square" />
  <img src="https://img.shields.io/badge/Testing-Vitest-6E9F18?style=flat-square&logo=vitest&logoColor=white" />
</p>

---

## ✨ Overview

**NOVA MART** is a full-stack e-commerce platform that provides a complete online shopping experience, from product discovery to order confirmation.

Built using React, TypeScript, Express.js, SQLite, and Drizzle ORM, the application focuses on responsive design, secure backend operations, data integrity, and maintainable software architecture.

### 🎯 Project Highlights

- 🛒 Complete shopping experience with persistent cart management.
- 🔍 Product search, category filtering, and sorting.
- 📦 Real-time stock availability from the database.
- 🔐 Server-side price verification and checkout validation.
- ⚡ Atomic database transactions for order processing.
- 📱 Responsive interface for desktop, tablet, and mobile.
- 🧪 Automated frontend and backend testing.

---

## 🚀 Key Features

| Feature | Description |
|---|---|
| 🏠 Home Storefront | Modern landing page with featured products and categories |
| 🔎 Product Discovery | Search, filter, and sort products |
| 📄 Product Details | Product information, stock status, and quantity selection |
| 🛒 Shopping Cart | Persistent cart using localStorage |
| 💳 Checkout | Validated Indian customer and delivery details |
| 📦 Order Management | Unique order ID and persisted order information |
| 🛡️ Secure Pricing | Server calculates product prices and order totals |
| 🔄 Stock Management | Transaction-based inventory updates |
| 📱 Responsive UI | Desktop, tablet, and mobile support |

---

## 🧰 Tech Stack

### Frontend
<p>
  <img src="https://skillicons.dev/icons?i=react,ts,vite,tailwind" />
</p>

- React 19
- TypeScript
- Vite
- Tailwind CSS v4
- React Router
- Lucide React

### Backend
<p>
  <img src="https://skillicons.dev/icons?i=nodejs,express" />
</p>

- Node.js
- Express.js
- TypeScript
- REST API
- Express Validator
- Helmet & CORS

### Database & ORM
<p>
  <img src="https://skillicons.dev/icons?i=sqlite" />
</p>

- SQLite
- better-sqlite3
- Drizzle ORM
- Drizzle Kit

### Testing & Development
<p>
  <img src="https://skillicons.dev/icons?i=git,github,vscode" />
</p>

- Vitest
- React Testing Library
- Supertest
- ESLint / oxlint
- Git & GitHub

---

## 🏗️ System Architecture

```text
                  ┌─────────────────────────┐
                  │      React Frontend     │
                  │                         │
                  │  Pages · Components     │
                  │  Cart · Checkout        │
                  └────────────┬────────────┘
                               │
                         HTTP / REST API
                               │
                  ┌────────────▼────────────┐
                  │     Express Backend    │
                  │                         │
                  │  Routes                 │
                  │  Controllers            │
                  │  Services               │
                  │  Validation & Security  │
                  └────────────┬────────────┘
                               │
                         Drizzle ORM
                               │
                  ┌────────────▼────────────┐
                  │       SQLite DB         │
                  │                         │
                  │  Products               │
                  │  Orders                 │
                  │  Order Items            │
                  └─────────────────────────┘
```

---

## 🗂️ Project Structure

```text
student-ecommerce/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── tests/
│   │   ├── types/
│   │   └── utils/
│   └── package.json
│
├── server/
│   ├── drizzle/
│   ├── data/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── db/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── tests/
│   │   ├── app.ts
│   │   └── server.ts
│   └── package.json
│
├── docs/
├── .gitignore
└── README.md
```

---

## ⚙️ Getting Started

### Prerequisites

- Node.js v20+
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Gunam2101/Nova-Mart.git
cd Nova-Mart
```

### 2. Install Backend Dependencies

```bash
cd server
npm install
```

### 3. Install Frontend Dependencies

```bash
cd ../client
npm install
```

### 4. Initialize the Database

```bash
cd ../server
npm run db:init
```

This initializes the SQLite database and seeds the product catalog.

### 5. Start the Backend

```bash
cd server
npm run dev
```

Backend: `http://localhost:5000`

### 6. Start the Frontend

Open another terminal:

```bash
cd client
npm run dev
```

Frontend: `http://localhost:5173`

---

## 🧪 Testing

### Backend

```bash
cd server
npm run test
npm run test:coverage
npm run lint
npm run build
```

### Frontend

```bash
cd client
npm run test
npm run test:coverage
npm run lint
npm run build
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | API health check |
| GET | `/api/products` | Retrieve products |
| GET | `/api/products/:id` | Retrieve product details |
| POST | `/api/orders` | Create a new order |
| GET | `/api/orders/:id` | Retrieve order details |

---

## 🔒 Security & Data Integrity

- Server-side product price verification.
- Backend checkout input validation.
- Atomic SQLite transactions.
- Stock availability validation.
- Duplicate order submission protection.
- Helmet security headers.
- CORS configuration.
- Environment-based configuration.
- Centralized error handling.

---

## 🔮 Future Enhancements

- Customer authentication and user profiles.
- Admin dashboard for inventory management.
- Product image upload functionality.
- Product pagination.
- Real payment gateway integration.
- Customer order history.

---

## 📚 Documentation

Detailed technical documentation is available in the `docs/` directory:

- [Architecture Documentation](docs/architecture.md)
- [Database Schema](docs/database-schema.md)
- [API Documentation](docs/api-documentation.md)
- [Project Setup Guide](docs/project-setup.md)
- [Testing Report](docs/testing-report.md)
- [Bug Fixing Report](docs/bug-fixing-report.md)
- [AI Usage Log](docs/ai-usage-log.md)
- [Demo & Technical Viva Guide](docs/demo-and-viva-guide.md)

---

## 👨‍💻 Developer

<p align="center">
  <b>Guna M</b>
  <br />
  B.Tech — Artificial Intelligence & Data Science
  <br />
  Bannari Amman Institute of Technology
</p>

<p align="center">
  <a href="https://github.com/Gunam2101">
    <img src="https://img.shields.io/badge/GitHub-Gunam2101-181717?style=for-the-badge&logo=github" />
  </a>
</p>

---

<p align="center">
  <b>⭐ If you find this project interesting, consider giving it a star!</b>
  <br />
  Built with ❤️ using React, TypeScript, Node.js, and SQLite.
</p>
