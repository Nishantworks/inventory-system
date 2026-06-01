# StockFlow — Inventory & Order Management System

A production-ready full-stack application for managing products, customers, orders, and inventory.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend API | Python 3.11 + Flask |
| Database | PostgreSQL 16 |
| Frontend | React 18 + React Query |
| Containerization | Docker + Docker Compose |
| Frontend Server | Nginx |

---

## Features

- **Products** — CRUD with unique SKU enforcement, stock tracking, low-stock alerts
- **Customers** — CRUD with unique email enforcement
- **Orders** — Create orders with multiple items; automatic stock deduction; insufficient-stock guard
- **Dashboard** — Real-time stats: revenue, order breakdown, low-stock alerts, recent orders
- **Business Rules**
  - Unique product SKUs
  - Unique customer emails
  - Orders rejected when stock is insufficient
  - Stock auto-decrements on order creation
  - Stock restored on order deletion

---

## Quick Start (Docker)

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd inventory-system

# 2. Copy and configure environment variables
cp .env.example .env
# Edit .env and set a strong POSTGRES_PASSWORD

# 3. Start all services
docker compose up --build

# 4. Open the app
open http://localhost:3000
# API docs: http://localhost:8000/docs
```

---

## Local Development (without Docker)

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Set environment variable
export DATABASE_URL=postgresql://postgres:postgres@localhost:5432/inventory_db

# Run
flask run --port 8000
```

### Frontend

```bash
cd frontend
npm install
REACT_APP_API_URL=http://localhost:8000/api npm start
```

---

## API Endpoints

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | List all products |
| POST | `/api/products` | Create product |
| GET | `/api/products/{id}` | Get product |
| PUT | `/api/products/{id}` | Update product |
| DELETE | `/api/products/{id}` | Delete product |

### Customers
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/customers` | List all customers |
| POST | `/api/customers` | Create customer |
| GET | `/api/customers/{id}` | Get customer |
| PUT | `/api/customers/{id}` | Update customer |
| DELETE | `/api/customers/{id}` | Delete customer |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/orders` | List all orders |
| POST | `/api/orders` | Create order (validates stock) |
| GET | `/api/orders/{id}` | Get order with items |
| PUT | `/api/orders/{id}/status` | Update order status |
| DELETE | `/api/orders/{id}` | Delete order (restores stock) |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/stats` | Aggregate statistics |

Full interactive docs available at `http://localhost:8000/docs` (Swagger UI).

---

## Deployment

### Render (Recommended — Free Tier)

**Backend:**
1. Push code to GitHub
2. New Web Service → connect repo → select `backend/` as root
3. Build command: `pip install -r requirements.txt`
4. Start command: `flask run --host 0.0.0.0 --port $PORT`
5. Add environment variable: `DATABASE_URL` (from Render PostgreSQL)

**Database:**
1. New PostgreSQL instance on Render (free tier)
2. Copy the internal connection string to backend's `DATABASE_URL`

**Frontend:**
1. New Static Site → connect repo → select `frontend/` as root
2. Build command: `npm install && npm run build`
3. Publish directory: `build`
4. Add env var: `REACT_APP_API_URL=https://<your-backend>.onrender.com/api`

### Railway

```bash
railway login
railway init
railway add postgresql
railway up
```

### Docker Hub

```bash
# Build and push images
docker build -t yourdockerhub/stockflow-backend ./backend
docker build -t yourdockerhub/stockflow-frontend ./frontend
docker push yourdockerhub/stockflow-backend
docker push yourdockerhub/stockflow-frontend
```

---

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `POSTGRES_USER` | PostgreSQL user | `postgres` |
| `POSTGRES_PASSWORD` | PostgreSQL password | **Set this!** |
| `POSTGRES_DB` | Database name | `inventory_db` |
| `DATABASE_URL` | Full DB connection string | auto-built |
| `REACT_APP_API_URL` | Backend API base URL | `/api` |

---

## Project Structure

```
inventory-system/
├── backend/
│   ├── main.py          # FastAPI app + routes
│   ├── models.py        # SQLAlchemy ORM models
│   ├── schemas.py       # Pydantic request/response schemas
│   ├── crud.py          # Database operations
│   ├── database.py      # DB connection + session
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/client.js     # Axios API client
│   │   ├── pages/
│   │   │   ├── Dashboard.js
│   │   │   ├── Products.js
│   │   │   ├── Customers.js
│   │   │   └── Orders.js
│   │   ├── App.js
│   │   └── App.css
│   ├── public/index.html
│   ├── nginx.conf
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml
├── .env.example
└── README.md
```
