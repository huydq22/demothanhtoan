import React, { useState } from 'react';
import {
    Alert,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { Colors } from '../constants/Colors';
import { useColorScheme } from '../hooks/useColorScheme';
import { ThemedText } from './ThemedText';
import { ThemedView } from './ThemedView';

export default function DemoPaymentScreen({ 
  amount, 
  orderInfo, 
  onSuccess, 
  onCancel 
}) {
  const colorScheme = useColorScheme();
  const [processing, setProcessing] = useState(false);

  const handlePayment = async () => {
    setProcessing(true);
    
    // Simulate payment processing
    setTimeout(() => {
      setProcessing(false);
      Alert.alert(
        'Thanh toán thành công',
        `Đã thanh toán thành công ${amount.toLocaleString('vi-VN')} VND\nNội dung: ${orderInfo}`,
        [
          {
            text: 'OK',
            onPress: onSuccess
          }
        ]
      );
    }, 2000);
  };

  const handleCancel = () => {
    Alert.alert(
      'Hủy thanh toán',
      'Bạn có chắc chắn muốn hủy thanh toán?',
      [
        { text: 'Tiếp tục thanh toán', style: 'cancel' },
        { text: 'Hủy', style: 'destructive', onPress: onCancel }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <ThemedView style={styles.content}>
        <ThemedText style={styles.title}>Demo Thanh toán</ThemedText>
        
        <View style={[
          styles.paymentInfo,
          { 
            backgroundColor: Colors[colorScheme].background,
            borderColor: Colors[colorScheme].border 
          }
        ]}>
          <ThemedText style={styles.infoTitle}>Thông tin thanh toán</ThemedText>
          <ThemedText style={styles.amount}>
            Số tiền: {amount.toLocaleString('vi-VN')} VND
          </ThemedText>
          <ThemedText style={styles.orderInfo}>
            Nội dung: {orderInfo}
          </ThemedText>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[
              styles.payButton,
              { backgroundColor: Colors[colorScheme].tint },
              processing && styles.disabledButton
            ]}
            onPress={handlePayment}
            disabled={processing}
          >
            <Text style={styles.payButtonText}>
              {processing ? 'Đang xử lý...' : 'Thanh toán'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.cancelButton,
              { borderColor: Colors[colorScheme].border }
            ]}
            onPress={handleCancel}
            disabled={processing}
          >
            <Text style={styles.cancelButtonText}>Hủy</Text>
          </TouchableOpacity>
        </View>

        <View style={[
          styles.note,
          { backgroundColor: Colors[colorScheme].background }
        ]}>
          <ThemedText style={styles.noteText}>
            Đây là trang demo thanh toán. Trong thực tế, bạn sẽ được chuyển đến cổng thanh toán VNPAY.
          </ThemedText>
        </View>
      </ThemedView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
  },
  paymentInfo: {
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 30,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  amount: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  orderInfo: {
    fontSize: 16,
    opacity: 0.8,
  },
  buttonContainer: {
    gap: 15,
  },
  payButton: {
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  payButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  cancelButton: {
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.6,
  },
  note: {
    padding: 15,
    borderRadius: 8,
    marginTop: 20,
  },
  noteText: {
    fontSize: 14,
    opacity: 0.7,
    textAlign: 'center',
  },
}); 