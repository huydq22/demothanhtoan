# Ứng dụng E-commerce với Thanh toán VNPAY

Ứng dụng React Native tích hợp hệ thống e-commerce với thanh toán VNPAY, bao gồm quản lý sản phẩm, giỏ hàng và lịch sử giao dịch.

## Tính năng chính

### 1. Quản lý sản phẩm
- Hiển thị danh sách sản phẩm với hình ảnh và thông tin chi tiết
- Tìm kiếm sản phẩm theo tên, mô tả, danh mục
- Lọc sản phẩm theo danh mục
- Thêm sản phẩm vào giỏ hàng

### 2. Giỏ hàng
- Quản lý sản phẩm trong giỏ hàng
- Cập nhật số lượng sản phẩm
- Xóa sản phẩm khỏi giỏ hàng
- Tính tổng tiền tự động
- Chuyển đến thanh toán

### 3. Thanh toán VNPAY
- Tích hợp cổng thanh toán VNPAY
- Hỗ trợ môi trường Sandbox cho testing
- Xác thực chữ ký bảo mật
- Xử lý callback từ VNPAY
- Lưu trữ lịch sử giao dịch

### 4. Lịch sử giao dịch
- Xem danh sách giao dịch đã thực hiện
- Thống kê giao dịch (tổng số, thành công, thất bại)
- Chi tiết từng giao dịch
- Xóa giao dịch

### 5. Dashboard
- Tổng quan về sản phẩm và giao dịch
- Thống kê giỏ hàng
- Nút hành động nhanh
- Thông tin ứng dụng

## Cấu trúc ứng dụng

### Tabs chính:
1. **Home** - Dashboard tổng quan
2. **Sản phẩm** - Danh sách và tìm kiếm sản phẩm
3. **Giỏ hàng** - Quản lý giỏ hàng
4. **Thanh toán** - Thanh toán VNPAY
5. **Lịch sử** - Lịch sử giao dịch

## Cấu hình

### 1. Thông tin VNPAY
Cập nhật thông tin trong `services/VNPayService.ts`:

```typescript
export const defaultVNPayConfig: VNPayConfig = {
  vnp_TmnCode: 'YOUR_TMN_CODE', // Thay bằng TMN_CODE thực tế
  vnp_HashSecret: 'YOUR_SECRET_KEY', // Thay bằng SECRET_KEY thực tế
  vnp_Url: 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html',
  vnp_ReturnUrl: 'https://your-domain.com/vnpay_return', // URL callback thực tế
};
```

### 2. Sản phẩm mẫu
Ứng dụng có sẵn 6 sản phẩm mẫu:
- iPhone 15 Pro (29,990,000 VND)
- MacBook Air M2 (25,990,000 VND)
- iPad Air 5 (18,990,000 VND)
- AirPods Pro 2 (6,990,000 VND)
- Apple Watch Series 9 (12,990,000 VND)
- iMac 24 inch (39,990,000 VND)

## Cài đặt và chạy

1. **Cài đặt dependencies:**
```bash
npm install
```

2. **Chạy ứng dụng:**
```bash
npm start
```

3. **Chạy trên thiết bị:**
```bash
npm run android
# hoặc
npm run ios
```

## Cấu trúc dự án

```
├── app/
│   └── (tabs)/
│       ├── _layout.tsx          # Layout tabs
│       ├── index.tsx            # Tab Home (Dashboard)
│       ├── products.tsx         # Tab Sản phẩm
│       ├── cart.tsx             # Tab Giỏ hàng
│       ├── payment.tsx          # Tab Thanh toán
│       └── history.tsx          # Tab Lịch sử
├── components/
│   ├── PaymentScreen.tsx        # Màn hình thanh toán
│   ├── ProductCard.tsx          # Card sản phẩm
│   ├── TransactionHistory.tsx   # Danh sách giao dịch
│   └── TransactionStats.tsx     # Thống kê giao dịch
├── services/
│   ├── VNPayService.ts          # Service xử lý VNPAY
│   ├── ProductService.ts        # Service quản lý sản phẩm
│   └── TransactionService.ts    # Service quản lý giao dịch
└── README_VNPAY.md
```

## Luồng hoạt động

### 1. Mua sắm
1. Vào tab "Sản phẩm"
2. Tìm kiếm/lọc sản phẩm
3. Thêm sản phẩm vào giỏ hàng
4. Vào tab "Giỏ hàng" để xem và chỉnh sửa
5. Nhấn "Thanh toán" để chuyển đến cổng VNPAY

### 2. Thanh toán
1. Từ giỏ hàng hoặc tab "Thanh toán"
2. Nhập thông tin thanh toán
3. Nhấn "Thanh toán" để mở WebView VNPAY
4. Thực hiện thanh toán trên cổng VNPAY
5. Nhận kết quả và lưu vào lịch sử

### 3. Theo dõi
1. Vào tab "Lịch sử" để xem giao dịch
2. Xem thống kê và chi tiết giao dịch
3. Xóa giao dịch nếu cần

## API và Services

### ProductService
```typescript
// Lấy danh sách sản phẩm
const products = await productService.getProducts();

// Thêm vào giỏ hàng
const success = await productService.addToCart(productId, quantity);

// Lấy giỏ hàng
const cart = await productService.getCart();

// Tính tổng tiền
const total = await productService.getCartTotal();
```

### VNPayService
```typescript
// Tạo URL thanh toán
const result = await vnpayService.createPaymentUrl({
  amount: 100000,
  orderInfo: 'Thanh toan don hang',
  orderType: 'billpayment',
  locale: 'vn',
});

// Xác thực callback
const isValid = await vnpayService.verifyCallback(queryParams);
```

### TransactionService
```typescript
// Lưu giao dịch
const transaction = await transactionService.saveTransaction({
  amount: 100000,
  orderInfo: 'Thanh toan don hang',
  status: 'pending',
});

// Lấy thống kê
const stats = await transactionService.getTransactionStats();
```

## Mã lỗi VNPAY
- `00`: Giao dịch thành công
- `07`: Giao dịch bị nghi ngờ
- `09`: Thẻ/Tài khoản bị khóa
- `10`: Chưa đăng ký Internet Banking
- `11`: Tài khoản bị khóa
- `12`: Tài khoản chưa đăng ký dịch vụ
- `13`: Sai mật khẩu xác thực
- `24`: Khách hàng hủy giao dịch
- `51`: Tài khoản không đủ số dư
- `65`: Vượt quá hạn mức
- `75`: Ngân hàng bảo trì
- `79`: Sai mật khẩu thanh toán
- `99`: Lỗi khác

## Lưu ý quan trọng

1. **Bảo mật**: Không commit thông tin TMN_CODE và SECRET_KEY thực tế vào git
2. **Testing**: Sử dụng môi trường Sandbox để test trước khi deploy production
3. **Callback URL**: Cần có server để xử lý callback từ VNPAY
4. **Chữ ký**: Luôn xác thực chữ ký để đảm bảo an toàn
5. **Dữ liệu**: Ứng dụng sử dụng AsyncStorage để lưu trữ local

## Troubleshooting

### Lỗi crypto module
```bash
npm install expo-crypto
```

### Lỗi WebView
```bash
npm install react-native-webview
```

### Lỗi AsyncStorage
```bash
npm install @react-native-async-storage/async-storage
```

## Liên hệ

Để được hỗ trợ tích hợp VNPAY:
- Email: support@vnpayment.vn
- Website: https://vnpayment.vn
- Documentation: https://sandbox.vnpayment.vn/apis/docs/huong-dan-thanh-toan 