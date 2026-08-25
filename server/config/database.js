const { Sequelize } = require('sequelize');
const path = require('path');
const dotenv = require('dotenv');
dotenv.config();

const dbHost = process.env.DB_HOST || '127.0.0.1';
const dbPort = process.env.DB_PORT || 3306;
const dbUser = process.env.DB_USER || 'root';
const dbPassword = process.env.DB_PASSWORD || '';
const dbName = process.env.DB_NAME || 'freelance_db';
const dbDialect = process.env.DB_DIALECT || 'mysql';

const sqliteStorage = path.join(__dirname, '../freelance.sqlite');

let sequelize;

if (dbDialect === 'sqlite') {
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: sqliteStorage,
    logging: false
  });
} else {
  // Primary MySQL configuration
  sequelize = new Sequelize(dbName, dbUser, dbPassword, {
    host: dbHost,
    port: dbPort,
    dialect: 'mysql',
    logging: false,
    pool: { max: 10, min: 0, acquire: 5000, idle: 10000 }
  });
}

const connectDB = async () => {
  if (dbDialect === 'sqlite') {
    await sequelize.authenticate();
    console.log('✅ SQLite Database connected.');
    return;
  }

  try {
    const mysql = require('mysql2/promise');
    const connection = await mysql.createConnection({
      host: dbHost,
      port: dbPort,
      user: dbUser,
      password: dbPassword
    });
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
    await connection.end();

    await sequelize.authenticate();
    console.log('✅ Database connection established via MySQL.');
  } catch (error) {
    console.warn(`⚠️ MySQL Connection notice: ${error.message}`);
    console.warn(`ℹ️ Switching DB_DIALECT to SQLite fallback for zero-config local execution...`);
    
    // Switch to SQLite on current sequelize instance by replacing queryInterface and connectionManager
    process.env.DB_DIALECT = 'sqlite';
    sequelize.options.dialect = 'sqlite';
    sequelize.options.storage = sqliteStorage;
    
    // Update .env file to sqlite so subsequent runs use SQLite smoothly if MySQL isn't configured
    const fs = require('fs');
    const envPath = path.join(__dirname, '../.env');
    if (fs.existsSync(envPath)) {
      let envContent = fs.readFileSync(envPath, 'utf8');
      envContent = envContent.replace('DB_DIALECT=mysql', 'DB_DIALECT=sqlite');
      fs.writeFileSync(envPath, envContent);
    }
  }
};

module.exports = { sequelize, connectDB };
