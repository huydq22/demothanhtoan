import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemedText } from '../../components/ThemedText';
import { ThemedView } from '../../components/ThemedView';
import { Colors } from '../../constants/Colors';
import { useColorScheme } from '../../hooks/useColorScheme';
import { productService } from '../../services/ProductService';
import { transactionService } from '../../services/TransactionService';

export default function HomeTab() {
  const colorScheme = useColorScheme();
  const router = useRouter();
  const [stats, setStats] = useState({
    totalProducts: 0,
    cartItemCount: 0,
    cartTotal: 0,
    totalTransactions: 0,
    successfulTransactions: 0,
    totalAmount: 0,
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [
        products,
        cartItemCount,
        cartTotal,
        transactionStats,
      ] = await Promise.all([
        productService.getProducts(),
        productService.getCartCount(),
        productService.getCartTotal(),
        transactionService.getTransactionStats(),
      ]);

      setStats({
        totalProducts: products.length,
        cartItemCount,
        cartTotal,
        totalTransactions: transactionStats.total,
        successfulTransactions: transactionStats.successful,
        totalAmount: transactionStats.totalAmount,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const StatCard = ({ title, value, subtitle, onPress }) => (
    <TouchableOpacity
      style={[
        styles.statCard,
        { 
          backgroundColor: Colors[colorScheme].background,
          borderColor: Colors[colorScheme].border 
        }
      ]}
      onPress={onPress}
      disabled={!onPress}
    >
      <ThemedText style={styles.statValue}>
        {value}
      </ThemedText>
      <ThemedText style={styles.statTitle}>
        {title}
      </ThemedText>
      {subtitle && (
        <ThemedText style={styles.statSubtitle}>
          {subtitle}
        </ThemedText>
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ThemedView style={styles.container}>
        <View style={styles.header}>
          <ThemedText style={styles.headerTitle}>Tổng quan</ThemedText>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          {/* Thống kê sản phẩm */}
          <View style={styles.section}>
            <ThemedText style={styles.sectionTitle}>Sản phẩm</ThemedText>
            <View style={styles.statsGrid}>
              <StatCard
                title="Tổng sản phẩm"
                value={stats.totalProducts}
                onPress={() => router.push('/products')}
              />
              <StatCard
                title="Giỏ hàng"
                value={stats.cartItemCount}
                subtitle={`${stats.cartTotal.toLocaleString('vi-VN')} VND`}
                onPress={() => router.push('/cart')}
              />
            </View>
          </View>

          {/* Thống kê giao dịch */}
          <View style={styles.section}>
            <ThemedText style={styles.sectionTitle}>Giao dịch</ThemedText>
            <View style={styles.statsGrid}>
              <StatCard
                title="Tổng giao dịch"
                value={stats.totalTransactions}
                onPress={() => router.push('/history')}
              />
              <StatCard
                title="Thành công"
                value={stats.successfulTransactions}
                subtitle={`${stats.totalAmount.toLocaleString('vi-VN')} VND`}
                onPress={() => router.push('/history')}
              />
            </View>
          </View>

          {/* Nút hành động nhanh */}
          <View style={styles.section}>
            <ThemedText style={styles.sectionTitle}>Hành động nhanh</ThemedText>
            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={[
                  styles.actionButton,
                  { backgroundColor: Colors[colorScheme].tint }
                ]}
                onPress={() => router.push('/products')}
              >
                <Text style={styles.actionButtonText}>Xem sản phẩm</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[
                  styles.actionButton,
                  { backgroundColor: Colors[colorScheme].tint }
                ]}
                onPress={() => router.push('/cart')}
              >
                <Text style={styles.actionButtonText}>Giỏ hàng</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[
                  styles.actionButton,
                  { backgroundColor: Colors[colorScheme].tint }
                ]}
                onPress={() => router.push('/payment')}
              >
                <Text style={styles.actionButtonText}>Thanh toán</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingBottom: 10,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  content: {
    padding: 20,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCard: {
    flex: 1,
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    marginHorizontal: 5,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  statTitle: {
    fontSize: 14,
    opacity: 0.8,
  },
  statSubtitle: {
    fontSize: 12,
    opacity: 0.6,
    marginTop: 2,
  },
  actionButtons: {
    gap: 10,
  },
  actionButton: {
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
}); 