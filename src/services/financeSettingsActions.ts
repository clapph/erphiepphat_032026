import { supabase } from '../lib/supabase';

export async function getFinanceCategories(companyId: string) {
  try {
    const [typesRes, catsRes] = await Promise.all([
      supabase.from('transaction_types').select('*').eq('company_id', companyId).order('created_at'),
      supabase.from('expense_categories').select('*').eq('company_id', companyId).order('name')
    ]);

    if (typesRes.error) throw typesRes.error;
    if (catsRes.error) throw catsRes.error;

    return { success: true, transactionTypes: typesRes.data, expenseCategories: catsRes.data };
  } catch (error: any) {
    console.error('Lỗi lấy danh mục tài chính:', error);
    return { success: false, error: error.message };
  }
}

export async function updateFinanceCategory(companyId: string, id: string | null, data: any) {
  try {
    if (id) {
      const { error } = await supabase.from('expense_categories').update(data).eq('id', id).eq('company_id', companyId);
      if (error) throw error;
    } else {
      const { error } = await supabase.from('expense_categories').insert({ ...data, company_id: companyId });
      if (error) throw error;
    }
    return { success: true };
  } catch (error: any) {
    console.error('Lỗi cập nhật danh mục:', error);
    return { success: false, error: error.message };
  }
}

export async function deleteFinanceCategory(companyId: string, id: string) {
  try {
    // Kiểm tra xem có giao dịch nào dùng category này chưa
    const { count, error: checkError } = await supabase
      .from('financial_records')
      .select('*', { count: 'exact', head: true })
      .eq('category_id', id)
      .eq('company_id', companyId);

    if (checkError) throw checkError;

    if (count && count > 0) {
      return { success: false, error: 'Không thể xóa danh mục đã phát sinh giao dịch.' };
    }

    const { error } = await supabase.from('expense_categories').delete().eq('id', id).eq('company_id', companyId);
    if (error) throw error;

    return { success: true };
  } catch (error: any) {
    console.error('Lỗi xóa danh mục:', error);
    return { success: false, error: error.message };
  }
}
