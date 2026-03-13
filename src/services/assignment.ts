import { SupabaseClient } from '@supabase/supabase-js';

/**
 * Lấy ID tài xế đang cầm xe tại một thời điểm bất kỳ (Point-in-Time)
 * @param supabase Supabase client instance
 * @param truckId ID của xe đầu kéo
 * @param targetDate Thời điểm cần kiểm tra (ISO string hoặc Date object)
 * @returns driver_id hoặc null nếu không ai cầm xe lúc đó
 */
export async function getDriverAtPointInTime(
  supabase: SupabaseClient,
  truckId: string, 
  targetDate: Date | string
): Promise<string | null> {
  const dateStr = typeof targetDate === 'string' ? targetDate : targetDate.toISOString();

  // Logic Point-in-Time:
  // Thời điểm targetDate phải nằm trong khoảng [tu_ngay, den_ngay]
  // Nếu den_ngay là NULL, nghĩa là lệnh phân công đó kéo dài đến hiện tại (vô cực)
  const { data, error } = await supabase
    .from('phan_cong_xe')
    .select('driver_id')
    .eq('truck_id', truckId)
    .lte('tu_ngay', dateStr) // tu_ngay <= targetDate
    .or(`den_ngay.gte.${dateStr},den_ngay.is.null`) // den_ngay >= targetDate HOẶC den_ngay IS NULL
    .order('tu_ngay', { ascending: false })
    .limit(1)
    .single();

  if (error) {
    // Mã PGRST116 của PostgREST nghĩa là không tìm thấy dòng nào (0 rows) khi dùng .single()
    if (error.code === 'PGRST116') return null;
    
    console.error('Lỗi khi truy vấn Point-in-Time:', error);
    throw error;
  }

  return data?.driver_id || null;
}
