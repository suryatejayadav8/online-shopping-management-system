-- Dedicated least-privilege MySQL 8.4 application user initialization
-- Executed automatically when MySQL container initializes a fresh volume
CREATE USER IF NOT EXISTS '${DB_USERNAME}'@'%' IDENTIFIED BY '${DB_PASSWORD}';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES ON `${DB_NAME}`.* TO '${DB_USERNAME}'@'%';
FLUSH PRIVILEGES;
