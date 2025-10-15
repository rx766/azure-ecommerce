const { app } = require('@azure/functions');
const DatabaseService = require('../services/database');

const db = new DatabaseService();

// GET /api/products - Get all products
app.http('getProducts', {
  methods: ['GET'],
  route: 'products',
  authLevel: 'anonymous',
  handler: async (request, context) => {
    try {
      const products = await db.getProducts();
      return {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          success: true,
          data: products
        })
      };
    } catch (error) {
      context.log.error('Error getting products:', error);
      return {
        status: 500,
        body: JSON.stringify({
          success: false,
          error: 'Failed to retrieve products'
        })
      };
    }
  }
});

// GET /api/products/{id} - Get single product
app.http('getProduct', {
  methods: ['GET'],
  route: 'products/{id}',
  authLevel: 'anonymous',
  handler: async (request, context) => {
    try {
      const id = request.params.id;
      const product = await db.getProduct(id);
      
      if (!product) {
        return {
          status: 404,
          body: JSON.stringify({
            success: false,
            error: 'Product not found'
          })
        };
      }

      return {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          success: true,
          data: product
        })
      };
    } catch (error) {
      context.log.error('Error getting product:', error);
      return {
        status: 500,
        body: JSON.stringify({
          success: false,
          error: 'Failed to retrieve product'
        })
      };
    }
  }
});

// POST /api/products - Create new product
app.http('createProduct', {
  methods: ['POST'],
  route: 'products',
  authLevel: 'anonymous',
  handler: async (request, context) => {
    try {
      const productData = await request.json();
      
      // Validate required fields
      if (!productData.name || !productData.price || !productData.category) {
        return {
          status: 400,
          body: JSON.stringify({
            success: false,
            error: 'Missing required fields: name, price, category'
          })
        };
      }

      const product = await db.createProduct(productData);
      
      return {
        status: 201,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          success: true,
          data: product
        })
      };
    } catch (error) {
      context.log.error('Error creating product:', error);
      return {
        status: 500,
        body: JSON.stringify({
          success: false,
          error: 'Failed to create product'
        })
      };
    }
  }
});

// PUT /api/products/{id} - Update product
app.http('updateProduct', {
  methods: ['PUT'],
  route: 'products/{id}',
  authLevel: 'anonymous',
  handler: async (request, context) => {
    try {
      const id = request.params.id;
      const updateData = await request.json();
      
      const product = await db.updateProduct(id, updateData);
      
      return {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          success: true,
          data: product
        })
      };
    } catch (error) {
      context.log.error('Error updating product:', error);
      return {
        status: 500,
        body: JSON.stringify({
          success: false,
          error: error.message || 'Failed to update product'
        })
      };
    }
  }
});

// DELETE /api/products/{id} - Delete product
app.http('deleteProduct', {
  methods: ['DELETE'],
  route: 'products/{id}',
  authLevel: 'anonymous',
  handler: async (request, context) => {
    try {
      const id = request.params.id;
      await db.deleteProduct(id);
      
      return {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          success: true,
          message: 'Product deleted successfully'
        })
      };
    } catch (error) {
      context.log.error('Error deleting product:', error);
      return {
        status: 500,
        body: JSON.stringify({
          success: false,
          error: 'Failed to delete product'
        })
      };
    }
  }
});