# 📚 Digital Online Bookstore — Run Instructions

## Prerequisites
- Java 17+
- Maven 3.8+
- Node.js 18+
- MySQL 8.0+

---

## Step 1 — Database Setup

```bash
# Log into MySQL
mysql -u root -p

# Run the schema and seed file
source /path/to/bookstore/schema.sql
# OR
mysql -u root -p < schema.sql
```

---

## Step 2 — Configure Backend

Edit `backend/src/main/resources/application.properties`:

```properties
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD
```

Generate a new JWT secret (optional but recommended):
```bash
openssl rand -base64 32
# Paste output into app.jwt.secret
```

---

## Step 3 — Run Backend

```bash
cd bookstore/backend
mvn clean install -DskipTests
mvn spring-boot:run
```

Backend starts at: http://localhost:8080
Swagger UI at: http://localhost:8080/swagger-ui/index.html

---

## Step 4 — Run Frontend

```bash
cd bookstore/frontend
npm install
npm run dev
```

Frontend starts at: http://localhost:5173

---

## Step 5 — Test Immediately With Seed Users

All seed users share the password: `Admin@123`

| Email | Password | Role |
|-------|----------|------|
| admin@bookstore.com | Admin@123 | ADMIN |
| seller@bookstore.com | Admin@123 | SELLER |
| customer@bookstore.com | Admin@123 | CUSTOMER |

---

## Demo Flow

### Customer Flow
1. Go to http://localhost:5173
2. Browse books on home page (no login required)
3. Click any book to see detail and reviews
4. Login as customer@bookstore.com
5. Click "Add to Cart" on a book detail page
6. Go to Cart → Place Order
7. See order in Order History
8. Add a book to Bookshelf → set status to "Currently Reading" → drag progress slider

### Seller Flow
1. Login as seller@bookstore.com
2. See "My Books" with 6 seeded books
3. Click "+ Add New Book" → fill form → save
4. Edit an existing book
5. View "My Orders" to see any orders containing your books

### Admin Flow
1. Login as admin@bookstore.com
2. See all Users — activate/deactivate any
3. See all Books — deactivate any
4. See all Orders — update order status via dropdown

---

## Verify Security
- Open DevTools → Application → Cookies
- The `jwt_token` cookie should be HttpOnly = true (invisible to JavaScript)
- Try calling http://localhost:8080/api/admin/users directly in browser → should get 401
- Try calling http://localhost:8080/api/cart from Postman without cookie → should get 401
