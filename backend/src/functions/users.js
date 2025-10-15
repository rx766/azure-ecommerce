const { app } = require('@azure/functions');
const DatabaseService = require('../services/database');

const db = new DatabaseService();

// GET /api/users - Get all users
app.http('getUsers', {
  methods: ['GET'],
  route: 'users',
  authLevel: 'anonymous',
  handler: async (request, context) => {
    try {
      const users = await db.getUsers();
      return {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          success: true,
          data: users
        })
      };
    } catch (error) {
      context.log.error('Error getting users:', error);
      return {
        status: 500,
        body: JSON.stringify({
          success: false,
          error: 'Failed to retrieve users'
        })
      };
    }
  }
});

// GET /api/users/{id} - Get single user
app.http('getUser', {
  methods: ['GET'],
  route: 'users/{id}',
  authLevel: 'anonymous',
  handler: async (request, context) => {
    try {
      const id = request.params.id;
      const user = await db.getUser(id);
      
      if (!user) {
        return {
          status: 404,
          body: JSON.stringify({
            success: false,
            error: 'User not found'
          })
        };
      }

      return {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          success: true,
          data: user
        })
      };
    } catch (error) {
      context.log.error('Error getting user:', error);
      return {
        status: 500,
        body: JSON.stringify({
          success: false,
          error: 'Failed to retrieve user'
        })
      };
    }
  }
});

// POST /api/users - Create new user
app.http('createUser', {
  methods: ['POST'],
  route: 'users',
  authLevel: 'anonymous',
  handler: async (request, context) => {
    try {
      const userData = await request.json();
      
      // Validate required fields
      if (!userData.email || !userData.name) {
        return {
          status: 400,
          body: JSON.stringify({
            success: false,
            error: 'Missing required fields: email, name'
          })
        };
      }

      // Check if user already exists
      const existingUser = await db.getUserByEmail(userData.email);
      if (existingUser) {
        return {
          status: 409,
          body: JSON.stringify({
            success: false,
            error: 'User with this email already exists'
          })
        };
      }

      // Set default role if not provided
      userData.role = userData.role || 'consumer';

      const user = await db.createUser(userData);
      
      return {
        status: 201,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          success: true,
          data: user
        })
      };
    } catch (error) {
      context.log.error('Error creating user:', error);
      return {
        status: 500,
        body: JSON.stringify({
          success: false,
          error: 'Failed to create user'
        })
      };
    }
  }
});

// PUT /api/users/{id} - Update user
app.http('updateUser', {
  methods: ['PUT'],
  route: 'users/{id}',
  authLevel: 'anonymous',
  handler: async (request, context) => {
    try {
      const id = request.params.id;
      const updateData = await request.json();
      
      const user = await db.updateUser(id, updateData);
      
      return {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          success: true,
          data: user
        })
      };
    } catch (error) {
      context.log.error('Error updating user:', error);
      return {
        status: 500,
        body: JSON.stringify({
          success: false,
          error: 'Failed to update user'
        })
      };
    }
  }
});

// GET /api/dashboard/stats - Get dashboard statistics
app.http('getDashboardStats', {
  methods: ['GET'],
  route: 'dashboard/stats',
  authLevel: 'anonymous',
  handler: async (request, context) => {
    try {
      const stats = await db.getDashboardStats();
      
      return {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          success: true,
          data: stats
        })
      };
    } catch (error) {
      context.log.error('Error getting dashboard stats:', error);
      return {
        status: 500,
        body: JSON.stringify({
          success: false,
          error: 'Failed to retrieve dashboard statistics'
        })
      };
    }
  }
});