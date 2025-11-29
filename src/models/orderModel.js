const { db } = require('../config/database');

class OrderModel {
  // Criar um novo pedido
  static create(orderData) {
    return new Promise((resolve, reject) => {
      db.serialize(() => {
        db.run('BEGIN TRANSACTION');

        // Inserir pedido
        const orderQuery = `
          INSERT INTO orders (orderId, value, creationDate)
          VALUES (?, ?, ?)
        `;
        db.run(orderQuery, [
          orderData.orderId,
          orderData.value,
          orderData.creationDate
        ], function(err) {
          if (err) {
            db.run('ROLLBACK');
            reject(err);
            return;
          }

          // Inserir itens
          if (orderData.items && orderData.items.length > 0) {
            let itemsProcessed = 0;
            
            orderData.items.forEach(item => {
              const itemQuery = `
                INSERT INTO items (orderId, productId, quantity, price)
                VALUES (?, ?, ?, ?)
              `;
              db.run(itemQuery, [
                orderData.orderId,
                item.productId,
                item.quantity,
                item.price
              ], function(err) {
                if (err) {
                  db.run('ROLLBACK');
                  reject(err);
                  return;
                }
                
                itemsProcessed++;
                if (itemsProcessed === orderData.items.length) {
                  db.run('COMMIT', (err) => {
                    if (err) reject(err);
                    else resolve({ success: true, orderId: orderData.orderId });
                  });
                }
              });
            });
          } else {
            db.run('COMMIT', (err) => {
              if (err) reject(err);
              else resolve({ success: true, orderId: orderData.orderId });
            });
          }
        });
      });
    });
  }

  // Buscar pedido por ID
  static getById(orderId) {
    return new Promise((resolve, reject) => {
      // Buscar dados do pedido
      db.get('SELECT * FROM orders WHERE orderId = ?', [orderId], (err, order) => {
        if (err) {
          reject(err);
          return;
        }

        if (!order) {
          resolve(null);
          return;
        }

        // Buscar itens do pedido
        db.all('SELECT * FROM items WHERE orderId = ?', [orderId], (err, items) => {
          if (err) {
            reject(err);
            return;
          }

          order.items = items.map(item => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.price
          }));

          resolve(order);
        });
      });
    });
  }

  // Listar todos os pedidos
 // Listar todos os pedidos
// Listar todos os pedidos - VERSÃO SIMPLIFICADA
static getAll() {
  return new Promise((resolve, reject) => {
    // Buscar todos os pedidos
    db.all('SELECT * FROM orders ORDER BY creationDate DESC', [], (err, orders) => {
      if (err) {
        console.error('Erro ao buscar pedidos:', err);
        reject(err);
        return;
      }

      console.log('Pedidos brutos do banco:', orders);

      // Se não há pedidos, retornar array vazio
      if (!orders || orders.length === 0) {
        resolve([]);
        return;
      }

      // Buscar itens para cada pedido
      const ordersWithItems = [];
      let processed = 0;

      orders.forEach(order => {
        db.all(
          'SELECT productId, quantity, price FROM items WHERE orderId = ?', 
          [order.orderId], 
          (err, items) => {
            if (err) {
              console.error('Erro ao buscar itens:', err);
              reject(err);
              return;
            }

            ordersWithItems.push({
              orderId: order.orderId,
              value: order.value,
              creationDate: order.creationDate,
              items: items || []
            });

            processed++;
            
            // Quando todos os pedidos forem processados
            if (processed === orders.length) {
              console.log('Pedidos com itens:', ordersWithItems);
              resolve(ordersWithItems);
            }
          }
        );
      });
    });
  });
}
  // Atualizar pedido
  static update(orderId, orderData) {
    return new Promise((resolve, reject) => {
      db.serialize(() => {
        db.run('BEGIN TRANSACTION');

        // Verificar se pedido existe
        db.get('SELECT * FROM orders WHERE orderId = ?', [orderId], (err, order) => {
          if (err) {
            db.run('ROLLBACK');
            reject(err);
            return;
          }

          if (!order) {
            db.run('ROLLBACK');
            reject(new Error('Pedido não encontrado'));
            return;
          }

          // Atualizar pedido
          const updateOrderQuery = `
            UPDATE orders 
            SET value = ?, creationDate = ? 
            WHERE orderId = ?
          `;
          db.run(updateOrderQuery, [
            orderData.value,
            orderData.creationDate,
            orderId
          ], function(err) {
            if (err) {
              db.run('ROLLBACK');
              reject(err);
              return;
            }

            // Remover itens antigos
            db.run('DELETE FROM items WHERE orderId = ?', [orderId], function(err) {
              if (err) {
                db.run('ROLLBACK');
                reject(err);
                return;
              }

              // Inserir novos itens
              if (orderData.items && orderData.items.length > 0) {
                let itemsProcessed = 0;
                
                orderData.items.forEach(item => {
                  const itemQuery = `
                    INSERT INTO items (orderId, productId, quantity, price)
                    VALUES (?, ?, ?, ?)
                  `;
                  db.run(itemQuery, [
                    orderId,
                    item.productId,
                    item.quantity,
                    item.price
                  ], function(err) {
                    if (err) {
                      db.run('ROLLBACK');
                      reject(err);
                      return;
                    }
                    
                    itemsProcessed++;
                    if (itemsProcessed === orderData.items.length) {
                      db.run('COMMIT', (err) => {
                        if (err) reject(err);
                        else resolve({ success: true, orderId });
                      });
                    }
                  });
                });
              } else {
                db.run('COMMIT', (err) => {
                  if (err) reject(err);
                  else resolve({ success: true, orderId });
                });
              }
            });
          });
        });
      });
    });
  }

  // Deletar pedido
  static delete(orderId) {
    return new Promise((resolve, reject) => {
      db.run('DELETE FROM orders WHERE orderId = ?', [orderId], function(err) {
        if (err) {
          reject(err);
          return;
        }
        
        resolve(this.changes > 0);
      });
    });
  }
}

module.exports = OrderModel;