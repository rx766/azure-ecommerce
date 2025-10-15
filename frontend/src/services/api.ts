import axios, { AxiosResponse } from 'axios';
import { API_BASE_URL } from '../config/azure';
import { Product, Order, User, ApiResponse, DashboardStats } from '../types';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// API service class
export class ApiService {
  // Products
  static async getProducts(): Promise<Product[]> {
    const response: AxiosResponse<ApiResponse<Product[]>> = await api.get('/products');
    return response.data.data || [];
  }

  static async getProduct(id: string): Promise<Product> {
    const response: AxiosResponse<ApiResponse<Product>> = await api.get(`/products/${id}`);
    return response.data.data!;
  }

  static async createProduct(product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product> {
    const response: AxiosResponse<ApiResponse<Product>> = await api.post('/products', product);
    return response.data.data!;
  }

  static async updateProduct(id: string, updates: Partial<Product>): Promise<Product> {
    const response: AxiosResponse<ApiResponse<Product>> = await api.put(`/products/${id}`, updates);
    return response.data.data!;
  }

  static async deleteProduct(id: string): Promise<void> {
    await api.delete(`/products/${id}`);
  }

  // Orders
  static async getOrders(): Promise<Order[]> {
    const response: AxiosResponse<ApiResponse<Order[]>> = await api.get('/orders');
    return response.data.data || [];
  }

  static async getUserOrders(userId: string): Promise<Order[]> {
    const response: AxiosResponse<ApiResponse<Order[]>> = await api.get(`/orders/user/${userId}`);
    return response.data.data || [];
  }

  static async createOrder(order: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>): Promise<Order> {
    const response: AxiosResponse<ApiResponse<Order>> = await api.post('/orders', order);
    return response.data.data!;
  }

  static async updateOrderStatus(id: string, status: Order['status']): Promise<Order> {
    const response: AxiosResponse<ApiResponse<Order>> = await api.patch(`/orders/${id}/status`, { status });
    return response.data.data!;
  }

  // Users
  static async getUsers(): Promise<User[]> {
    const response: AxiosResponse<ApiResponse<User[]>> = await api.get('/users');
    return response.data.data || [];
  }

  static async getUser(id: string): Promise<User> {
    const response: AxiosResponse<ApiResponse<User>> = await api.get(`/users/${id}`);
    return response.data.data!;
  }

  static async createUser(user: Omit<User, 'id' | 'createdAt'>): Promise<User> {
    const response: AxiosResponse<ApiResponse<User>> = await api.post('/users', user);
    return response.data.data!;
  }

  static async updateUser(id: string, updates: Partial<User>): Promise<User> {
    const response: AxiosResponse<ApiResponse<User>> = await api.put(`/users/${id}`, updates);
    return response.data.data!;
  }

  // Dashboard
  static async getDashboardStats(): Promise<DashboardStats> {
    const response: AxiosResponse<ApiResponse<DashboardStats>> = await api.get('/dashboard/stats');
    return response.data.data!;
  }

  // File upload
  static async uploadImage(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('image', file);
    
    const response: AxiosResponse<ApiResponse<{ imageUrl: string }>> = await api.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    
    return response.data.data!.imageUrl;
  }
}

export default ApiService;