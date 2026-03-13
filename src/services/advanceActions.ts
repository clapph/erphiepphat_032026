import { supabase } from '../lib/supabase';

// Lấy số dư nợ của tài xế (Tổng tạm ứng - Tổng đã hoàn)
export async function getDriverBalance(companyId: string, driverId: string) {
  try {
    // 1. Lấy tổng các khoản tạm ứng (OUT, category = Tạm ứng)
    const { data: advances, error: advError } = await supabase
      .from('financial_records')
      .select('amount, cleared_amount')
      .eq('company_id', companyId)
      .eq('driver_id', driverId)
      .eq('flow', 'OUT')
      .eq('category_id', 'cat-tam-ung'); // Giả sử ID danh mục tạm ứng

    if (advError) throw advError;

    const totalAdvance = advances.reduce((sum, item) => sum + Number(item.amount), 0);
    const totalCleared = advances.reduce((sum, item) => sum + Number(item.cleared_amount || 0), 0);
    const remainingBalance = totalAdvance - totalCleared;

    return { success: true, totalAdvance, totalCleared, remainingBalance };
  } catch (error: any) {
    console.error('Lỗi tính số dư tài xế:', error);
    return { success: false, error: error.message };
  }
}

// Thực hiện đối soát (cấn trừ) hóa đơn vào khoản tạm ứng
export async function reconcileAdvance(
  companyId: string,
  driverId: string,
  advanceId: string,
  expenses: { expenseId: string; amountToClear: number }[]
) {
  try {
    // 1. Lấy thông tin khoản tạm ứng hiện tại
    const { data: advance, error: advError } = await supabase
      .from('financial_records')
      .select('*')
      .eq('id', advanceId)
      .single();

    if (advError) throw advError;

    let currentCleared = Number(advance.cleared_amount || 0);
    const advanceTotal = Number(advance.amount);

    // 2. Tạo các bản ghi đối soát (advance_clearing)
    const clearingsToInsert = expenses.map(exp => {
      currentCleared += exp.amountToClear;
      return {
        company_id: companyId,
        driver_id: driverId,
        advance_id: advanceId,
        expense_id: exp.expenseId,
        amount_cleared: exp.amountToClear
      };
    });

    const { error: insertError } = await supabase
      .from('advance_clearing')
      .insert(clearingsToInsert);

    if (insertError) throw insertError;

    // 3. Cập nhật trạng thái của khoản tạm ứng
    let newStatus = 'PARTIAL';
    if (currentCleared >= advanceTotal) {
      newStatus = 'CLOSED';
      currentCleared = advanceTotal; // Đảm bảo không vượt quá
    }

    const { error: updateError } = await supabase
      .from('financial_records')
      .update({
        cleared_amount: currentCleared,
        clearing_status: newStatus
      })
      .eq('id', advanceId)
      .eq('company_id', companyId);

    if (updateError) throw updateError;

    // 4. Cập nhật trạng thái của các hóa đơn chi phí (đánh dấu đã được cấn trừ)
    // Giả sử ta cũng cập nhật clearing_status cho expense để không bị chọn lại
    const expenseIds = expenses.map(e => e.expenseId);
    const { error: updateExpError } = await supabase
      .from('financial_records')
      .update({ clearing_status: 'CLOSED' })
      .in('id', expenseIds)
      .eq('company_id', companyId);

    if (updateExpError) throw updateExpError;

    return { success: true, newStatus, currentCleared };
  } catch (error: any) {
    console.error('Lỗi đối soát tạm ứng:', error);
    return { success: false, error: error.message };
  }
}
