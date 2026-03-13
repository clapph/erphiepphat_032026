import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { Search, Plus, Edit2, Wrench, CheckCircle, XCircle, ChevronLeft, ChevronRight, AlertTriangle, ShieldAlert } from 'lucide-react';
import { mockData } from '../../lib/mockData';

const PAGE_SIZE = 20;

// Helper to calculate warnings on the frontend for mock data
const checkWarnings = (trailer: any) => {
  const today = new Date();
  let isRegWarning = false;
  let isMaintWarning = false;
  let maintReason = '';

  // 1. Cảnh báo đăng kiểm (<= 7 ngày)
  if (trailer.registration_expiry) {
    const expDate = new Date(trailer.registration_expiry);
    const diffDays = Math.ceil((expDate.getTime() - today.getTime()) / (1000 * 3600 * 24));
    if (diffDays <= 7) isRegWarning = true;
  }

  // 2. Cảnh báo bảo dưỡng: Trường hợp nào đến trước
  const dayNorm = trailer.maintenance_day_interval || 180;
  const kmNorm = trailer.maintenance_km_interval || 10000;
  
  let daysSinceMaint = 0;
  if (trailer.last_maintenance_date) {
    const lastMaint = new Date(trailer.last_maintenance_date);
    daysSinceMaint = Math.ceil((today.getTime() - lastMaint.getTime()) / (1000 * 3600 * 24));
  }

  let kmSinceMaint = 0;
  if (trailer.current_km !== undefined && trailer.last_maintenance_km !== undefined) {
    kmSinceMaint = trailer.current_km - trailer.last_maintenance_km;
  }

  // Logic: Nếu số ngày vượt định mức HOẶC số Km vượt định mức -> Cảnh báo
  if (daysSinceMaint >= dayNorm) {
    isMaintWarning = true;
    maintReason = `Quá hạn ${daysSinceMaint - dayNorm} ngày`;
  } else if (kmSinceMaint >= kmNorm) {
    isMaintWarning = true;
    maintReason = `Vượt ${kmSinceMaint - kmNorm} km`;
  } else if (daysSinceMaint >= dayNorm - 7) {
    isMaintWarning = true;
    maintReason = `Sắp đến hạn (còn ${dayNorm - daysSinceMaint} ngày)`;
  } else if (kmSinceMaint >= kmNorm - 500) {
    isMaintWarning = true;
    maintReason = `Sắp đến hạn (còn ${kmNorm - kmSinceMaint} km)`;
  }

  return { isRegWarning, isMaintWarning, maintReason, kmSinceMaint, daysSinceMaint };
};

// Mock data
const MOCK_TRAILERS = mockData.trailers.map(t => ({
  ...t,
  trailer_number: t.license_plate
}));

