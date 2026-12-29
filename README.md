# TheGroceryApi — Grocery Store Management System

A full-stack grocery shopping application built with Java, Spring Boot, MySQL and vanilla JavaScript. Customers can browse products, manage a shopping cart, confirm purchases and manage their accounts. Administrators can maintain the product catalog and categories.

This README describes the cumulative GroceryApi / GroceryApi2 development work.

## Features

### Customer experience
- Desktop storefront with product search, category filters and product details.
- Shopping cart with quantity updates, individual item removal and cart clearing.
- Checkout review, confirmation, receipt and personal order history.
- Automatic inventory deduction after successful checkout.
- Registration from the login card, JWT login and sign-out.
- Profile card, editable contact and delivery information, and password changes.

### Administration
- Create, update and delete products.
- Create and edit categories through the admin interface.
- Role-based authorization for catalog management.

## Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | HTML5, CSS3, JavaScript, Mustache templates |
| Backend | Java, Spring Boot, Spring MVC |
| Persistence | Spring Data JPA, Hibernate, MySQL |
| Security | Spring Security, JWT, BCrypt |
| Development | Maven (existing host project), IntelliJ IDEA, MySQL Workbench |
| Testing | Node.js, Python, SQLite-based SQL checks |

## Architecture

```mermaid
flowchart TD
    A[Browser storefront] -->|HTTP and JSON| B[Spring Security / JWT]
    B --> C[REST controllers]
    C --> D[Service layer]
    D --> E[Repositories]
    E --> F[(MySQL)]
```

Controllers handle HTTP requests, services implement business rules, repositories manage persistence, and models represent application data. Security checks protect customer and administrator operations.

## Project structure

```text
TheGroceryApi/
├── thegroceryapi/
│   ├── ECommerceApplication.java
│   ├── controllers/
│   ├── models/
│   │   └── authentication/
│   ├── repository/
│   ├── security/
│   │   └── jwt/
│   └── service/
├── frontend/
│   ├── index.html
│   ├── css/
│   ├── images/
│   ├── js/
│   ├── templates/
│   └── check*.js
├── database/
│   ├── orders.sql
│   ├── verify_orders.sql
│   └── check_stock.py
├── CHANGELOG.md
└── README.md
```

## Installation and setup

### Prerequisites

- Existing Spring Boot Maven project with a compatible JDK (Java 17 or newer for Spring Boot 3).
- MySQL server and the original `grocerystore` database schema.
- Existing Spring Boot dependencies and datasource/JWT configuration.
- Python 3 for serving the frontend; Node.js 18+ for frontend checks.

**Important:** The supplied ZIP is a source-package update, not a standalone Maven project. It does not include `pom.xml`, application configuration or the original complete database creation script. Retain those files from your original project.

### 1. Database

Start MySQL. If setting up a fresh database, first import your original `create_database_grocerystore.sql`. For an existing database, run only `database/orders.sql` to create missing order tables and widen the order address column. Do not rerun the original schema on an existing database: it drops the database.

### 2. Backend

Copy the contents of `thegroceryapi/` into `src/main/java/com/iamsrahimi/thegroceryapi/` in the existing project. Keep the existing build file and configuration. Configure the datasource for your local MySQL database and keep credentials and JWT secrets out of version control.

Run `ECommerceApplication.java` in IntelliJ, or from the existing Maven project root run:

```bash
mvn spring-boot:run
```

The frontend assumes the backend is running at `http://localhost:8080`.

### 3. Frontend

```bash
cd frontend
python3 -m http.server 5500
```

Open http://localhost:5500 in your browser. Serve the frontend over HTTP rather than opening the HTML file directly. Sign in with an existing account or register a new customer.

## Database and checkout workflow

The application uses users, profiles, products, categories, shopping_cart, orders and order_line_items. Each order belongs to a customer and contains one or more order lines referencing products.

1. The customer adds products to the cart and reviews checkout quantities and total.
2. The backend identifies the customer from authentication and recalculates prices using database records.
3. The backend validates available stock, saves the order and its lines, deducts inventory and clears the cart within a transaction.
4. The frontend displays the receipt and links to order history.

Failed transactions should roll back order and inventory changes. Cart additions do not reserve stock.

## Security

- Public registration creates `ROLE_USER` accounts and a profile; administrator privileges are not assigned by the registration request.
- Registration and password changes require at least eight characters and at most 72 UTF-8 bytes.
- Passwords are hashed using BCrypt; password hashes are excluded from user JSON.
- Protected requests use JWT bearer authentication.
- Administrative mutations require `ROLE_ADMIN`; customers can retrieve only their own orders.
- Password changes verify the current password and sign out the current browser. Previously issued JWTs remain valid until expiration.

## Development history and fixes

| Area | Improvement |
| --- | --- |
| Frontend | Modern desktop storefront and clickable product details |
| Cart | Individual product removal and quantity management |
| Checkout | Review, confirmation, persistent orders and receipts |
| Inventory | Fixed unchanged stock after purchases; added transactional deduction and availability checks |
| Database | Order tables and wider delivery address column |
| Administration | Product management and category creation/editing |
| Accounts | Profile submenu, profile editing and password changes |
| Validation | Increased minimum password length from six to eight characters |
| Registration | Added registration from the login card and duplicate username feedback |

See [CHANGELOG.md](CHANGELOG.md) for the detailed release history.

## Testing

Run the included simulated frontend checks:

```bash
cd frontend
node check.js
node check-orders.js
node check-admin.js
node check-details.js
node check-categories.js
node check-profile.js
cd ..
python3 database/check_stock.py
```

For live integration verification, register a test account, log in, update its profile, add and remove cart items, purchase multiple units, confirm stock decreases, and verify the saved order in MySQL using `database/verify_orders.sql`. Test insufficient inventory and confirm a normal customer cannot use administrator endpoints or read another customer's orders. Test duplicate usernames and invalid passwords as well.

## Known limitations and future improvements

- Live Spring Boot compilation, MySQL integration, authorization and browser rendering still require verification in the original host project. Simulated tests are not a substitute for integration tests.
- Checkout records purchases but does not process payments or send confirmation emails.
- Historical receipts use current product names and saved purchase prices.
- Stock deductions are not retroactive for older orders.
- Future enhancements could include automated integration tests, payment processing and deployment configuration.

## Author

Sayed Rahim Rahimi — Software Development Project
