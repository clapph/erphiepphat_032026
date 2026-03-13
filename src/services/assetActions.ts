import { supabase } from '../lib/supabase';

/**
 * SERVER ACTION (Mô phỏng Next.js Server Action)
 * Cập nhật trạng thái của xe đầu kéo (VD: Đang hoạt động -> Bảo dưỡng)
 * 
 * Trong Next.js 14, hàm này sẽ có 'use server' ở đầu file.
 */
export async function updateTruckStatus(companyId: string, truckId: string, newStatus: 'active' | 'maintenance' | 'inactive') {
  try {
    // 1. Kiểm tra quyền (RBAC) - Trong thực tế Server Action sẽ lấy session từ cookies()
    // const cookieStore = cookies();
    // const supabase = createServerActionClient({ cookies: () => cookieStore });
    // const { data: { user } } = await supabase.auth.getUser();
    // const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
    // if (profile.role !== 'ADMIN' && profile.role !== 'STAFF') throw new Error('Unauthorized');

    // 2. Thực hiện cập nhật
    const { error } = await supabase
      .from('trucks')
      .update({ 
        status: newStatus,
        updated_at: new Date().toISOString()
      })
      .eq('id', truckId)
      .eq('company_id', companyId);

    if (error) throw error;

    // 3. Revalidate cache trong Next.js (Mô phỏng)
    // revalidatePath('/(manage)/assets/trucks');
    
    return { success: true };
  } catch (error: any) {
    console.error('Lỗi cập nhật trạng thái xe:', error);
    return { success: false, error: error.message };
  }
}

/**
 * SERVER ACTION: Tạo tài xế mới (Phase 1: Không cần login ngay)
 * 
 * Logic Tách biệt: Tài xế chỉ là 1 record trong bảng profiles. 
 * Họ chưa cần có tài khoản auth.users thực sự cho đến Phase 2 (khi họ dùng App Tài xế).
 * Tạm thời ta có thể tạo 1 UUID giả hoặc dùng 1 bảng `drivers` riêng nếu muốn tách biệt hoàn toàn khỏi auth.
 * Ở đây ta tạo trực tiếp vào profiles với id tự sinh (hoặc dùng RPC bypass foreign key nếu cần).
 */
export async function createDriverProfile(companyId: string, data: { full_name: string, phone: string, license_number: string }) {
  // Trong thực tế, nếu profiles.id tham chiếu auth.users(id), ta phải tạo user qua Supabase Admin Auth API trước.
  // Hoặc thiết kế bảng `drivers` riêng biệt không phụ thuộc auth.users cho Phase 1.
  console.log('Tạo tài xế:', data);
  return { success: true };
}
