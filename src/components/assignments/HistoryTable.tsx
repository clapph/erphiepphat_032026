import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { mockData } from '../../lib/mockData';

const PAGE_SIZE = 20;

// Mock data for preview when Supabase is not connected
const MOCK_DATA = mockData.assignments.map(a => ({
  id: a.id,
  driver_id: mockData.drivers.find(d => d.id === a.driver_id)?.full_name || a.driver_id,
  truck_id: mockData.trucks.find(t => t.id === a.truck_id)?.license_plate || a.truck_id,
  trailer_id: mockData.trailers.find(t => t.id === a.trailer_id)?.license_plate || a.trailer_id,
  tu_ngay: a.start_date,
  den_ngay: (a as any).end_date || null,
  ghi_chu: `Từ ${a.route_from} đến ${a.route_to}`
}));

export default function HistoryTable({ refreshTrigger }: { refreshTrigger: number }) {
  const [assignments, setAssignments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [useMock, setUseMock] = useState(false);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const from = page * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;

      const { data, count, error } = await supabase
        .from('phan_cong_xe')
        .select(`
          id, tu_ngay, den_ngay, ghi_chu,
          driver_id, truck_id, trailer_id
        `, { count: 'exact' })
        .order('tu_ngay', { ascending: false })
        .range(from, to);

      if (error) throw error;

      setAssignments(data || []);
      if (count !== null) setTotalCount(count);
      setUseMock(false);
    } catch (error) {
      console.error('Lỗi tải lịch sử (chuyển sang dùng Mock Data):', error);
      // Fallback to mock data for preview
      setAssignments(MOCK_DATA);
      setTotalCount(MOCK_DATA.length);
      setUseMock(true);
    } finally {
      setLoading(false);
    }
  }, [page, refreshTrigger]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const totalPages = Math.ceil(totalCount / PAGE_SIZE) || 1;

  return (
    <div className="flex flex-col h-full">
      {useMock && (
        <div className="mb-4 p-3 bg-amber-50 text-amber-800 text-sm rounded-lg border border-amber-200">
          <strong>Lưu ý:</strong> Đang hiển thị dữ liệu mẫu do chưa kết nối Supabase thật. Hãy cấu hình biến môi trường VITE_SUPABASE_URL.
        </div>
      )}
      
      <div className="overflow-x-auto flex-1 rounded-lg border border-slate-200">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Tài xế</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Đầu kéo</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Từ ngày</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Đến ngày</th>
              <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Trạng thái</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {loading ? (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-500">Đang tải dữ liệu...</td></tr>
            ) : assignments.length === 0 ? (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-500">Chưa có dữ liệu phân công</td></tr>
            ) : (
              assignments.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 text-sm text-slate-900 font-medium">
                    {row.driver_id}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-900 font-mono">
                    {row.truck_id}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600">
                    {new Date(row.tu_ngay).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' })}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600">
                    {row.den_ngay ? new Date(row.den_ngay).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' }) : '-'}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {row.den_ngay ? (
                      <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-700">
                        Đã chốt ca
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                        Đang chạy
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="text-sm text-slate-500">
          Hiển thị <span className="font-medium text-slate-900">{assignments.length > 0 ? page * PAGE_SIZE + 1 : 0}</span> đến <span className="font-medium text-slate-900">{Math.min((page + 1) * PAGE_SIZE, totalCount)}</span> trong <span className="font-medium text-slate-900">{totalCount}</span> kết quả
        </div>
        <div className="flex space-x-2">
          <button
            onClick={() => setPage(p => Math.max(0, p - 1))}
            disabled={page === 0 || loading}
            className="p-1.5 border border-slate-300 rounded-lg text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1 || loading}
            className="p-1.5 border border-slate-300 rounded-lg text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
