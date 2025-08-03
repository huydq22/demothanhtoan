import React from 'react';
import {
    StyleSheet,
    View,
} from 'react-native';
import { Colors } from '../constants/Colors';
import { useColorScheme } from '../hooks/useColorScheme';
import { ThemedText } from './ThemedText';

interface TransactionStatsProps {
  stats: {
    total: number;
    successful: number;
    failed: number;
    pending: number;
    totalAmount: number;
  };
}

export default function TransactionStats({ stats }: TransactionStatsProps) {
  const colorScheme = useColorScheme();

  const StatCard = ({ title, value, color }: { title: string; value: string | number; color: string }) => (
    <View style={[
      styles.statCard,
      { 
        backgroundColor: Colors[colorScheme].background,
        borderColor: Colors[colorScheme].border 
      }
    ]}>
      <ThemedText style={[styles.statValue, { color }]}>
        {value}
      </ThemedText>
      <ThemedText style={styles.statTitle}>
        {title}
      </ThemedText>
    </View>
  );

  return (
    <View style={styles.container}>
      <ThemedText style={styles.title}>Thống kê giao dịch</ThemedText>
      
      <View style={styles.statsGrid}>
        <StatCard
          title="Tổng giao dịch"
          value={stats.total}
          color={Colors[colorScheme].text}
        />
        <StatCard
          title="Thành công"
          value={stats.successful}
          color="#4CAF50"
        />
        <StatCard
          title="Thất bại"
          value={stats.failed}
          color="#F44336"
        />
        <StatCard
          title="Đang xử lý"
          value={stats.pending}
          color="#FF9800"
        />
      </View>
      
      <View style={[
        styles.totalAmountCard,
        { 
          backgroundColor: Colors[colorScheme].background,
          borderColor: Colors[colorScheme].border 
        }
      ]}>
        <ThemedText style={styles.totalAmountTitle}>
          Tổng tiền thành công
        </ThemedText>
        <ThemedText style={[styles.totalAmountValue, { color: '#4CAF50' }]}>
          {stats.totalAmount.toLocaleString('vi-VN')} VND
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statCard: {
    width: '48%',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statTitle: {
    fontSize: 12,
    textAlign: 'center',
    opacity: 0.8,
  },
  totalAmountCard: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  totalAmountTitle: {
    fontSize: 14,
    marginBottom: 8,
    opacity: 0.8,
  },
  totalAmountValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
}); 