import React from 'react';
import {
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { Colors } from '../constants/Colors';
import { useColorScheme } from '../hooks/useColorScheme';
import { ThemedText } from './ThemedText';

export default function ProductCard({ product, onAddToCart }) {
  const colorScheme = useColorScheme();

  return (
    <View style={[
      styles.container,
      {
        backgroundColor: Colors[colorScheme].background,
        borderColor: Colors[colorScheme].border
      }
    ]}>
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: product.image }}
          style={styles.image}
          resizeMode="cover"
          defaultSource={require('../assets/images/icon.png')}
        />
      </View>

      <View style={styles.content}>
        <ThemedText style={styles.name} numberOfLines={2}>
          {product.name}
        </ThemedText>
        
        <ThemedText style={styles.description} numberOfLines={2}>
          {product.description}
        </ThemedText>
        
        <View style={styles.priceContainer}>
          <ThemedText style={[styles.price, { color: Colors[colorScheme].tint }]}>
            {product.price.toLocaleString('vi-VN')} VND
          </ThemedText>
          <ThemedText style={styles.stock}>
            Còn lại: {product.stock}
          </ThemedText>
        </View>

        <TouchableOpacity
          style={[
            styles.addButton,
            { backgroundColor: Colors[colorScheme].tint }
          ]}
          onPress={onAddToCart}
        >
          <Text style={styles.addButtonText}>Thêm vào giỏ</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    margin: 8,
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  imageContainer: {
    height: 120,
    backgroundColor: '#f0f0f0',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  content: {
    padding: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  description: {
    fontSize: 12,
    opacity: 0.7,
    marginBottom: 8,
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  price: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  stock: {
    fontSize: 12,
    opacity: 0.6,
  },
  addButton: {
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  addButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
}); 