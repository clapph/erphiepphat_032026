import { supabase } from '../lib/supabase';

export type ImportRow = {
  ngay_log: string; // YYYY-MM-DD
  license_plate: string;
  lit_dau: number;
  km_trong_ngay: number;
  odo_tich_luy_xe?: number; // Tùy chọn
};

/**
 * SERVER ACTION: Xử lý Bulk Import dữ liệu Nhiên liệu & ODO
 */
export async function importFuelLogs(companyId: string, rows: ImportRow[]) {
  try {
    // 1. Lấy danh sách toàn bộ xe của công ty để map Biển số -> ID
    // Tối ưu: Lấy 1 lần thay vì query từng dòng
    const { data: trucks, error: truckError } = await supabase
      .from('trucks')
      .select('id, license_plate')
      .eq('company_id', companyId);

    if (truckError) throw truckError;

    const truckMap = new Map(trucks?.map(t => [t.license_plate.toUpperCase(), t.id]));

    // 2. Chuẩn bị dữ liệu để Bulk Insert
    const validLogs = [];
    const errors = [];

    for (const [index, row] of rows.entries()) {
      const truckId = truckMap.get(row.license_plate.toUpperCase());
      
      if (!truckId) {
        errors.push(`Dòng ${index + 1}: Không tìm thấy xe mang biển số ${row.license_plate}`);
        continue;
      }

      validLogs.push({
        company_id: companyId,
        truck_id: truckId,
        ngay_log: row.ngay_log,
        lit_dau: row.lit_dau,
        km_trong_ngay: row.km_trong_ngay,
        odo_tich_luy_xe: row.odo_tich_luy_xe || 0 // Nếu 0, Trigger DB sẽ tự tính
      });
    }

    if (validLogs.length === 0) {
      return { success: false, error: 'Không có dữ liệu hợp lệ để import.\n' + errors.join('\n') };
    }

    // 3. Thực hiện Bulk Insert
    // Lưu ý: Khi insert, Trigger `trg_process_daily_fuel_log` sẽ chạy cho TỪNG DÒNG
    // để tự động tìm trailer_id (Point-in-Time) và cộng dồn ODO.
    const { error: insertError } = await supabase
      .from('daily_fuel_odo_logs')
      .insert(validLogs);

    if (insertError) throw insertError;

    return { 
      success: true, 
      message: `Đã import thành công ${validLogs.length} dòng.`,
      errors: errors.length > 0 ? errors : undefined
    };

  } catch (error: any) {
    console.error('Lỗi import:', error);
    return { success: false, error: error.message };
  }
}
