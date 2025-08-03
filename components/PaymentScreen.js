import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { Colors } from '../constants/Colors';
import { useColorScheme } from '../hooks/useColorScheme';
import { productService } from '../services/ProductService';
import { transactionService } from '../services/TransactionService';
import { vnpayService } from '../services/VNPayService';
import CartSummary from './CartSummary';
import DemoPaymentScreen from './DemoPaymentScreen';
import { ThemedText } from './ThemedText';
import { ThemedView } from './ThemedView';

export default function PaymentScreen() {
  const colorScheme = useColorScheme();
  const router = useRouter();
  const [showWebView, setShowWebView] = useState(false);
  const [showDemo, setShowDemo] = useState(false);
  const [paymentUrl, setPaymentUrl] = useState('');
  const [currentTransactionId, setCurrentTransactionId] = useState('');
  const [cartItems, setCartItems] = useState([]);
  const [cartTotal, setCartTotal] = useState(0);
  const [formData, setFormData] = useState({
    amount: '',
    orderInfo: '',
    orderType: 'billpayment',
    locale: 'vn',
  });

  // Kiểm tra params từ router và load giỏ hàng
  useEffect(() => {
    const params = router.params;
    if (params?.amount && params?.orderInfo) {
      setFormData({
        amount: params.amount,
        orderInfo: params.orderInfo,
        orderType: 'billpayment',
        locale: 'vn',
      });
    } else {
      // Nếu không có params, load thông tin từ giỏ hàng
      loadCartInfo();
    }
  }, [router.params]);

  const loadCartInfo = async () => {
    try {
      const [items, total] = await Promise.all([
        productService.getCart(),
        productService.getCartTotal(),
      ]);

      setCartItems(items);
      setCartTotal(total);

      if (items.length > 0) {
        const orderInfo = items.map(item => 
          `${item.product.name} x${item.quantity}`
        ).join(', ');

        setFormData({
          amount: total.toString(),
          orderInfo: orderInfo,
          orderType: 'billpayment',
          locale: 'vn',
        });
      }
    } catch (error) {
      console.error('Error loading cart info:', error);
    }
  };

  const generatePaymentUrl = async () => {
    if (!formData.amount || !formData.orderInfo) {
      Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ thông tin');
      return;
    }

    try {
      const amount = parseInt(formData.amount);
      if (isNaN(amount) || amount <= 0) {
        Alert.alert('Lỗi', 'Số tiền không hợp lệ');
        return;
      }

      const paymentRequest = {
        amount: amount,
        orderInfo: formData.orderInfo,
        orderType: formData.orderType,
        locale: formData.locale,
      };

      const result = await vnpayService.createPaymentUrl(paymentRequest);
      
      if (result.success && result.url) {
        // Lưu giao dịch mới với trạng thái pending
        const transaction = await transactionService.saveTransaction({
          amount: amount,
          orderInfo: formData.orderInfo,
          status: 'pending',
        });
        
        setCurrentTransactionId(transaction.id);
        setPaymentUrl(result.url);
        
        // Sử dụng demo nếu có lỗi với VNPAY
        if (result.url.includes('example.com')) {
          setShowDemo(true);
        } else {
          setShowWebView(true);
        }
      } else {
        // Fallback to demo
        setShowDemo(true);
      }
    } catch (error) {
      console.error('Error creating payment URL:', error);
      // Fallback to demo
      setShowDemo(true);
    }
  };

  const handleDemoSuccess = async () => {
    try {
      // Cập nhật trạng thái giao dịch thành công
      if (currentTransactionId) {
        await transactionService.updateTransactionStatus(
          currentTransactionId,
          'success',
          '00',
          'Giao dịch thành công (Demo)'
        );
      }

      // Xóa giỏ hàng sau khi thanh toán thành công
      await productService.clearCart();
      setCartItems([]);
      setCartTotal(0);
      
      setShowDemo(false);
      Alert.alert('Thành công', 'Thanh toán thành công! (Demo)');
    } catch (error) {
      console.error('Error handling demo success:', error);
    }
  };

  const handleDemoCancel = () => {
    setShowDemo(false);
  };

  const handleWebViewNavigationStateChange = async (navState) => {
    const { url } = navState;
    
    // Kiểm tra URL callback từ VNPAY
    if (url.includes('vnpay_return')) {
      const urlParams = new URLSearchParams(url.split('?')[1]);
      const queryParams = {};
      
      // Chuyển đổi URLSearchParams thành object
      for (const [key, value] of urlParams.entries()) {
        queryParams[key] = value;
      }
      
      // Xác thực callback
      const isValid = await vnpayService.verifyCallback(queryParams);
      
      if (isValid) {
        const result = vnpayService.getPaymentResult(queryParams);
        
        // Cập nhật trạng thái giao dịch
        if (currentTransactionId) {
          await transactionService.updateTransactionStatus(
            currentTransactionId,
            result.success ? 'success' : 'failed',
            result.responseCode,
            result.message
          );
        }
        
        if (result.success) {
          // Xóa giỏ hàng sau khi thanh toán thành công
          await productService.clearCart();
          setCartItems([]);
          setCartTotal(0);
          
          Alert.alert('Thành công', `${result.message}\nMã giao dịch: ${result.transactionId}\nSố tiền: ${result.amount?.toLocaleString('vi-VN')} VND`, [
            { text: 'OK', onPress: () => setShowWebView(false) }
          ]);
        } else {
          Alert.alert('Thất bại', `${result.message}\nMã lỗi: ${result.responseCode}`, [
            { text: 'OK', onPress: () => setShowWebView(false) }
          ]);
        }
      } else {
        // Cập nhật trạng thái giao dịch thành failed
        if (currentTransactionId) {
          await transactionService.updateTransactionStatus(
            currentTransactionId,
            'failed',
            '97',
            'Chữ ký không hợp lệ'
          );
        }
        
        Alert.alert('Lỗi', 'Chữ ký không hợp lệ!', [
          { text: 'OK', onPress: () => setShowWebView(false) }
        ]);
      }
    }
  };

  if (showWebView) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setShowWebView(false)}
          >
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Thanh toán VNPAY</Text>
        </View>
        <WebView
          source={{ uri: paymentUrl }}
          style={styles.webview}
          onNavigationStateChange={handleWebViewNavigationStateChange}
          javaScriptEnabled={true}
          domStorageEnabled={true}
        />
      </View>
    );
  }

  if (showDemo) {
    return (
      <DemoPaymentScreen
        amount={parseInt(formData.amount) || 0}
        orderInfo={formData.orderInfo}
        onSuccess={handleDemoSuccess}
        onCancel={handleDemoCancel}
      />
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <ThemedView style={styles.container}>
          <View style={styles.titleContainer}>
            <ThemedText style={styles.title}>Thanh toán VNPAY</ThemedText>
            <TouchableOpacity
              style={[
                styles.refreshButton,
                { backgroundColor: Colors[colorScheme].tint }
              ]}
              onPress={loadCartInfo}
            >
              <Text style={styles.refreshButtonText}>🔄</Text>
            </TouchableOpacity>
          </View>
          
          {/* Hiển thị thông tin giỏ hàng */}
          <CartSummary cartItems={cartItems} total={cartTotal} />
          
          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <ThemedText style={styles.label}>Số tiền (VND)</ThemedText>
              <TextInput
                style={[
                  styles.input,
                  { 
                    color: Colors[colorScheme].text,
                    borderColor: Colors[colorScheme].border,
                    backgroundColor: Colors[colorScheme].background
                  }
                ]}
                value={formData.amount}
                onChangeText={(text) => setFormData({...formData, amount: text})}
                placeholder="Nhập số tiền"
                placeholderTextColor={Colors[colorScheme].tabIconDefault}
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputGroup}>
              <ThemedText style={styles.label}>Nội dung thanh toán</ThemedText>
              <TextInput
                style={[
                  styles.input,
                  styles.textArea,
                  { 
                    color: Colors[colorScheme].text,
                    borderColor: Colors[colorScheme].border,
                    backgroundColor: Colors[colorScheme].background
                  }
                ]}
                value={formData.orderInfo}
                onChangeText={(text) => setFormData({...formData, orderInfo: text})}
                placeholder="Nhập nội dung thanh toán"
                placeholderTextColor={Colors[colorScheme].tabIconDefault}
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.inputGroup}>
              <ThemedText style={styles.label}>Loại giao dịch</ThemedText>
              <TextInput
                style={[
                  styles.input,
                  { 
                    color: Colors[colorScheme].text,
                    borderColor: Colors[colorScheme].border,
                    backgroundColor: Colors[colorScheme].background
                  }
                ]}
                value={formData.orderType}
                onChangeText={(text) => setFormData({...formData, orderType: text})}
                placeholder="Loại giao dịch"
                placeholderTextColor={Colors[colorScheme].tabIconDefault}
              />
            </View>

            <TouchableOpacity
              style={[
                styles.payButton,
                { backgroundColor: Colors[colorScheme].tint }
              ]}
              onPress={generatePaymentUrl}
              disabled={cartItems.length === 0}
            >
              <Text style={styles.payButtonText}>
                {cartItems.length === 0 ? 'Giỏ hàng trống' : 'Thanh toán'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.infoContainer}>
            <ThemedText style={styles.infoTitle}>Thông tin thanh toán:</ThemedText>
            <ThemedText style={styles.infoText}>• Sử dụng môi trường Demo</ThemedText>
            <ThemedText style={styles.infoText}>• TMN Code: DEMO (cho mục đích demo)</ThemedText>
            <ThemedText style={styles.infoText}>• Số tiền sẽ được nhân với 100</ThemedText>
            <ThemedText style={styles.infoText}>• Mã giao dịch được tạo tự động</ThemedText>
          </View>
        </ThemedView>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  closeButton: {
    padding: 10,
  },
  closeButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  webview: {
    flex: 1,
  },
  titleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    flex: 1,
  },
  refreshButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  refreshButtonText: {
    fontSize: 18,
  },
  form: {
    marginBottom: 30,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  payButton: {
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  payButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  infoContainer: {
    padding: 15,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  infoText: {
    fontSize: 14,
    marginBottom: 5,
    color: '#666',
  },
}); 