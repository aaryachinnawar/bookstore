-- ═══════════════════════════════════════════════════════════
-- Bookstore Database Schema
-- Run this ONCE before starting the application
-- charset: utf8mb4 to support all Unicode characters
-- ═══════════════════════════════════════════════════════════

CREATE DATABASE IF NOT EXISTS bookstore_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE bookstore_db;

-- ─── Users ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name   VARCHAR(100) NOT NULL,
    email       VARCHAR(255) NOT NULL UNIQUE,
    password    VARCHAR(255) NOT NULL,
    role        ENUM('CUSTOMER', 'SELLER', 'ADMIN') NOT NULL,
    is_active   TINYINT(1) NOT NULL DEFAULT 1,
    created_at  DATETIME NOT NULL,
    updated_at  DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── Books ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS books (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    title           VARCHAR(255) NOT NULL,
    author          VARCHAR(255) NOT NULL,
    description     TEXT,
    price           DECIMAL(10,2) NOT NULL,
    category        VARCHAR(100) NOT NULL,
    cover_image_url VARCHAR(500),
    stock_quantity  INT NOT NULL DEFAULT 0,
    average_rating  DECIMAL(3,2) NOT NULL DEFAULT 0.00,
    seller_id       BIGINT NOT NULL,
    is_active       TINYINT(1) NOT NULL DEFAULT 1,
    created_at      DATETIME NOT NULL,
    updated_at      DATETIME NOT NULL,
    CONSTRAINT fk_books_seller FOREIGN KEY (seller_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── Carts ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS carts (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id     BIGINT NOT NULL UNIQUE,
    created_at  DATETIME NOT NULL,
    CONSTRAINT fk_carts_user FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── Cart Items ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cart_items (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    cart_id       BIGINT NOT NULL,
    book_id       BIGINT NOT NULL,
    quantity      INT NOT NULL,
    price_at_time DECIMAL(10,2) NOT NULL,
    CONSTRAINT fk_cart_items_cart FOREIGN KEY (cart_id) REFERENCES carts(id),
    CONSTRAINT fk_cart_items_book FOREIGN KEY (book_id) REFERENCES books(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── Orders ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS orders (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    customer_id  BIGINT NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    status       ENUM('PENDING','CONFIRMED','SHIPPED','DELIVERED','CANCELLED') NOT NULL DEFAULT 'PENDING',
    created_at   DATETIME NOT NULL,
    updated_at   DATETIME NOT NULL,
    CONSTRAINT fk_orders_customer FOREIGN KEY (customer_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── Order Items ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS order_items (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id      BIGINT NOT NULL,
    book_id       BIGINT NOT NULL,
    quantity      INT NOT NULL,
    price_at_time DECIMAL(10,2) NOT NULL,
    CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id),
    CONSTRAINT fk_order_items_book  FOREIGN KEY (book_id)  REFERENCES books(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── Bookshelves ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS bookshelves (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id     BIGINT NOT NULL UNIQUE,
    created_at  DATETIME NOT NULL,
    CONSTRAINT fk_bookshelves_user FOREIGN KEY (user_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── Bookshelf Items ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS bookshelf_items (
    id               BIGINT AUTO_INCREMENT PRIMARY KEY,
    bookshelf_id     BIGINT NOT NULL,
    book_id          BIGINT NOT NULL,
    status           ENUM('CURRENTLY_READING','COMPLETED','WISHLIST') NOT NULL DEFAULT 'WISHLIST',
    progress_percent INT NOT NULL DEFAULT 0,
    added_at         DATETIME NOT NULL,
    CONSTRAINT fk_shelf_items_shelf FOREIGN KEY (bookshelf_id) REFERENCES bookshelves(id),
    CONSTRAINT fk_shelf_items_book  FOREIGN KEY (book_id)      REFERENCES books(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ─── Reviews ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS reviews (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    book_id     BIGINT NOT NULL,
    customer_id BIGINT NOT NULL,
    rating      INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment     TEXT,
    created_at  DATETIME NOT NULL,
    CONSTRAINT fk_reviews_book     FOREIGN KEY (book_id)     REFERENCES books(id),
    CONSTRAINT fk_reviews_customer FOREIGN KEY (customer_id) REFERENCES users(id),
    UNIQUE KEY uq_review_per_user (book_id, customer_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- ═══════════════════════════════════════════════════════════
-- SEED DATA — run after schema creation
-- Passwords are BCrypt hashes of:
--   admin@bookstore.com    → password: Admin@123
--   seller@bookstore.com   → password: Seller@123
--   customer@bookstore.com → password: Customer@123
-- ═══════════════════════════════════════════════════════════

INSERT INTO users (full_name, email, password, role, is_active, created_at, updated_at) VALUES
('Admin User',    'admin@bookstore.com',    '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBpwKGBfIkB3Iq', 'ADMIN',    1, NOW(), NOW()),
('Book Seller',   'seller@bookstore.com',   '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBpwKGBfIkB3Iq', 'SELLER',   1, NOW(), NOW()),
('Jane Customer', 'customer@bookstore.com', '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBpwKGBfIkB3Iq', 'CUSTOMER', 1, NOW(), NOW());

-- Cart and Bookshelf for customer (id=3)
INSERT INTO carts (user_id, created_at) VALUES (3, NOW());
INSERT INTO bookshelves (user_id, created_at) VALUES (3, NOW());

-- Sample books by seller (id=2)
INSERT INTO books (title, author, description, price, category, cover_image_url, stock_quantity, average_rating, seller_id, is_active, created_at, updated_at) VALUES
('The Great Gatsby',    'F. Scott Fitzgerald', 'A story of wealth, love, and the American Dream in the Roaring Twenties.', 12.99, 'Fiction',     'https://covers.openlibrary.org/b/id/8432209-L.jpg',  50, 4.2, 2, 1, NOW(), NOW()),
('Sapiens',             'Yuval Noah Harari',   'A brief history of humankind from the Stone Age to the present.',          19.99, 'Non-Fiction', 'https://covers.openlibrary.org/b/id/8239161-L.jpg',  30, 4.7, 2, 1, NOW(), NOW()),
('Clean Code',          'Robert C. Martin',    'A handbook of agile software craftsmanship for developers.',               34.99, 'Technology',  'https://covers.openlibrary.org/b/id/8478296-L.jpg',  20, 4.5, 2, 1, NOW(), NOW()),
('The Alchemist',       'Paulo Coelho',         'A philosophical novel about a shepherd following his personal legend.',   11.99, 'Fiction',     'https://covers.openlibrary.org/b/id/8090879-L.jpg',  60, 4.6, 2, 1, NOW(), NOW()),
('A Brief History of Time', 'Stephen Hawking', 'Explores the universe, from the Big Bang to black holes.',                14.99, 'Science',     'https://covers.openlibrary.org/b/id/8739161-L.jpg',  25, 4.4, 2, 1, NOW(), NOW()),
('1984',                'George Orwell',        'A dystopian novel about a totalitarian society and its grip on truth.',   10.99, 'Fiction',     'https://covers.openlibrary.org/b/id/7222246-L.jpg',   4, 4.8, 2, 1, NOW(), NOW());

-- NOTE: The BCrypt hash above is for password "Admin@123"
-- All three seed users share the same password for convenience:
-- admin@bookstore.com / seller@bookstore.com / customer@bookstore.com → Admin@123
-- Change passwords immediately after first login in production.
