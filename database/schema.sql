CREATE DATABASE IF NOT EXISTS shop_products
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE shop_products;

CREATE TABLE IF NOT EXISTS products (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  description TEXT NULL,
  price DECIMAL(10,2) NOT NULL,
  stock INT UNSIGNED NOT NULL DEFAULT 0,
  category VARCHAR(100) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_products_price CHECK (price >= 0)
);

INSERT INTO products (name, description, price, stock, category) VALUES
('Laptop', '14-inch laptop', 25900.00, 10, 'Electronics'),
('Wireless Mouse', 'Bluetooth mouse', 590.00, 50, 'Accessories'),
('Keyboard', 'Mechanical keyboard', 1990.00, 25, 'Accessories');
