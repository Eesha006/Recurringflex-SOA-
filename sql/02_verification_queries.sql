-- Handy queries to show your faculty that data really lands in MySQL.

USE recurringflex_user_db;
SELECT id, name, email, LEFT(password, 20) AS bcrypt_hash_prefix FROM users;

USE recurringflex_subscription_db;
SELECT * FROM subscription_plans;
SELECT id, user_id, plan_id, start_date, expiry_date, status, last_payment_id FROM subscriptions;

USE recurringflex_payment_db;
SELECT * FROM payments ORDER BY id DESC;
