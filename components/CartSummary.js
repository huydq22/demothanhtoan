import React from 'react';
import {
    ScrollView,
    StyleSheet,
    View,
} from 'react-native';
import { Colors } from '../constants/Colors';
import { useColorScheme } from '../hooks/useColorScheme';
import { ThemedText } from './ThemedText';

export default function CartSummary({ cartItems, total }) {
  const colorScheme = useColorScheme();

  const renderCartItem = (item) => (
    <View key={item.productId} style={[
      styles.cartItem,
      {
        backgroundColor: Colors[colorScheme].background,
        borderColor: Colors[colorScheme].border
      }
    ]}>
      <View style={styles.itemInfo}>
        <ThemedText style={styles.itemName} numberOfLines={1}>
          {item.product.name}
        </ThemedText>
        <ThemedText style={styles.itemPrice}>
          {item.product.price.toLocaleString('vi-VN')} VND
        </ThemedText>
      </View>

      <View style={styles.itemDetails}>
        <ThemedText style={styles.itemQuantity}>
          Số lượng: {item.quantity}
        </ThemedText>
        <ThemedText style={[styles.itemTotal, { color: Colors[colorScheme].tint }]}>
          {(item.product.price * item.quantity).toLocaleString('vi-VN')} VND
        </ThemedText>
      </View>
    </View>
  );

  if (cartItems.length === 0) {
    return (
      <View style={[
        styles.container,
        {
          backgroundColor: Colors[colorScheme].background,
          borderColor: Colors[colorScheme].border
        }
      ]}>
        <ThemedText style={styles.title}>Thông tin đơn hàng</ThemedText>
        <View style={styles.emptyContainer}>
          <ThemedText style={styles.emptyText}>Giỏ hàng trống</ThemedText>
          <ThemedText style={styles.emptySubText}>
            Vui lòng thêm sản phẩm vào giỏ hàng
          </ThemedText>
        </View>
      </View>
    );
  }

  return (
    <View style={[
      styles.container,
      {
        backgroundColor: Colors[colorScheme].background,
        borderColor: Colors[colorScheme].border
      }
    ]}>
      <ThemedText style={styles.title}>Thông tin đơn hàng</ThemedText>

      <ScrollView
        showsVerticalScrollIndicator={false}
        style={styles.cartList}
      >
        {cartItems.map(renderCartItem)}
      </ScrollView>

      <View style={[
        styles.totalContainer,
        { borderColor: Colors[colorScheme].border }
      ]}>
        <ThemedText style={styles.totalLabel}>Tổng cộng:</ThemedText>
        <ThemedText style={[styles.totalAmount, { color: Colors[colorScheme].tint }]}>
          {total.toLocaleString('vi-VN')} VND
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 15,
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 5,
  },
  emptySubText: {
    fontSize: 14,
    opacity: 0.7,
  },
  cartList: {
    maxHeight: 200,
  },
  cartItem: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 12,
    marginBottom: 10,
  },
  itemInfo: {
    marginBottom: 8,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: 14,
    opacity: 0.8,
  },
  itemDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemQuantity: {
    fontSize: 14,
    opacity: 0.7,
  },
  itemTotal: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 15,
    borderTopWidth: 1,
    marginTop: 10,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  totalAmount: {
    fontSize: 20,
    fontWeight: 'bold',
  },
}); 