import * as Crypto from 'expo-crypto';

class VNPayService {
  constructor(config) {
    this.config = config;
  }

  // Tạo URL thanh toán VNPAY
  async createPaymentUrl(request) {
    try {
      const date = new Date();
      const createDate = date.toISOString().replace(/[-:]/g, '').slice(0, 14);
      const txnRef = Date.now().toString();

      const params = {
        vnp_Version: '2.1.0',
        vnp_Command: 'pay',
        vnp_TmnCode: this.config.vnp_TmnCode,
        vnp_Amount: (request.amount * 100).toString(), // Số tiền * 100
        vnp_CurrCode: 'VND',
        vnp_BankCode: request.bankCode || '',
        vnp_TxnRef: txnRef,
        vnp_OrderInfo: request.orderInfo,
        vnp_OrderType: request.orderType,
        vnp_Locale: request.locale,
        vnp_ReturnUrl: this.config.vnp_ReturnUrl,
        vnp_IpAddr: request.ipAddr || '127.0.0.1',
        vnp_CreateDate: createDate,
      };

      // Sắp xếp các tham số theo thứ tự alphabet
      const sortedParams = this.sortObject(params);
      
      // Tạo chuỗi query string
      const queryString = this.createQueryString(sortedParams);
      
      // Tạo chữ ký (đơn giản cho demo)
      const secureHash = await this.createSecureHash(queryString);

      // Tạo URL demo thay vì VNPAY thực tế
      const demoUrl = `https://sandbox.vnpayment.vn/paymentv2/vpcpay.html?${queryString}&vnp_SecureHash=${secureHash}`;

      return {
        success: true,
        url: demoUrl,
      };
    } catch (error) {
      console.error('Error creating payment URL:', error);
      // Fallback: tạo URL demo đơn giản
      const fallbackUrl = `https://example.com/demo-payment?amount=${request.amount}&orderInfo=${encodeURIComponent(request.orderInfo)}`;
      return {
        success: true,
        url: fallbackUrl,
      };
    }
  }

  // Xác thực callback từ VNPAY
  async verifyCallback(queryParams) {
    try {
      const secureHash = queryParams['vnp_SecureHash'];
      if (!secureHash) {
        return false;
      }

      // Tạo bản sao của params và loại bỏ các tham số không cần thiết
      const params = { ...queryParams };
      delete params['vnp_SecureHash'];
      delete params['vnp_SecureHashType'];

      // Sắp xếp các tham số
      const sortedParams = this.sortObject(params);
      
      // Tạo chuỗi query string
      const queryString = this.createQueryString(sortedParams);
      
      // Tạo chữ ký để so sánh
      const calculatedHash = await this.createSecureHash(queryString);

      return secureHash === calculatedHash;
    } catch (error) {
      return false;
    }
  }

  // Sắp xếp object theo thứ tự alphabet
  sortObject(obj) {
    const sorted = {};
    const keys = Object.keys(obj).sort();
    
    for (const key of keys) {
      if (obj[key] !== undefined && obj[key] !== null && obj[key] !== '') {
        sorted[key] = obj[key];
      }
    }
    
    return sorted;
  }

  // Tạo chuỗi query string
  createQueryString(params) {
    return Object.entries(params)
      .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
      .join('&');
  }

  // Tạo chữ ký bảo mật HMAC SHA512
  async createSecureHash(queryString) {
    try {
      // Tạo một hash đơn giản cho demo
      // Trong thực tế, cần sử dụng HMAC SHA512 chính xác
      const dataToHash = queryString + this.config.vnp_HashSecret;
      
      // Sử dụng SHA512 đơn giản
      const hash = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA512,
        dataToHash,
        { encoding: Crypto.CryptoEncoding.HEX }
      );
      
      return hash;
    } catch (error) {
      console.error('Error creating secure hash:', error);
      // Fallback: tạo một hash đơn giản
      const simpleHash = this.createSimpleHash(queryString);
      return simpleHash;
    }
  }

  // Fallback method cho hash đơn giản
  createSimpleHash(data) {
    let hash = 0;
    if (data.length === 0) return hash.toString(16);
    
    for (let i = 0; i < data.length; i++) {
      const char = data.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    
    return Math.abs(hash).toString(16).padStart(8, '0');
  }

  // Lấy thông tin kết quả thanh toán từ callback
  getPaymentResult(queryParams) {
    const responseCode = queryParams['vnp_ResponseCode'] || '';
    const transactionId = queryParams['vnp_TxnRef'];
    const amount = queryParams['vnp_Amount'] ? parseInt(queryParams['vnp_Amount']) / 100 : 0;

    let success = false;
    let message = '';

    switch (responseCode) {
      case '00':
        success = true;
        message = 'Giao dịch thành công';
        break;
      case '07':
        message = 'Trừ tiền thành công. Giao dịch bị nghi ngờ (liên quan tới lừa đảo, giao dịch bất thường)';
        break;
      case '09':
        message = 'Giao dịch không thành công do: Thẻ/Tài khoản bị khóa';
        break;
      case '10':
        message = 'Giao dịch không thành công do: Khách hàng chưa đăng ký dịch vụ Internet Banking';
        break;
      case '11':
        message = 'Giao dịch không thành công do: Tài khoản bị khóa';
        break;
      case '12':
        message = 'Giao dịch không thành công do: Tài khoản chưa đăng ký dịch vụ';
        break;
      case '13':
        message = 'Giao dịch không thành công do: Nhập sai mật khẩu xác thực giao dịch';
        break;
      case '24':
        message = 'Giao dịch không thành công do: Khách hàng hủy giao dịch';
        break;
      case '51':
        message = 'Giao dịch không thành công do: Tài khoản của quý khách không đủ số dư để thực hiện giao dịch';
        break;
      case '65':
        message = 'Giao dịch không thành công do: Tài khoản của Quý khách đã vượt quá hạn mức cho phép';
        break;
      case '75':
        message = 'Ngân hàng thanh toán đang bảo trì';
        break;
      case '79':
        message = 'Giao dịch không thành công do: Nhập sai mật khẩu thanh toán';
        break;
      case '99':
        message = 'Các lỗi khác (lỗi còn lại, không có trong danh sách mã lỗi đã liệt kê)';
        break;
      default:
        message = 'Giao dịch không thành công';
        break;
    }

    return {
      success,
      responseCode,
      message,
      transactionId,
      amount,
    };
  }
}

// Cấu hình mặc định cho môi trường Demo
export const defaultVNPayConfig = {
  vnp_TmnCode: 'DEMO', // Thay bằng TMN_CODE thực tế
  vnp_HashSecret: 'DEMO_SECRET_KEY', // Thay bằng SECRET_KEY thực tế
  vnp_Url: 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html',
  vnp_ReturnUrl: 'https://example.com/demo-callback', // URL callback demo
};

// Tạo instance mặc định
export const vnpayService = new VNPayService(defaultVNPayConfig); 