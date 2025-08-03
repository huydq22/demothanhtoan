import React, { useEffect, useState } from 'react';
import {
    Alert,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemedText } from '../../components/ThemedText';
import { ThemedView } from '../../components/ThemedView';
import TransactionHistory from '../../components/TransactionHistory';
import TransactionStats from '../../components/TransactionStats';
import { Colors } from '../../constants/Colors';
import { useColorScheme } from '../../hooks/useColorScheme';
import { Transaction, transactionService } from '../../services/TransactionService';

export default function HistoryTab() {
  const colorScheme = useColorScheme();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    successful: 0,
    failed: 0,
    pending: 0,
    totalAmount: 0,
  });
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      const [transactionsData, statsData] = await Promise.all([
        transactionService.getTransactions(),
        transactionService.getTransactionStats(),
      ]);
      
      setTransactions(transactionsData);
      setStats(statsData);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleTransactionPress = (transaction: Transaction) => {
    Alert.alert(
      'Chi tiết giao dịch',
      `Mã giao dịch: ${transaction.transactionId || transaction.id}\n` +
      `Số tiền: ${transaction.amount.toLocaleString('vi-VN')} VND\n` +
      `Nội dung: ${transaction.orderInfo}\n` +
      `Trạng thái: ${transaction.status}\n` +
      `Ngày: ${new Date(transaction.date).toLocaleString('vi-VN')}` +
      (transaction.message ? `\nThông báo: ${transaction.message}` : ''),
      [
        { text: 'Đóng', style: 'cancel' },
        { 
          text: 'Xóa', 
          style: 'destructive',
          onPress: () => handleDeleteTransaction(transaction.id)
        },
      ]
    );
  };

  const handleDeleteTransaction = async (transactionId: string) => {
    Alert.alert(
      'Xác nhận xóa',
      'Bạn có chắc chắn muốn xóa giao dịch này?',
      [
        { text: 'Hủy', style: 'cancel' },
        { 
          text: 'Xóa', 
          style: 'destructive',
          onPress: async () => {
            const success = await transactionService.deleteTransaction(transactionId);
            if (success) {
              await loadData();
              Alert.alert('Thành công', 'Đã xóa giao dịch');
            } else {
              Alert.alert('Lỗi', 'Không thể xóa giao dịch');
            }
          }
        },
      ]
    );
  };

  const handleClearAll = () => {
    Alert.alert(
      'Xác nhận xóa tất cả',
      'Bạn có chắc chắn muốn xóa tất cả giao dịch?',
      [
        { text: 'Hủy', style: 'cancel' },
        { 
          text: 'Xóa tất cả', 
          style: 'destructive',
          onPress: async () => {
            const success = await transactionService.clearAllTransactions();
            if (success) {
              await loadData();
              Alert.alert('Thành công', 'Đã xóa tất cả giao dịch');
            } else {
              Alert.alert('Lỗi', 'Không thể xóa giao dịch');
            }
          }
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ThemedView style={styles.container}>
        <View style={styles.header}>
          <ThemedText style={styles.headerTitle}>Lịch sử giao dịch</ThemedText>
          {transactions.length > 0 && (
            <TouchableOpacity
              style={[
                styles.clearButton,
                { backgroundColor: Colors[colorScheme].tint }
              ]}
              onPress={handleClearAll}
            >
              <Text style={styles.clearButtonText}>Xóa tất cả</Text>
            </TouchableOpacity>
          )}
        </View>

        <TransactionStats stats={stats} />

        <TransactionHistory
          transactions={transactions}
          onTransactionPress={handleTransactionPress}
        />

        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
        />
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
}); 