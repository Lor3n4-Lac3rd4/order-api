const OrderModel = require('../models/orderModel');

class OrderController {
  // Transformar dados de entrada para formato do banco
  static transformOrderData(inputData) {
    return {
      orderId: inputData.numeroPedido,
      value: inputData.valorTotal,
      creationDate: new Date(inputData.dataCriacao).toISOString().replace(/\.\d+Z$/, 'Z'),
      items: inputData.items.map(item => ({
        productId: parseInt(item.idItem),
        quantity: item.quantidadeItem,
        price: item.valorItem
      }))
    };
  }

  // Função para formatar datas no padrão ISO sem microssegundos
  static formatISOString(dateString) {
    if (!dateString) return dateString;
    
    const date = new Date(dateString);
    return date.toISOString().replace(/\.\d+Z$/, 'Z');
  }

  // Criar novo pedido
  static async createOrder(req, res) {
    try {
      const transformedData = OrderController.transformOrderData(req.body);
      
      // Validar dados obrigatórios
      if (!transformedData.orderId || !transformedData.value || !transformedData.creationDate) {
        return res.status(400).json({
          "error": "Dados obrigatórios faltando: numeroPedido, valorTotal, dataCriacao"
        });
      }

      const result = await OrderModel.create(transformedData);
      
      res.status(201).json({
        "message": "Pedido criado com sucesso",
        "orderId": result.orderId
      });
    } catch (error) {
      if (error.code === 'SQLITE_CONSTRAINT' || error.code === '23505') {
        return res.status(409).json({
          "error": "Pedido já existe com este ID"
        });
      }
      
      console.error('Erro ao criar pedido:', error);
      res.status(500).json({
        "error": "Erro interno do servidor ao criar pedido"
      });
    }
  }

  // Obter pedido por ID
  static async getOrder(req, res) {
    try {
      const { orderId } = req.params;
      
      const order = await OrderModel.getById(orderId);
      
      if (!order) {
        return res.status(404).json({
          "error": "Pedido não encontrado"
        });
      }

      // Formatar datas para o padrão correto usando a nova função
      if (order.creationDate) {
        order.creationDate = OrderController.formatISOString(order.creationDate);
      }

      res.json(order);
    } catch (error) {
      console.error('Erro ao buscar pedido:', error);
      res.status(500).json({
        "error": "Erro interno do servidor ao buscar pedido"
      });
    }
  }

  // Listar todos os pedidos
 // Listar todos os pedidos
// Listar todos os pedidos
static async listOrders(req, res) {
  try {
    console.log('=== DEBUG listOrders chamado ===');
    console.log('URL:', req.url);
    console.log('Método:', req.method);
    
    const orders = await OrderModel.getAll();
    console.log('Número de pedidos encontrados:', orders ? orders.length : 0);
    
    // Se não há pedidos, retornar array vazio - NÃO erro
    if (!orders || orders.length === 0) {
      console.log('Nenhum pedido encontrado, retornando array vazio');
      return res.json({
        "total": 0,
        "orders": []
      });
    }

    console.log('Pedidos encontrados:', orders);

    // Formatar datas para o padrão correto
    const formattedOrders = orders.map(order => ({
      orderId: order.orderId,
      value: order.value,
      creationDate: OrderController.formatISOString(order.creationDate),
      items: order.items || []
    }));

    console.log('Retornando pedidos formatados');
    res.json({
      "total": formattedOrders.length,
      "orders": formattedOrders
    });
  } catch (error) {
    console.error('=== ERRO em listOrders ===', error);
    res.status(500).json({
      "error": "Erro interno do servidor ao listar pedidos"
    });
  }
}
  // Atualizar pedido
  static async updateOrder(req, res) {
    try {
      const { orderId } = req.params;
      const transformedData = OrderController.transformOrderData(req.body);
      
      // Validar dados obrigatórios
      if (!transformedData.orderId || !transformedData.value || !transformedData.creationDate) {
        return res.status(400).json({
          "error": "Dados obrigatórios faltando: numeroPedido, valorTotal, dataCriacao"
        });
      }

      await OrderModel.update(orderId, transformedData);
      
      res.json({
        "message": "Pedido atualizado com sucesso",
        "orderId": orderId
      });
    } catch (error) {
      if (error.message === 'Pedido não encontrado') {
        return res.status(404).json({
          "error": "Pedido não encontrado"
        });
      }
      
      console.error('Erro ao atualizar pedido:', error);
      res.status(500).json({
        "error": "Erro interno do servidor ao atualizar pedido"
      });
    }
  }

  // Deletar pedido
  static async deleteOrder(req, res) {
    try {
      const { orderId } = req.params;
      
      const deleted = await OrderModel.delete(orderId);
      
      if (!deleted) {
        return res.status(404).json({
          "error": "Pedido não encontrado"
        });
      }

      res.json({
        "message": "Pedido deletado com sucesso",
        "orderId": orderId
      });
    } catch (error) {
      console.error('Erro ao deletar pedido:', error);
      res.status(500).json({
        "error": "Erro interno do servidor ao deletar pedido"
      });
    }
  }
}

module.exports = OrderController;