const { app } = require('@azure/functions');
const DatabaseService = require('../services/database');

const db = new DatabaseService();

// GET /api/orders - Get all orders
app.http('getOrders', {
  methods: ['GET'],
  route: 'orders',
  authLevel: 'anonymous',
  handler: async (request, context) => {
    try {
      const orders = await db.getOrders();
      return {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          success: true,
          data: orders
        })
      };
    } catch (error) {
      context.log.error('Error getting orders:', error);
      return {
        status: 500,
        body: JSON.stringify({
          success: false,
          error: 'Failed to retrieve orders'
        })
      };
    }
  }
});

// GET /api/orders/user/{userId} - Get user orders
app.http('getUserOrders', {
  methods: ['GET'],
  route: 'orders/user/{userId}',
  authLevel: 'anonymous',
  handler: async (request, context) => {
    try {
      const userId = request.params.userId;
      const orders = await db.getUserOrders(userId);
      return {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          success: true,
          data: orders
        })
      };
    } catch (error) {
      context.log.error('Error getting user orders:', error);
      return {
        status: 500,
        body: JSON.stringify({
          success: false,
          error: 'Failed to retrieve user orders'
        })
      };
    }
  }
});

// POST /api/orders - Create new order
app.http('createOrder', {
  methods: ['POST'],
  route: 'orders',
  authLevel: 'anonymous',
  handler: async (request, context) => {
    try {
      const orderData = await request.json();
      
      // Validate required fields
      if (!orderData.userId || !orderData.items || !orderData.totalAmount) {
        return {
          status: 400,
          body: JSON.stringify({
            success: false,
            error: 'Missing required fields: userId, items, totalAmount'
          })
        };
      }

      // Set default status
      orderData.status = orderData.status || 'pending';

      const order = await db.createOrder(orderData);
      
      return {
        status: 201,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          success: true,
          data: order
        })
      };
    } catch (error) {
      context.log.error('Error creating order:', error);
      return {
        status: 500,
        body: JSON.stringify({
          success: false,
          error: 'Failed to create order'
        })
      };
    }
  }
});

// PATCH /api/orders/{id}/status - Update order status
app.http('updateOrderStatus', {
  methods: ['PATCH'],
  route: 'orders/{id}/status',
  authLevel: 'anonymous',
  handler: async (request, context) => {
    try {
      const id = request.params.id;
      const { status } = await request.json();
      
      if (!status) {
        return {
          status: 400,
          body: JSON.stringify({
            success: false,
            error: 'Status is required'
          })
        };
      }

      const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
      if (!validStatuses.includes(status)) {
        return {
          status: 400,
          body: JSON.stringify({
            success: false,
            error: 'Invalid status. Must be one of: ' + validStatuses.join(', ')
          })
        };
      }

      const order = await db.updateOrderStatus(id, status);
      
      return {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          success: true,
          data: order
        })
      };
    } catch (error) {
      context.log.error('Error updating order status:', error);
      return {
        status: 500,
        body: JSON.stringify({
          success: false,
          error: 'Failed to update order status'
        })
      };
    }
  }
});