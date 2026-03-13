import { supabase } from '../../../lib/supabase';

export const financeService = {
  /**
   * Ghi nhận thanh toán công nợ khách hàng
   * @param companyId Lấy từ AuthContext
   * @param data Dữ liệu thanh toán
   */
  async recordCustomerPayment(
    companyId: string,
    invoiceId: string,
    amount: number,
    accountId: string,
    categoryId: string,
    typeId: string,
    date: string
  ) {
    try {
      const { error } = await supabase.rpc('record_customer_payment', {
        p_company_id: companyId,
        p_invoice_id: invoiceId,
        p_amount: amount,
        p_account_id: accountId,
        p_category_id: categoryId,
        p_type_id: typeId,
        p_transaction_date: date,
        p_description: `Thanh toán cho hóa đơn`
      });
      
      if (error) throw error;
      return { success: true };
    } catch (error: any) {
      console.error('Lỗi ghi nhận thanh toán:', error);
      return { success: false, error: error.message };
    }
  },

  /**
   * Lấy danh sách hóa đơn theo công ty
   * @param companyId Lấy từ AuthContext
   */
  async getInvoices(companyId: string) {
    try {
      const { data, error } = await supabase
        .from('invoices')
        .select('*')
        .eq('company_id', companyId)
        .order('created_at', { ascending: false });
        
      if (error) throw error;
      return { success: true, data };
    } catch (error: any) {
      console.error('Lỗi lấy danh sách hóa đơn:', error);
      return { success: false, error: error.message };
    }
  }
};
