-- ============================================================
-- RecurringFlex Systems - Database bootstrap
-- Run this ONCE in MySQL Workbench or in the mysql CLI:
--     mysql -u root -p < sql/01_create_databases.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS recurringflex_user_db
    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE DATABASE IF NOT EXISTS recurringflex_subscription_db
    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE DATABASE IF NOT EXISTS recurringflex_payment_db
    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

SHOW DATABASES LIKE 'recurringflex%';

-- The tables themselves are created automatically by Hibernate
-- (spring.jpa.hibernate.ddl-auto=update) the first time each service starts.
-- The reference DDL below is what Hibernate will generate — you do NOT need to run it.

/*
-- recurringflex_user_db
CREATE TABLE users (
    id       BIGINT AUTO_INCREMENT PRIMARY KEY,
    name     VARCHAR(100) NOT NULL,
    email    VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL
);

-- recurringflex_subscription_db
CREATE TABLE subscription_plans (
    id               BIGINT AUTO_INCREMENT PRIMARY KEY,
    name             VARCHAR(100) NOT NULL UNIQUE,
    price            DECIMAL(12,2) NOT NULL,
    duration_in_days INT NOT NULL
);

CREATE TABLE subscriptions (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT NOT NULL,
    plan_id         BIGINT NOT NULL,
    start_date      DATETIME(6) NOT NULL,
    expiry_date     DATETIME(6) NOT NULL,
    status          VARCHAR(20) NOT NULL,
    last_payment_id BIGINT
);

-- recurringflex_payment_db
CREATE TABLE payments (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    subscription_id BIGINT NOT NULL,
    amount          DECIMAL(12,2) NOT NULL,
    status          VARCHAR(20) NOT NULL,
    payment_date    DATETIME(6) NOT NULL
);
*/
