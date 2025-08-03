import AsyncStorage from '@react-native-async-storage/async-storage';

class TransactionService {
  constructor() {
    this.storageKey = 'transactions';
  }

  // Lưu giao dịch mới
  async saveTransaction(transactionData) {
    try {
      const transactions = await this.getTransactions();
      const newTransaction = {
        id: Date.now().toString(),
        amount: transactionData.amount,
        orderInfo: transactionData.orderInfo,
        status: transactionData.status || 'pending',
        responseCode: transactionData.responseCode || '',
        message: transactionData.message || '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      transactions.unshift(newTransaction);
      await AsyncStorage.setItem(this.storageKey, JSON.stringify(transactions));
      
      return newTransaction;
    } catch (error) {
      console.error('Error saving transaction:', error);
      throw error;
    }
  }

  // Lấy tất cả giao dịch
  async getTransactions() {
    try {
      const data = await AsyncStorage.getItem(this.storageKey);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting transactions:', error);
      return [];
    }
  }

  // Cập nhật trạng thái giao dịch
  async updateTransactionStatus(transactionId, status, responseCode, message) {
    try {
      const transactions = await this.getTransactions();
      const transactionIndex = transactions.findIndex(t => t.id === transactionId);
      
      if (transactionIndex !== -1) {
        transactions[transactionIndex] = {
          ...transactions[transactionIndex],
          status,
          responseCode,
          message,
          updatedAt: new Date().toISOString(),
        };
        
        await AsyncStorage.setItem(this.storageKey, JSON.stringify(transactions));
        return transactions[transactionIndex];
      }
      
      return null;
    } catch (error) {
      console.error('Error updating transaction status:', error);
      throw error;
    }
  }

  // Xóa giao dịch
  async deleteTransaction(transactionId) {
    try {
      const transactions = await this.getTransactions();
      const filteredTransactions = transactions.filter(t => t.id !== transactionId);
      await AsyncStorage.setItem(this.storageKey, JSON.stringify(filteredTransactions));
    } catch (error) {
      console.error('Error deleting transaction:', error);
      throw error;
    }
  }

  // Xóa tất cả giao dịch
  async clearTransactions() {
    try {
      await AsyncStorage.removeItem(this.storageKey);
    } catch (error) {
      console.error('Error clearing transactions:', error);
      throw error;
    }
  }

  // Lấy thống kê giao dịch
  async getTransactionStats() {
    try {
      const transactions = await this.getTransactions();
      
      const total = transactions.length;
      const successful = transactions.filter(t => t.status === 'success').length;
      const failed = transactions.filter(t => t.status === 'failed').length;
      const pending = transactions.filter(t => t.status === 'pending').length;
      
      const totalAmount = transactions
        .filter(t => t.status === 'success')
        .reduce((sum, t) => sum + (t.amount || 0), 0);
      
      return {
        total,
        successful,
        failed,
        pending,
        totalAmount,
      };
    } catch (error) {
      console.error('Error getting transaction stats:', error);
      return {
        total: 0,
        successful: 0,
        failed: 0,
        pending: 0,
        totalAmount: 0,
      };
    }
  }
}

// Tạo instance mặc định
export const transactionService = new TransactionService(); 