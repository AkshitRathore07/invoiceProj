# Invoice Details Module

A full-stack Invoice Details application built with **React** (Vite) + **Express** + **MongoDB** (Mongoose). Features JWT authentication, multi-currency support, overdue logic, and a clean UI inspired by [Monefy Invoice Details](https://dribbble.com/shots/24792795-Monefy-Invoice-Details).

---

## Features

- **JWT Authentication** — Register / Login with secure token-based auth
- **Invoice CRUD** — Create, view, archive/restore invoices
- **Line Items** — Auto-calculated line totals (`quantity × unitPrice`)
- **Payments** — Add payments with overpayment prevention
- **Multi-Currency** — USD, EUR, GBP, INR, JPY, CAD, AUD
- **Overdue Logic** — Invoices past due date auto-flagged as OVERDUE
- **Archive/Restore** — Soft-delete invoices
- **Business Rules**:
  - `lineTotal = quantity × unitPrice`
  - `total = sum of all lineTotals`
  - `balanceDue = total − amountPaid`
  - Overpayment blocked
  - Fully paid → status = `PAID`

---

## Tech Stack

| Layer    | Technology                     |
|----------|--------------------------------|
| Frontend | React 18, Vite, React Router 7 |
| Backend  | Express.js, Node.js            |
| Database | MongoDB, Mongoose              |
| Auth     | JWT (jsonwebtoken), bcryptjs   |
| UI       | Custom CSS, Lucide React icons |

---

## Project Structure

```
invoice-app/
├── client/               # React frontend (Vite)
│   └── src/
│       ├── components/   # Sidebar, PaymentModal, ProtectedRoute
│       ├── context/      # AuthContext (JWT)
│       ├── pages/        # Login, Register, Dashboard, InvoiceDetail, NewInvoice
│       └── utils/        # API client, helpers (currency, dates)
├── server/               # Express backend
│   └── src/
│       ├── config/       # MongoDB connection
│       ├── middleware/    # JWT auth middleware
│       ├── models/       # Mongoose models (User, Invoice)
│       ├── routes/       # Auth & Invoice API routes
│       └── seed.js       # Database seeder
└── README.md
```

---

## Prerequisites

- **Node.js** ≥ 18
- **MongoDB** running locally on `mongodb://localhost:27017` (or update `.env`)

---

## Setup Instructions

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd invoice-app
```

### 2. Setup & Run Backend

```bash
cd server
npm install

# Configure environment (edit .env if needed)
# Default: MONGO_URI=mongodb://localhost:27017/invoice-app

# Seed the database with demo data
npm run seed

# Start the server (with hot-reload)
npm run dev
```

The server runs at **http://localhost:5000**.

### 3. Setup & Run Frontend

```bash
cd client
npm install
npm run dev
```

The frontend runs at **http://localhost:5173**.

---

## Demo Credentials

After seeding, use these credentials to log in:

| Email              | Password      |
|--------------------|---------------|
| demo@invoice.com   | password123   |

---

## API Endpoints

### Auth
| Method | Endpoint           | Description      |
|--------|--------------------|------------------|
| POST   | /api/auth/register | Register user    |
| POST   | /api/auth/login    | Login user       |

### Invoices (requires JWT)
| Method | Endpoint                      | Description        |
|--------|-------------------------------|--------------------|
| GET    | /api/invoices                 | List invoices      |
| GET    | /api/invoices/:id             | Get invoice detail |
| POST   | /api/invoices                 | Create invoice     |
| POST   | /api/invoices/:id/payments    | Add payment        |
| POST   | /api/invoices/:id/archive     | Archive invoice    |
| POST   | /api/invoices/:id/restore     | Restore invoice    |

---

## Database Models

### Invoice
| Field         | Type     | Default |
|---------------|----------|---------|
| invoiceNumber | String   | —       |
| customerName  | String   | —       |
| customerEmail | String   | ""      |
| currency      | String   | USD     |
| issueDate     | Date     | now     |
| dueDate       | Date     | —       |
| status        | String   | DRAFT   |
| total         | Number   | 0       |
| amountPaid    | Number   | 0       |
| balanceDue    | Number   | 0       |
| isArchived    | Boolean  | false   |
| lineItems     | Array    | []      |
| payments      | Array    | []      |

### InvoiceLine (embedded)
| Field       | Type   |
|-------------|--------|
| description | String |
| quantity    | Number |
| unitPrice   | Number |
| lineTotal   | Number |

### Payment (embedded)
| Field       | Type   |
|-------------|--------|
| amount      | Number |
| paymentDate | Date   |

---

## Screenshots

The UI is inspired by the Monefy Invoice Details design with:
- Left sidebar navigation
- Dashboard with stats cards and invoice table
- Invoice detail page with two-column layout (details + preview)
- Modal for adding payments
- Status badges (DRAFT / PAID / OVERDUE)
- Multi-currency display with flags
