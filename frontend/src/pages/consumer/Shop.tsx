import React, { useEffect, useState } from 'react';
import { useCart } from '../../context/CartContext';
import ApiService from '../../services/api';
import { Product } from '../../types';
import { PlusIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';

export default function Shop() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const { addToCart } = useCart();

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const productsData = await ApiService.getProducts();
      setProducts(productsData);
    } catch (error) {
      console.error('Failed to load products:', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = Array.from(new Set(products.map(p => p.category)));

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || product.category === selectedCategory;
    return matchesSearch && matchesCategory && product.stock > 0;
  });

  const handleAddToCart = (product: Product) => {
    addToCart(product, 1);
    // Could add a toast notification here
  };

  if (loading) {
    return (
      <div className=\"flex justify-center items-center h-64\">
        <div className=\"animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600\"></div>
      </div>
    );
  }

  return (
    <div className=\"space-y-6\">
      {/* Header */}
      <div>
        <h1 className=\"text-3xl font-bold text-gray-900\">Shop Products</h1>
        <p className=\"mt-2 text-gray-600\">Browse our collection of amazing products</p>
      </div>

      {/* Search and Filter */}
      <div className=\"flex flex-col sm:flex-row gap-4\">
        <div className=\"relative flex-1\">
          <MagnifyingGlassIcon className=\"absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400\" />
          <input
            type=\"text\"
            placeholder=\"Search products...\"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className=\"w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500\"
          />
        </div>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className=\"px-4 py-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500\"
        >
          <option value=\"\">All Categories</option>
          {categories.map(category => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>
      </div>

      {/* Products Grid */}
      <div className=\"grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6\">
        {filteredProducts.map((product) => (
          <div key={product.id} className=\"bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow\">
            <div className=\"aspect-w-1 aspect-h-1 w-full overflow-hidden bg-gray-200 group-hover:opacity-75\">
              <img
                src={product.imageUrl || 'https://via.placeholder.com/300x300?text=No+Image'}
                alt={product.name}
                className=\"h-48 w-full object-cover object-center\"
              />
            </div>
            <div className=\"p-4\">
              <div className=\"flex justify-between items-start mb-2\">
                <h3 className=\"text-lg font-medium text-gray-900 line-clamp-2\">{product.name}</h3>
                <span className=\"text-lg font-bold text-indigo-600\">${product.price.toFixed(2)}</span>
              </div>
              <p className=\"text-sm text-gray-500 mb-2 line-clamp-2\">{product.description}</p>
              <div className=\"flex justify-between items-center mb-3\">
                <span className=\"text-xs text-gray-500\">{product.category}</span>
                <span className=\"text-xs text-gray-500\">{product.stock} in stock</span>
              </div>
              <button
                onClick={() => handleAddToCart(product)}
                className=\"w-full flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors\"
              >
                <PlusIcon className=\"h-4 w-4 mr-2\" />
                Add to Cart
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredProducts.length === 0 && !loading && (
        <div className=\"text-center py-12\">
          <h3 className=\"text-lg font-medium text-gray-900 mb-2\">No products found</h3>
          <p className=\"text-gray-600\">Try adjusting your search or filter criteria.</p>
        </div>
      )}
    </div>
  );
}