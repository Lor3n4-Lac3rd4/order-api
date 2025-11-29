const express = require('express');
const OrderController = require('../controllers/orderController');

const router = express.Router();

// **ORDEM CORRETA É CRÍTICA: rotas fixas primeiro, depois rotas com parâmetros**

// 1. Rota FIXA para listar todos os pedidos - DEVE VIR PRIMEIRO
router.get('/order/list', OrderController.listOrders);

// 2. Rota para criar pedido
router.post('/order', OrderController.createOrder);

// 3. Rotas com parâmetros - DEVEM VIR DEPOIS das rotas fixas
router.get('/order/:orderId', OrderController.getOrder);
router.put('/order/:orderId', OrderController.updateOrder);
router.delete('/order/:orderId', OrderController.deleteOrder);

module.exports = router;