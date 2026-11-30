# Product Service — Node.js + Express + MySQL

REST API teaching example with product CRUD, validation, pagination, category filter and name search. Node.js 20+ and MySQL 8+ recommended.

## 1. Database

```bash
mysql -u root -p < database/schema.sql
```

**Note:** The seed INSERT adds three products each time the SQL script runs. Run it once for initial setup.

## 2. Install and configure

```bash
npm install
cp .env.example .env
```

Edit `.env` to match your MySQL credentials. On Windows PowerShell use `Copy-Item .env.example .env` instead of `cp`.

## 3. Start

```bash
npm run dev
```

The service is on `http://localhost:3002`.

## Endpoints

| Method | URL | Description |
|---|---|---|
| GET | `/health` | Service health (HTTP only) |
| GET | `/api/products` | List products |
| GET | `/api/products/1` | Get a product |
| GET | `/api/products?page=1&limit=10` | Paginate |
| GET | `/api/products?category=Accessories&search=Mouse` | Filter/search |
| POST | `/api/products` | Create product |
| PATCH | `/api/products/1` | Update selected fields |
| DELETE | `/api/products/1` | Delete product |

## Sample request bodies

POST `/api/products`:

```json
{"name":"USB-C Hub","description":"6-in-1 adapter","price":1290.00,"stock":15,"category":"Accessories"}
```

PATCH `/api/products/1`:

```json
{"price":23900,"stock":8}
```

## CURL labs

```bash
curl http://localhost:3002/api/products
curl http://localhost:3002/api/products/1
curl -X POST http://localhost:3002/api/products -H "Content-Type: application/json" -d '{"name":"USB-C Hub","description":"6-in-1 adapter","price":1290,"stock":15,"category":"Accessories"}'
curl -X PATCH http://localhost:3002/api/products/1 -H "Content-Type: application/json" -d '{"stock":8}'
curl -X DELETE http://localhost:3002/api/products/1
```

Windows PowerShell users can run equivalent calls with `Invoke-RestMethod` or `curl.exe`.

## Notes

- Database reads/writes use `mysql2/promise` with prepared parameter placeholders to avoid SQL injection.
- This lab intentionally has no authentication. Add authentication and authorization before exposing write endpoints publicly.
- `/health` verifies HTTP process only; startup verifies initial database connectivity.
- For microservices, this service owns the `shop_products` database; other services access its HTTP API rather than querying its tables.
