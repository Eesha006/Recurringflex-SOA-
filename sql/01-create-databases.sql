-- =====================================================================
-- RecurringFlex Systems - database bootstrap
-- Run once:  mysql -u root -p < sql/01-create-databases.sql
-- =====================================================================

CREATE DATABASE IF NOT EXISTS recurringflex_user_db
    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE DATABASE IF NOT EXISTS recurringflex_subscription_db
    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE DATABASE IF NOT EXISTS recurringflex_payment_db
    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

SHOW DATABASES LIKE 'recurringflex%';

-- ---------------------------------------------------------------------
-- OPTIONAL: dedicated application user instead of root.
-- If you use this, put these credentials in every application.properties.
-- ---------------------------------------------------------------------
-- CREATE USER IF NOT EXISTS 'recurringflex'@'localhost' IDENTIFIED BY 'YOUR_PASSWORD';
-- GRANT ALL PRIVILEGES ON recurringflex_user_db.*         TO 'recurringflex'@'localhost';
-- GRANT ALL PRIVILEGES ON recurringflex_subscription_db.* TO 'recurringflex'@'localhost';
-- GRANT ALL PRIVILEGES ON recurringflex_payment_db.*      TO 'recurringflex'@'localhost';
-- FLUSH PRIVILEGES;

-- ---------------------------------------------------------------------
-- Tables are created automatically by Hibernate (spring.jpa.hibernate.ddl-auto=update).
-- The DDL below is documentation of what you should see after first run,
-- and can also be run manually if you prefer ddl-auto=validate.
-- ---------------------------------------------------------------------

-- USE recurringflex_user_db;
-- CREATE TABLE IF NOT EXISTS users (
--   id         BIGINT AUTO_INCREMENT PRIMARY KEY,
--   name       VARCHAR(100) NOT NULL,
--   email      VARCHAR(150) NOT NULL UNIQUE,
--   password   VARCHAR(255) NOT NULL,
--   created_at DATETIME(6)  NOT NULL
-- );

-- USE recurringflex_subscription_db;
-- CREATE TABLE IF NOT EXISTS subscription_plans (
--   id               BIGINT AUTO_INCREMENT PRIMARY KEY,
--   name             VARCHAR(100)   NOT NULL UNIQUE,
--   price            DECIMAL(12,2)  NOT NULL,
--   duration_in_days INT            NOT NULL
-- );
-- CREATE TABLE IF NOT EXISTS subscriptions (
--   id              BIGINT AUTO_INCREMENT PRIMARY KEY,
--   user_id         BIGINT      NOT NULL,
--   plan_id         BIGINT      NOT NULL,
--   start_date      DATE,
--   expiry_date     DATE,
--   status          VARCHAR(20) NOT NULL,
--   last_payment_id BIGINT
-- );

-- USE recurringflex_payment_db;
-- CREATE TABLE IF NOT EXISTS payments (
--   id              BIGINT AUTO_INCREMENT PRIMARY KEY,
--   subscription_id BIGINT        NOT NULL,
--   amount          DECIMAL(12,2) NOT NULL,
--   status          VARCHAR(20)   NOT NULL,
--   payment_date    DATETIME(6)   NOT NULL,
--   reason          VARCHAR(255)
-- );

-- ---------------------------------------------------------------------
-- Verification queries for your demo / screenshots
-- ---------------------------------------------------------------------
-- SELECT id, name, email, LEFT(password, 20) AS bcrypt_prefix FROM recurringflex_user_db.users;
-- SELECT * FROM recurringflex_subscription_db.subscription_plans;
-- SELECT * FROM recurringflex_subscription_db.subscriptions;
-- SELECT * FROM recurringflex_payment_db.payments;
