// Run once with: node setup.js
// Creates the amiq_laundry database and all tables

const mysql = require("mysql2/promise");
require("dotenv").config();

async function setup() {
  // Connect without a specific DB first so we can create it
  const conn = await mysql.createConnection({
    host:     process.env.DB_HOST,
    port:     process.env.DB_PORT,
    user:     process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  });

  console.log("Connected to MySQL...");

  // Create database
  await conn.execute(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\``);
  await conn.execute(`USE \`${process.env.DB_NAME}\``);
  console.log(`Database '${process.env.DB_NAME}' ready.`);

  // Users table — stores signup data, used for login and profile
  await conn.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id          INT AUTO_INCREMENT PRIMARY KEY,
      full_name   VARCHAR(100)        NOT NULL,
      email       VARCHAR(150)        NOT NULL UNIQUE,
      password    VARCHAR(255)        NOT NULL,
      phone       VARCHAR(30)         DEFAULT NULL,
      address     TEXT                DEFAULT NULL,
      role        ENUM('customer','admin') NOT NULL DEFAULT 'customer',
      created_at  TIMESTAMP           DEFAULT CURRENT_TIMESTAMP,
      updated_at  TIMESTAMP           DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  console.log("Table 'users' ready.");

  // Orders table — linked to users
  await conn.execute(`
    CREATE TABLE IF NOT EXISTS orders (
      id            INT AUTO_INCREMENT PRIMARY KEY,
      user_id       INT           NOT NULL,
      service       VARCHAR(100)  NOT NULL,
      items         TEXT          NOT NULL,
      pickup_date   DATE          DEFAULT NULL,
      pickup_time   VARCHAR(50)   DEFAULT NULL,
      address       TEXT          DEFAULT NULL,
      instructions  TEXT          DEFAULT NULL,
      status        ENUM('Pending','Picked Up','Washing','Drying','Ready','Delivered','Cancelled')
                    NOT NULL DEFAULT 'Pending',
      price         DECIMAL(10,2) DEFAULT 0.00,
      created_at    TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
      updated_at    TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);
  console.log("Table 'orders' ready.");

  await conn.end();
  console.log("\nSetup complete! You can now run: npm run dev");
}

setup().catch((err) => {
  console.error("Setup failed:", err.message);
  process.exit(1);
});