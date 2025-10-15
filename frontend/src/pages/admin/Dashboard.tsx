import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ApiService from '../../services/api';
import { DashboardStats } from '../../types';
import { 
  CurrencyDollarIcon,
  ShoppingBagIcon,
  UserGroupIcon,
  CubeIcon,
  ExclamationTriangleIcon,
  ClockIcon
} from '@heroicons/react/24/outline';

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboardStats();
  }, []);

  const loadDashboardStats = async () => {
    try {
      setLoading(true);
      const dashboardStats = await ApiService.getDashboardStats();
      setStats(dashboardStats);
    } catch (err) {
      setError('Failed to load dashboard statistics');
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className=\"flex justify-center items-center h-64\">
        <div className=\"animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600\"></div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className=\"text-center py-12\">
        <ExclamationTriangleIcon className=\"h-12 w-12 text-red-500 mx-auto mb-4\" />
        <h3 className=\"text-lg font-medium text-gray-900 mb-2\">Error Loading Dashboard</h3>
        <p className=\"text-gray-600 mb-4\">{error}</p>
        <button
          onClick={loadDashboardStats}
          className=\"bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700\"
        >
          Retry
        </button>
      </div>
    );
  }

  const statCards = [
    {
      name: 'Total Sales',
      value: `$${stats.totalSales.toLocaleString()}`,
      icon: CurrencyDollarIcon,
      color: 'bg-green-500',
    },
    {
      name: 'Total Orders',
      value: stats.totalOrders.toString(),
      icon: ShoppingBagIcon,
      color: 'bg-blue-500',
    },
    {
      name: 'Products',
      value: stats.totalProducts.toString(),
      icon: CubeIcon,
      color: 'bg-purple-500',
    },
    {
      name: 'Customers',
      value: stats.totalUsers.toString(),
      icon: UserGroupIcon,
      color: 'bg-yellow-500',
    },
  ];

  return (
    <div className=\"space-y-6\">
      {/* Header */}
      <div>
        <h1 className=\"text-3xl font-bold text-gray-900\">Admin Dashboard</h1>
        <p className=\"mt-2 text-gray-600\">Overview of your e-commerce platform</p>
      </div>

      {/* Stats Grid */}
      <div className=\"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6\">
        {statCards.map((stat) => (
          <div key={stat.name} className=\"bg-white overflow-hidden shadow rounded-lg\">
            <div className=\"p-5\">
              <div className=\"flex items-center\">
                <div className=\"flex-shrink-0\">
                  <div className={`${stat.color} p-3 rounded-md`}>
                    <stat.icon className=\"h-6 w-6 text-white\" />
                  </div>
                </div>
                <div className=\"ml-5 w-0 flex-1\">
                  <dl>
                    <dt className=\"text-sm font-medium text-gray-500 truncate\">{stat.name}</dt>
                    <dd className=\"text-2xl font-bold text-gray-900\">{stat.value}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className=\"grid grid-cols-1 lg:grid-cols-3 gap-6\">
        <Link
          to=\"/admin/products\"
          className=\"bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow\"
        >
          <div className=\"p-6 text-center\">
            <CubeIcon className=\"h-12 w-12 text-indigo-600 mx-auto mb-4\" />
            <h3 className=\"text-lg font-medium text-gray-900 mb-2\">Manage Products</h3>
            <p className=\"text-gray-600\">Add, edit, or remove products from your catalog</p>
          </div>
        </Link>

        <Link
          to=\"/admin/orders\"
          className=\"bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow\"
        >
          <div className=\"p-6 text-center\">
            <ShoppingBagIcon className=\"h-12 w-12 text-blue-600 mx-auto mb-4\" />
            <h3 className=\"text-lg font-medium text-gray-900 mb-2\">Process Orders</h3>
            <p className=\"text-gray-600\">Review and update order statuses</p>
          </div>
        </Link>

        <Link
          to=\"/admin/users\"
          className=\"bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow\"
        >
          <div className=\"p-6 text-center\">
            <UserGroupIcon className=\"h-12 w-12 text-green-600 mx-auto mb-4\" />
            <h3 className=\"text-lg font-medium text-gray-900 mb-2\">Manage Users</h3>
            <p className=\"text-gray-600\">View and manage customer accounts</p>
          </div>
        </Link>
      </div>

      {/* Low Stock Alert */}
      {stats.lowStockProducts.length > 0 && (
        <div className=\"bg-yellow-50 border-l-4 border-yellow-400 p-4\">
          <div className=\"flex\">
            <div className=\"flex-shrink-0\">
              <ExclamationTriangleIcon className=\"h-5 w-5 text-yellow-400\" />
            </div>
            <div className=\"ml-3\">
              <h3 className=\"text-sm font-medium text-yellow-800\">Low Stock Alert</h3>
              <div className=\"mt-2 text-sm text-yellow-700\">
                <p>{stats.lowStockProducts.length} products are running low on stock:</p>
                <ul className=\"list-disc list-inside mt-1\">
                  {stats.lowStockProducts.slice(0, 5).map((product) => (
                    <li key={product.id}>{product.name} - {product.stock} left</li>
                  ))}
                  {stats.lowStockProducts.length > 5 && (
                    <li>and {stats.lowStockProducts.length - 5} more...</li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recent Orders */}
      <div className=\"bg-white shadow overflow-hidden sm:rounded-md\">
        <div className=\"px-4 py-5 sm:px-6 flex justify-between items-center\">
          <div>
            <h3 className=\"text-lg leading-6 font-medium text-gray-900\">Recent Orders</h3>
            <p className=\"mt-1 max-w-2xl text-sm text-gray-500\">Latest customer orders</p>
          </div>
          <Link
            to=\"/admin/orders\"
            className=\"text-indigo-600 hover:text-indigo-500 text-sm font-medium\"
          >
            View all orders →
          </Link>
        </div>
        <ul className=\"divide-y divide-gray-200\">
          {stats.recentOrders.slice(0, 5).map((order) => (
            <li key={order.id} className=\"px-4 py-4\">
              <div className=\"flex items-center justify-between\">
                <div className=\"flex items-center\">
                  <ClockIcon className=\"h-5 w-5 text-gray-400 mr-3\" />
                  <div>
                    <p className=\"text-sm font-medium text-gray-900\">Order #{order.id.slice(0, 8)}</p>
                    <p className=\"text-sm text-gray-500\">${order.totalAmount.toFixed(2)}</p>
                  </div>
                </div>
                <div className=\"text-right\">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${\n                    order.status === 'delivered' ? 'bg-green-100 text-green-800' :\n                    order.status === 'shipped' ? 'bg-blue-100 text-blue-800' :\n                    order.status === 'confirmed' ? 'bg-yellow-100 text-yellow-800' :\n                    'bg-gray-100 text-gray-800'\n                  }`}>\n                    {order.status}\n                  </span>\n                  <p className=\"text-xs text-gray-500 mt-1\">\n                    {new Date(order.createdAt).toLocaleDateString()}\n                  </p>\n                </div>\n              </div>\n            </li>\n          ))}\n        </ul>\n      </div>\n    </div>\n  );\n}