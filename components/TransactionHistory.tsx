import React from 'react';
import {
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { Colors } from '../constants/Colors';
import { useColorScheme } from '../hooks/useColorScheme';
import { ThemedText } from './ThemedText';

interface Transaction {
  id: string;
  amount: number;
  orderInfo: string;
  status: 'success' | 'failed' | 'pending';
  date: string;
  transactionId?: string;
}

interface TransactionHistoryProps {
  transactions: Transaction[];
  onTransactionPress?: (transaction: Transaction) => void;
}

export default function TransactionHistory({ 
  transactions, 
  onTransactionPress 
}: TransactionHistoryProps) {
  const colorScheme = useColorScheme();

  const getStatusColor = (status: Transaction['status']) => {
    switch (status) {
      case 'success':
        return '#4CAF50';
      case 'failed':
        return '#F44336';
      case 'pending':
        return '#FF9800';
      default:
        return Colors[colorScheme].text;
    }
  };

  const getStatusText = (status: Transaction['status']) => {
    switch (status) {
      case 'success':
        return 'Thành công';
      case 'failed':
        return 'Thất bại';
      case 'pending':
        return 'Đang xử lý';
      default:
        return 'Không xác định';
    }
  };

  const renderTransaction = ({ item }: { item: Transaction }) => (
    <TouchableOpacity
      style={[
        styles.transactionItem,
        { 
          backgroundColor: Colors[colorScheme].background,
          borderColor: Colors[colorScheme].border 
        }
      ]}
      onPress={() => onTransactionPress?.(item)}
    >
      <View style={styles.transactionHeader}>
        <ThemedText style={styles.transactionId}>
          {item.transactionId || item.id}
        </ThemedText>
        <Text style={[
          styles.status,
          { color: getStatusColor(item.status) }
        ]}>
          {getStatusText(item.status)}
        </Text>
      </View>
      
      <ThemedText style={styles.orderInfo}>
        {item.orderInfo}
      </ThemedText>
      
      <View style={styles.transactionFooter}>
        <ThemedText style={styles.amount}>
          {item.amount.toLocaleString('vi-VN')} VND
        </ThemedText>
        <ThemedText style={styles.date}>
          {new Date(item.date).toLocaleDateString('vi-VN')}
        </ThemedText>
      </View>
    </TouchableOpacity>
  );

  if (transactions.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <ThemedText style={styles.emptyText}>
          Chưa có giao dịch nào
        </ThemedText>
      </View>
    );
  }

  return (
    <FlatList
      data={transactions}
      renderItem={renderTransaction}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  transactionItem: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 12,
  },
  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  transactionId: {
    fontSize: 14,
    fontWeight: '600',
  },
  status: {
    fontSize: 12,
    fontWeight: '600',
  },
  orderInfo: {
    fontSize: 14,
    marginBottom: 8,
  },
  transactionFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  amount: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  date: {
    fontSize: 12,
    opacity: 0.7,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 16,
    opacity: 0.7,
  },
}); 