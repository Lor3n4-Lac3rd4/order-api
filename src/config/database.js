const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '..', '..', 'database.sqlite');
const db = new sqlite3.Database(dbPath);

// Criar tabelas se não existirem
const initializeDatabase = () => {
  return new Promise((resolve, reject) => {
    // Tabela de pedidos
    db.run(`
      CREATE TABLE IF NOT EXISTS orders (
        orderId TEXT PRIMARY KEY,
        value REAL NOT NULL,
        creationDate TEXT NOT NULL
      )
    `, (err) => {
      if (err) reject(err);
    });

    // Tabela de itens
    db.run(`
      CREATE TABLE IF NOT EXISTS items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        orderId TEXT NOT NULL,
        productId INTEGER NOT NULL,
        quantity INTEGER NOT NULL,
        price REAL NOT NULL,
        FOREIGN KEY (orderId) REFERENCES orders(orderId) ON DELETE CASCADE
      )
    `, (err) => {
      if (err) reject(err);
      console.log('Banco de dados SQLite inicializado com sucesso');
      resolve();
    });
  });
};

// Habilitar chaves estrangeiras
db.get("PRAGMA foreign_keys = ON");

module.exports = { db, initializeDatabase };