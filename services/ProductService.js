import AsyncStorage from '@react-native-async-storage/async-storage';

class ProductService {
  constructor() {
    this.productsKey = 'products';
    this.cartKey = 'cart';
    this.initializeProducts();
  }

  // Khởi tạo dữ liệu sản phẩm mẫu
  async initializeProducts() {
    try {
      const existingProducts = await this.getProducts();
      if (existingProducts.length === 0) {
        const sampleProducts = [
          {
            id: '1',
            name: 'iPhone 15 Pro',
            price: 29990000,
            description: 'iPhone 15 Pro 128GB - Chip A17 Pro, Camera 48MP',
            category: 'Điện thoại',
            image: 'https://example.com/iphone15pro.jpg',
            stock: 10,
          },
          {
            id: '2',
            name: 'Samsung Galaxy S24 Ultra',
            price: 24990000,
            description: 'Samsung Galaxy S24 Ultra 256GB - Chip Snapdragon 8 Gen 3',
            category: 'Điện thoại',
            image: 'https://example.com/s24ultra.jpg',
            stock: 8,
          },
          {
            id: '3',
            name: 'MacBook Pro M3',
            price: 45990000,
            description: 'MacBook Pro 14" M3 - 8GB RAM, 512GB SSD',
            category: 'Laptop',
            image: 'https://example.com/macbookpro.jpg',
            stock: 5,
          },
          {
            id: '4',
            name: 'iPad Air 5',
            price: 15990000,
            description: 'iPad Air 5 64GB - Chip M1, Màn hình 10.9"',
            category: 'Máy tính bảng',
            image: 'https://example.com/ipadair.jpg',
            stock: 12,
          },
          {
            id: '5',
            name: 'AirPods Pro 2',
            price: 5990000,
            description: 'AirPods Pro 2 - Chống ồn chủ động, Spatial Audio',
            category: 'Phụ kiện',
            image: 'https://example.com/airpodspro.jpg',
            stock: 20,
          },
          {
            id: '6',
            name: 'Apple Watch Series 9',
            price: 9990000,
            description: 'Apple Watch Series 9 45mm - GPS + Cellular',
            category: 'Đồng hồ thông minh',
            image: 'https://example.com/applewatch.jpg',
            stock: 15,
          },
        ];
        
        await AsyncStorage.setItem(this.productsKey, JSON.stringify(sampleProducts));
      }
    } catch (error) {
      console.error('Error initializing products:', error);
    }
  }

  // Lấy tất cả sản phẩm
  async getProducts() {
    try {
      const data = await AsyncStorage.getItem(this.productsKey);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting products:', error);
      return [];
    }
  }

  // Tìm kiếm sản phẩm
  async searchProducts(query) {
    try {
      const products = await this.getProducts();
      const lowercaseQuery = query.toLowerCase();
      
      return products.filter(product => 
        product.name.toLowerCase().includes(lowercaseQuery) ||
        product.description.toLowerCase().includes(lowercaseQuery) ||
        product.category.toLowerCase().includes(lowercaseQuery)
      );
    } catch (error) {
      console.error('Error searching products:', error);
      return [];
    }
  }

  // Lọc sản phẩm theo danh mục
  async filterProductsByCategory(category) {
    try {
      const products = await this.getProducts();
      if (!category || category === 'all') {
        return products;
      }
      
      return products.filter(product => product.category === category);
    } catch (error) {
      console.error('Error filtering products:', error);
      return [];
    }
  }

  // Lấy danh mục sản phẩm
  async getCategories() {
    try {
      const products = await this.getProducts();
      const categories = [...new Set(products.map(product => product.category))];
      return categories;
    } catch (error) {
      console.error('Error getting categories:', error);
      return [];
    }
  }

  // Thêm sản phẩm vào giỏ hàng
  async addToCart(productId, quantity = 1) {
    try {
      const products = await this.getProducts();
      const product = products.find(p => p.id === productId);
      
      if (!product) {
        throw new Error('Sản phẩm không tồn tại');
      }

      const cart = await this.getCart();
      const existingItem = cart.find(item => item.productId === productId);
      
      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        cart.push({
          productId,
          product,
          quantity,
        });
      }
      
      await AsyncStorage.setItem(this.cartKey, JSON.stringify(cart));
      return cart;
    } catch (error) {
      console.error('Error adding to cart:', error);
      throw error;
    }
  }

  // Cập nhật số lượng sản phẩm trong giỏ hàng
  async updateCartItemQuantity(productId, quantity) {
    try {
      const cart = await this.getCart();
      const item = cart.find(item => item.productId === productId);
      
      if (item) {
        if (quantity <= 0) {
          // Xóa sản phẩm nếu số lượng <= 0
          const updatedCart = cart.filter(item => item.productId !== productId);
          await AsyncStorage.setItem(this.cartKey, JSON.stringify(updatedCart));
          return updatedCart;
        } else {
          item.quantity = quantity;
          await AsyncStorage.setItem(this.cartKey, JSON.stringify(cart));
          return cart;
        }
      }
      
      return cart;
    } catch (error) {
      console.error('Error updating cart item quantity:', error);
      throw error;
    }
  }

  // Xóa sản phẩm khỏi giỏ hàng
  async removeFromCart(productId) {
    try {
      const cart = await this.getCart();
      const updatedCart = cart.filter(item => item.productId !== productId);
      await AsyncStorage.setItem(this.cartKey, JSON.stringify(updatedCart));
      return updatedCart;
    } catch (error) {
      console.error('Error removing from cart:', error);
      throw error;
    }
  }

  // Lấy giỏ hàng
  async getCart() {
    try {
      const data = await AsyncStorage.getItem(this.cartKey);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting cart:', error);
      return [];
    }
  }

  // Xóa toàn bộ giỏ hàng
  async clearCart() {
    try {
      await AsyncStorage.removeItem(this.cartKey);
    } catch (error) {
      console.error('Error clearing cart:', error);
      throw error;
    }
  }

  // Tính tổng tiền giỏ hàng
  async getCartTotal() {
    try {
      const cart = await this.getCart();
      return cart.reduce((total, item) => {
        return total + (item.product.price * item.quantity);
      }, 0);
    } catch (error) {
      console.error('Error calculating cart total:', error);
      return 0;
    }
  }

  // Đếm số lượng sản phẩm trong giỏ hàng
  async getCartCount() {
    try {
      const cart = await this.getCart();
      return cart.reduce((count, item) => count + item.quantity, 0);
    } catch (error) {
      console.error('Error getting cart count:', error);
      return 0;
    }
  }

  // Lấy thống kê sản phẩm
  async getProductStats() {
    try {
      const products = await this.getProducts();
      const cart = await this.getCart();
      
      const totalProducts = products.length;
      const totalCategories = new Set(products.map(p => p.category)).size;
      const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
      const cartItems = cart.length;
      const cartTotal = await this.getCartTotal();
      
      return {
        totalProducts,
        totalCategories,
        totalStock,
        cartItems,
        cartTotal,
      };
    } catch (error) {
      console.error('Error getting product stats:', error);
      return {
        totalProducts: 0,
        totalCategories: 0,
        totalStock: 0,
        cartItems: 0,
        cartTotal: 0,
      };
    }
  }
}

// Tạo instance mặc định
export const productService = new ProductService(); 