export default function TrailersManager() {
  const [trailers, setTrailers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filterType, setFilterType] = useState('all'); // all, reg_warning, maint_warning
  const [useMock, setUseMock] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTrailer, setEditingTrailer] = useState<any>(null);

  // Debounce Search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setPage(0);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const fetchTrailers = useCallback(async () => {
    setLoading(true);
    try {
      const from = page * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;

      let query = supabase
        .from('trailers')
        .select('*', { count: 'exact' });

      if (debouncedSearch) {
        query = query.ilike('trailer_number', `%${debouncedSearch}%`);
      }

      // Server-side filtering for warnings
      if (filterType === 'reg_warning') {
        const next7Days = new Date();
        next7Days.setDate(next7Days.getDate() + 7);
        query = query.lte('registration_expiry', next7Days.toISOString());
      }

      const { data, count, error } = await query
        .order('created_at', { ascending: false })
        .range(from, to);

      if (error) throw error;

      setTrailers(data || []);
      if (count !== null) setTotalCount(count);
      setUseMock(false);
    } catch (error) {
      console.error('Lỗi tải danh sách rơ-moóc:', error);
      let filtered = MOCK_TRAILERS;
      if (debouncedSearch) {
        filtered = filtered.filter(t => t.trailer_number.includes(debouncedSearch));
      }
      if (filterType === 'reg_warning') {
        filtered = filtered.filter(t => checkWarnings(t).isRegWarning);
      } else if (filterType === 'maint_warning') {
        filtered = filtered.filter(t => checkWarnings(t).isMaintWarning);
      }
      setTotalCount(filtered.length);
      setTrailers(filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE));
      setUseMock(true);
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, filterType]);

  useEffect(() => {
    fetchTrailers();
  }, [fetchTrailers]);

  const totalPages = Math.ceil(totalCount / PAGE_SIZE) || 1;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-full">
      <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-80">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              placeholder="Tìm kiếm theo biển số mooc..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <select 
            className="border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            value={filterType}
            onChange={(e) => { setFilterType(e.target.value); setPage(0); }}
          >
            <option value="all">Tất cả rơ-moóc</option>
            <option value="reg_warning">Sắp hết đăng kiểm (≤ 7 ngày)</option>
            <option value="maint_warning">Đến hạn bảo dưỡng</option>
          </select>
        </div>
        <button 
          onClick={() => { setEditingTrailer(null); setIsModalOpen(true); }}
          className="inline-flex items-center justify-center px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shrink-0"
        >
          <Plus className="w-4 h-4 mr-2" />
          Thêm Rơ-moóc
        </button>
      </div>

      <div className="overflow-x-auto flex-1">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-5 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Biển số Mooc</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Trạng thái</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Đăng kiểm</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Bảo dưỡng</th>
              <th className="px-5 py-3 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">Thao tác</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {loading ? (
              <tr><td colSpan={5} className="px-5 py-8 text-center text-sm text-slate-500">Đang tải dữ liệu...</td></tr>
            ) : trailers.length === 0 ? (
              <tr><td colSpan={5} className="px-5 py-8 text-center text-sm text-slate-500">Không tìm thấy rơ-moóc nào</td></tr>
            ) : (
              trailers.map((trailer) => {
                const { isRegWarning, isMaintWarning, maintReason, kmSinceMaint, daysSinceMaint } = checkWarnings(trailer);
                
                return (
                  <tr key={trailer.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-4 text-sm font-bold text-slate-900">
                      {trailer.trailer_number}
                      <div className="text-xs text-slate-500 font-normal mt-0.5">Loại: {trailer.type}</div>
                    </td>
                    <td className="px-5 py-4 text-sm">
                      {trailer.status === 'active' ? (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                          <CheckCircle className="w-3 h-3 mr-1" /> Sẵn sàng
                        </span>
                      ) : trailer.status === 'maintenance' ? (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                          <Wrench className="w-3 h-3 mr-1" /> Bảo dưỡng
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                          <XCircle className="w-3 h-3 mr-1" /> Ngưng HĐ
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-sm">
                      {trailer.registration_expiry ? (
                        <div className="flex items-center gap-2">
                          <div className="flex flex-col">
                            <span className={isRegWarning ? 'text-red-600 font-medium' : 'text-slate-600'}>
                              {new Date(trailer.registration_expiry).toLocaleDateString('vi-VN')}
                            </span>
                            <span className="text-xs text-slate-400">Sổ: {trailer.registration_number || 'N/A'}</span>
                          </div>
                          {isRegWarning && <ShieldAlert className="w-4 h-4 text-red-500" title="Sắp hết hạn đăng kiểm" />}
                        </div>
                      ) : '-'}
                    </td>
                    <td className="px-5 py-4 text-sm">
                      <div className="flex items-start gap-2">
                        <div className="flex flex-col">
                          <span className={isMaintWarning ? 'text-red-600 font-medium' : 'text-slate-600'}>
                            {kmSinceMaint.toLocaleString()} km / {daysSinceMaint} ngày
                          </span>
                          <span className="text-xs text-slate-400">
                            Định mức: {trailer.maintenance_km_interval?.toLocaleString()} km / {trailer.maintenance_day_interval} ngày
                          </span>
                          {isMaintWarning && (
                            <span className="text-xs text-red-500 font-medium mt-0.5">{maintReason}</span>
                          )}
                        </div>
                        {isMaintWarning && <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5" title="Đến hạn bảo dưỡng" />}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm text-right">
                      <button 
                        onClick={() => { setEditingTrailer(trailer); setIsModalOpen(true); }}
                        className="text-slate-400 hover:text-slate-600"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="p-4 border-t border-slate-200 flex items-center justify-between bg-slate-50 rounded-b-xl">
        <div className="text-sm text-slate-500">
          Hiển thị <span className="font-medium text-slate-900">{trailers.length > 0 ? page * PAGE_SIZE + 1 : 0}</span> đến <span className="font-medium text-slate-900">{Math.min((page + 1) * PAGE_SIZE, totalCount)}</span> trong <span className="font-medium text-slate-900">{totalCount}</span> rơ-moóc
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

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h3 className="text-lg font-bold text-slate-900 mb-4">
              {editingTrailer ? 'Cập nhật Rơ-moóc' : 'Thêm Rơ-moóc mới'}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Biển số Mooc</label>
                <input type="text" defaultValue={editingTrailer?.trailer_number} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:border-indigo-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Loại rơ-moóc</label>
                <select defaultValue={editingTrailer?.type || ''} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:border-indigo-500">
                  <option value="">-- Chọn loại --</option>
                  <option value="Sàn">Sàn</option>
                  <option value="Xương">Xương</option>
                  <option value="Cổ cò">Cổ cò</option>
                </select>
              </div>
            </div>
            <div className="mt-6 flex justify-end space-x-3">
              <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg">Hủy</button>
              <button onClick={() => { setIsModalOpen(false); fetchTrailers(); }} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg">Lưu lại</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
