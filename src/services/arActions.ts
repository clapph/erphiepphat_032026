import { supabase } from '../lib/supabase';

export async function createInvoice(companyId: string, data: any) {
  try {
    const { error } = await supabase.from('invoices').insert({
      ...data,
      company_id: companyId,
      status: 'UNPAID',
      paid_amount: 0
    });
    if (error) throw error;
    return { success: true };
  } catch (error: any) {
    console.error('Lỗi tạo hóa đơn:', error);
    return { success: false, error: error.message };
  }
}

export async function recordCustomerPayment(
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
}
