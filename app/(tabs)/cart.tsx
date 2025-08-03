import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    FlatList,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemedText } from '../../components/ThemedText';
import { ThemedView } from '../../components/ThemedView';
import { Colors } from '../../constants/Colors';
import { useColorScheme } from '../../hooks/useColorScheme';
import { CartItem, productService } from '../../services/ProductService';

export default function CartTab() {
  const colorScheme = useColorScheme();
  const router = useRouter();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = async () => {
    try {
      setLoading(true);
      const [items, totalAmount] = await Promise.all([
        productService.getCart(),
        productService.getCartTotal(),
      ]);
      
      setCartItems(items);
      setTotal(totalAmount);
    } catch (error) {
      console.error('Error loading cart:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (productId: string, newQuantity: number) => {
    try {
      const success = await productService.updateCartItemQuantity(productId, newQuantity);
      if (success) {
        await loadCart();
      }
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể cập nhật số lượng');
    }
  };

  const removeItem = async (productId: string) => {
    Alert.alert(
      'Xác nhận xóa',
      'Bạn có chắc chắn muốn xóa sản phẩm này khỏi giỏ hàng?',
      [
        { text: 'Hủy', style: 'cancel' },
        { 
          text: 'Xóa', 
          style: 'destructive',
          onPress: async () => {
            const success = await productService.removeFromCart(productId);
            if (success) {
              await loadCart();
            }
          }
        },
      ]
    );
  };

  const clearCart = () => {
    Alert.alert(
      'Xác nhận xóa',
      'Bạn có chắc chắn muốn xóa toàn bộ giỏ hàng?',
      [
        { text: 'Hủy', style: 'cancel' },
        { 
          text: 'Xóa tất cả', 
          style: 'destructive',
          onPress: async () => {
            const success = await productService.clearCart();
            if (success) {
              await loadCart();
            }
          }
        },
      ]
    );
  };

  const proceedToCheckout = () => {
    if (cartItems.length === 0) {
      Alert.alert('Giỏ hàng trống', 'Vui lòng thêm sản phẩm vào giỏ hàng');
      return;
    }

    // Chuyển đến trang thanh toán (sẽ tự động load thông tin giỏ hàng)
    router.push('/payment');
  };

  const renderCartItem = ({ item }: { item: CartItem }) => (
    <View style={[
      styles.cartItem,
      { 
        backgroundColor: Colors[colorScheme].background,
        borderColor: Colors[colorScheme].border 
      }
    ]}>
      <View style={styles.itemHeader}>
        <ThemedText style={styles.itemName} numberOfLines={2}>
          {item.product.name}
        </ThemedText>
        <TouchableOpacity
          style={styles.removeButton}
          onPress={() => removeItem(item.productId)}
        >
          <Text style={styles.removeButtonText}>✕</Text>
        </TouchableOpacity>
      </View>
      
      <ThemedText style={styles.itemDescription} numberOfLines={1}>
        {item.product.description}
      </ThemedText>
      
      <View style={styles.itemFooter}>
        <ThemedText style={[styles.itemPrice, { color: Colors[colorScheme].tint }]}>
          {item.product.price.toLocaleString('vi-VN')} VND
        </ThemedText>
        
        <View style={styles.quantityContainer}>
          <TouchableOpacity
            style={[
              styles.quantityButton,
              { borderColor: Colors[colorScheme].border }
            ]}
            onPress={() => updateQuantity(item.productId, item.quantity - 1)}
          >
            <Text style={styles.quantityButtonText}>-</Text>
          </TouchableOpacity>
          
          <TextInput
            style={[
              styles.quantityInput,
              { 
                color: Colors[colorScheme].text,
                borderColor: Colors[colorScheme].border,
                backgroundColor: Colors[colorScheme].background
              }
            ]}
            value={item.quantity.toString()}
            onChangeText={(text) => {
              const newQuantity = parseInt(text) || 0;
              updateQuantity(item.productId, newQuantity);
            }}
            keyboardType="numeric"
            textAlign="center"
          />
          
          <TouchableOpacity
            style={[
              styles.quantityButton,
              { borderColor: Colors[colorScheme].border }
            ]}
            onPress={() => updateQuantity(item.productId, item.quantity + 1)}
          >
            <Text style={styles.quantityButtonText}>+</Text>
          </TouchableOpacity>
        </View>
      </View>
      
      <ThemedText style={styles.itemTotal}>
        Tổng: {(item.product.price * item.quantity).toLocaleString('vi-VN')} VND
      </ThemedText>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ThemedView style={styles.loadingContainer}>
          <ThemedText style={styles.loadingText}>Đang tải giỏ hàng...</ThemedText>
        </ThemedView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ThemedView style={styles.container}>
        <View style={styles.header}>
          <ThemedText style={styles.headerTitle}>Giỏ hàng</ThemedText>
          {cartItems.length > 0 && (
            <TouchableOpacity
              style={[
                styles.clearButton,
                { backgroundColor: Colors[colorScheme].tint }
              ]}
              onPress={clearCart}
            >
              <Text style={styles.clearButtonText}>Xóa tất cả</Text>
            </TouchableOpacity>
          )}
        </View>

        {cartItems.length === 0 ? (
          <View style={styles.emptyContainer}>
            <ThemedText style={styles.emptyText}>
              Giỏ hàng trống
            </ThemedText>
            <TouchableOpacity
              style={[
                styles.shopButton,
                { backgroundColor: Colors[colorScheme].tint }
              ]}
              onPress={() => router.push('/products')}
            >
              <Text style={styles.shopButtonText}>Mua sắm ngay</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <FlatList
              data={cartItems}
              renderItem={renderCartItem}
              keyExtractor={(item) => item.productId}
              contentContainerStyle={styles.cartList}
              showsVerticalScrollIndicator={false}
            />
            
            <View style={[
              styles.checkoutContainer,
              { 
                backgroundColor: Colors[colorScheme].background,
                borderColor: Colors[colorScheme].border 
              }
            ]}>
              <View style={styles.totalContainer}>
                <ThemedText style={styles.totalLabel}>Tổng cộng:</ThemedText>
                <ThemedText style={[styles.totalAmount, { color: Colors[colorScheme].tint }]}>
                  {total.toLocaleString('vi-VN')} VND
                </ThemedText>
              </View>
              
              <TouchableOpacity
                style={[
                  styles.checkoutButton,
                  { backgroundColor: Colors[colorScheme].tint }
                ]}
                onPress={proceedToCheckout}
              >
                <Text style={styles.checkoutButtonText}>
                  Thanh toán ({cartItems.length} sản phẩm)
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  clearButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    marginBottom: 20,
    opacity: 0.7,
  },
  shopButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  shopButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  cartList: {
    padding: 16,
  },
  cartItem: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 12,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  itemName: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
    marginRight: 8,
  },
  removeButton: {
    padding: 4,
  },
  removeButtonText: {
    fontSize: 16,
    color: '#F44336',
    fontWeight: 'bold',
  },
  itemDescription: {
    fontSize: 14,
    marginBottom: 12,
    opacity: 0.7,
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantityButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  quantityInput: {
    width: 50,
    height: 32,
    borderWidth: 1,
    borderRadius: 4,
    marginHorizontal: 8,
    fontSize: 14,
  },
  itemTotal: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'right',
  },
  checkoutContainer: {
    padding: 16,
    borderTopWidth: 1,
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: '600',
  },
  totalAmount: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  checkoutButton: {
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  checkoutButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
}); 