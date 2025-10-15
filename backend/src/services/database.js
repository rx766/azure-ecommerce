const { TableClient } = require('@azure/data-tables');
const { v4: uuidv4 } = require('uuid');

class DatabaseService {
  constructor() {
    this.connectionString = process.env.AZURE_TABLE_STORAGE_CONNECTION_STRING;
    this.productsTable = new TableClient(this.connectionString, 'products');
    this.usersTable = new TableClient(this.connectionString, 'users');
    this.ordersTable = new TableClient(this.connectionString, 'orders');
    
    this.initializeTables();
  }

  async initializeTables() {
    try {
      await this.productsTable.createTable();
      await this.usersTable.createTable();
      await this.ordersTable.createTable();
    } catch (error) {
      console.log('Tables may already exist:', error.message);
    }
  }

  // Products CRUD
  async createProduct(productData) {
    const product = {
      partitionKey: 'product',
      rowKey: uuidv4(),
      ...productData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await this.productsTable.createEntity(product);
    return { id: product.rowKey, ...productData, createdAt: product.createdAt, updatedAt: product.updatedAt };
  }

  async getProducts() {
    const entities = this.productsTable.listEntities({
      filter: \"partitionKey eq 'product'\"
    });
    
    const products = [];
    for await (const entity of entities) {
      products.push({
        id: entity.rowKey,
        name: entity.name,
        description: entity.description,
        price: parseFloat(entity.price),
        category: entity.category,
        imageUrl: entity.imageUrl,
        stock: parseInt(entity.stock),
        createdAt: entity.createdAt,
        updatedAt: entity.updatedAt
      });
    }
    
    return products;
  }

  async getProduct(id) {
    try {
      const entity = await this.productsTable.getEntity('product', id);
      return {
        id: entity.rowKey,
        name: entity.name,
        description: entity.description,
        price: parseFloat(entity.price),
        category: entity.category,
        imageUrl: entity.imageUrl,
        stock: parseInt(entity.stock),
        createdAt: entity.createdAt,
        updatedAt: entity.updatedAt
      };
    } catch (error) {
      if (error.statusCode === 404) {
        return null;
      }
      throw error;
    }
  }

  async updateProduct(id, updateData) {
    const existingProduct = await this.getProduct(id);
    if (!existingProduct) {
      throw new Error('Product not found');
    }

    const updatedProduct = {
      partitionKey: 'product',
      rowKey: id,
      ...updateData,
      updatedAt: new Date().toISOString()
    };

    await this.productsTable.updateEntity(updatedProduct, 'Merge');
    return { id, ...updateData, updatedAt: updatedProduct.updatedAt };
  }

  async deleteProduct(id) {
    await this.productsTable.deleteEntity('product', id);
  }

  // Users CRUD
  async createUser(userData) {
    const user = {
      partitionKey: 'user',
      rowKey: uuidv4(),
      ...userData,
      createdAt: new Date().toISOString()
    };
    
    await this.usersTable.createEntity(user);
    return { id: user.rowKey, ...userData, createdAt: user.createdAt };
  }

  async getUsers() {
    const entities = this.usersTable.listEntities({
      filter: \"partitionKey eq 'user'\"
    });
    
    const users = [];
    for await (const entity of entities) {
      users.push({
        id: entity.rowKey,
        email: entity.email,
        name: entity.name,
        role: entity.role,
        address: entity.address,
        phoneNumber: entity.phoneNumber,
        createdAt: entity.createdAt
      });
    }
    
    return users;
  }

  async getUser(id) {
    try {
      const entity = await this.usersTable.getEntity('user', id);
      return {
        id: entity.rowKey,
        email: entity.email,
        name: entity.name,
        role: entity.role,
        address: entity.address,
        phoneNumber: entity.phoneNumber,
        createdAt: entity.createdAt
      };
    } catch (error) {
      if (error.statusCode === 404) {
        return null;
      }
      throw error;
    }
  }

  async getUserByEmail(email) {
    const entities = this.usersTable.listEntities({
      filter: `partitionKey eq 'user' and email eq '${email}'`
    });
    
    for await (const entity of entities) {
      return {
        id: entity.rowKey,
        email: entity.email,
        name: entity.name,
        role: entity.role,
        address: entity.address,
        phoneNumber: entity.phoneNumber,
        createdAt: entity.createdAt
      };
    }
    
    return null;
  }

  async updateUser(id, updateData) {
    const updatedUser = {
      partitionKey: 'user',
      rowKey: id,
      ...updateData
    };

    await this.usersTable.updateEntity(updatedUser, 'Merge');
    return { id, ...updateData };
  }

  // Orders CRUD
  async createOrder(orderData) {
    const order = {
      partitionKey: 'order',
      rowKey: uuidv4(),
      ...orderData,
      items: JSON.stringify(orderData.items),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await this.ordersTable.createEntity(order);
    return { 
      id: order.rowKey, 
      ...orderData, 
      createdAt: order.createdAt, 
      updatedAt: order.updatedAt 
    };
  }

  async getOrders() {
    const entities = this.ordersTable.listEntities({
      filter: \"partitionKey eq 'order'\"
    });
    
    const orders = [];
    for await (const entity of entities) {
      orders.push({
        id: entity.rowKey,
        userId: entity.userId,
        items: JSON.parse(entity.items),
        totalAmount: parseFloat(entity.totalAmount),
        status: entity.status,
        shippingAddress: entity.shippingAddress,
        paymentMethod: entity.paymentMethod,
        createdAt: entity.createdAt,
        updatedAt: entity.updatedAt
      });
    }
    
    return orders;
  }

  async getUserOrders(userId) {
    const entities = this.ordersTable.listEntities({
      filter: `partitionKey eq 'order' and userId eq '${userId}'`
    });
    
    const orders = [];
    for await (const entity of entities) {
      orders.push({
        id: entity.rowKey,
        userId: entity.userId,
        items: JSON.parse(entity.items),
        totalAmount: parseFloat(entity.totalAmount),
        status: entity.status,
        shippingAddress: entity.shippingAddress,
        paymentMethod: entity.paymentMethod,
        createdAt: entity.createdAt,
        updatedAt: entity.updatedAt
      });
    }
    
    return orders;
  }

  async updateOrderStatus(id, status) {
    const updatedOrder = {
      partitionKey: 'order',
      rowKey: id,
      status: status,
      updatedAt: new Date().toISOString()
    };

    await this.ordersTable.updateEntity(updatedOrder, 'Merge');
    return updatedOrder;
  }

  // Dashboard Analytics
  async getDashboardStats() {
    const products = await this.getProducts();
    const users = await this.getUsers();
    const orders = await this.getOrders();
    
    const totalSales = orders.reduce((sum, order) => sum + order.totalAmount, 0);
    const lowStockProducts = products.filter(product => product.stock < 10);
    const recentOrders = orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 10);
    
    // Calculate top selling products
    const productSales = {};
    orders.forEach(order => {
      order.items.forEach(item => {
        if (productSales[item.productId]) {
          productSales[item.productId] += item.quantity;
        } else {
          productSales[item.productId] = item.quantity;
        }
      });
    });
    
    const topSellingProducts = Object.entries(productSales)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([productId, soldQuantity]) => {
        const product = products.find(p => p.id === productId);
        return { product, soldQuantity };
      })
      .filter(item => item.product);

    return {
      totalSales,
      totalOrders: orders.length,
      totalProducts: products.length,
      totalUsers: users.length,
      lowStockProducts,
      recentOrders,
      topSellingProducts
    };
  }
}

module.exports = DatabaseService;