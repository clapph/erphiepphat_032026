import { supabase } from '../lib/supabase';

export type BankRawRow = {
  ngay_gd: string;
  no: number;
  co: number;
  noi_dung: string;
};

/**
 * SERVER ACTION: Import dữ liệu sao kê ngân hàng thô
 */
export async function importBankData(companyId: string, accountId: string, rows: BankRawRow[]) {
  try {
    const validLogs = rows.map(row => ({
      company_id: companyId,
      account_id: accountId,
      ngay_gd: row.ngay_gd,
      no: row.no,
      co: row.co,
      noi_dung: row.noi_dung,
      is_processed: false
    }));

    const { error } = await supabase
      .from('bank_raw_imports')
      .insert(validLogs);

    if (error) throw error;
    return { success: true, message: `Đã import ${validLogs.length} dòng sao kê.` };
  } catch (error: any) {
    console.error('Lỗi import sao kê:', error);
    return { success: false, error: error.message };
  }
}

/**
 * SERVER ACTION: Xử lý đối soát 1 dòng sao kê (Gọi RPC)
 */
export async function processTransaction(params: {
  companyId: string;
  rawId: string;
  accountId: string;
  categoryId?: string;
  truckId?: string;
  driverId?: string;
  amount: number;
  type: 'IN' | 'OUT';
  transactionDate: string;
  description: string;
  isInternal: boolean;
  destAccountId?: string;
}) {
  try {
    const { error } = await supabase.rpc('process_bank_transaction', {
      p_company_id: params.companyId,
      p_raw_id: params.rawId,
      p_account_id: params.accountId,
      p_category_id: params.categoryId || null,
      p_truck_id: params.truckId || null,
      p_driver_id: params.driverId || null,
      p_amount: params.amount,
      p_type: params.type,
      p_transaction_date: params.transactionDate,
      p_description: params.description,
      p_is_internal: params.isInternal,
      p_dest_account_id: params.destAccountId || null
    });

    if (error) throw error;
    return { success: true };
  } catch (error: any) {
    console.error('Lỗi đối soát:', error);
    return { success: false, error: error.message };
  }
}

/**
 * SERVER ACTION: Chuyển tiền nội bộ thủ công
 */
export async function createInternalTransfer(params: {
  companyId: string;
  sourceAccountId: string;
  destAccountId: string;
  amount: number;
  transactionDate: string;
  description: string;
}) {
  try {
    const { error } = await supabase.rpc('create_internal_transfer', {
      p_company_id: params.companyId,
      p_source_account_id: params.sourceAccountId,
      p_dest_account_id: params.destAccountId,
      p_amount: params.amount,
      p_transaction_date: params.transactionDate,
      p_description: params.description
    });

    if (error) throw error;
    return { success: true };
  } catch (error: any) {
    console.error('Lỗi chuyển nội bộ:', error);
    return { success: false, error: error.message };
  }
}
