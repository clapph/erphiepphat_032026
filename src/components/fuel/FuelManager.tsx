import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { Search, Upload, Calendar, Droplets, Gauge, ChevronLeft, ChevronRight, FileSpreadsheet } from 'lucide-react';
import { importFuelLogs } from '../../services/fuelActions';
import { mockData } from '../../lib/mockData';

const PAGE_SIZE = 20;

// Mock data
const MOCK_LOGS = mockData.fuel_records.map(r => ({
  id: r.id,
  ngay_log: r.date,
  trucks: { license_plate: mockData.trucks.find(t => t.id === r.truck_id)?.license_plate },
  trailers: null, // Simplified for mock
  km_trong_ngay: r.km_driven,
  lit_dau: r.liters,
  odo_tich_luy_xe: r.current_odo
}));

export default function FuelManager() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  
  // Filters
  const [searchPlate, setSearchPlate] = useState('');
  const [debouncedPlate, setDebouncedPlate] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  
  const [useMock, setUseMock] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importing, setImporting] = useState(false);

  // Debounce Search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedPlate(searchPlate);
      setPage(0);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchPlate]);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const from = page * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;

      // Query join với trucks và trailers để lấy biển số
      let query = supabase
        .from('daily_fuel_odo_logs')
        .select(`
          id, ngay_log, lit_dau, km_trong_ngay, odo_tich_luy_xe,
          trucks!inner(license_plate),
          trailers(trailer_number)
        `, { count: 'exact' });

      // Filters
      if (debouncedPlate) {
        // Lọc theo biển số đầu kéo
        query = query.ilike('trucks.license_plate', `%${debouncedPlate}%`);
      }
      if (dateFrom) {
        query = query.gte('ngay_log', dateFrom);
      }
      if (dateTo) {
        query = query.lte('ngay_log', dateTo);
      }

      const { data, count, error } = await query
        .order('ngay_log', { ascending: false })
        .range(from, to);

      if (error) throw error;

      setLogs(data || []);
      if (count !== null) setTotalCount(count);
      setUseMock(false);
    } catch (error) {
      console.error('Lỗi tải danh sách nhiên liệu:', error);
      // Fallback Mock Data
      let filtered = MOCK_LOGS;
      if (debouncedPlate) {
        filtered = filtered.filter(l => l.trucks.license_plate.includes(debouncedPlate));
      }
      if (dateFrom) {
        filtered = filtered.filter(l => l.ngay_log >= dateFrom);
      }
      if (dateTo) {
        filtered = filtered.filter(l => l.ngay_log <= dateTo);
      }
      setTotalCount(filtered.length);
      setLogs(filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE));
      setUseMock(true);
    } finally {
      setLoading(false);
    }
  }, [page, debouncedPlate, dateFrom, dateTo]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  // Giả lập xử lý file CSV
  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    try {
      // Trong thực tế, bạn sẽ dùng thư viện như 'papaparse' hoặc 'xlsx' để đọc file
      // Ở đây ta giả lập data đọc được từ file
      const mockParsedData = [
        { ngay_log: new Date().toISOString().split('T')[0], license_plate: '51C-10000', lit_dau: 85, km_trong_ngay: 250 },
        { ngay_log: new Date().toISOString().split('T')[0], license_plate: '51C-10001', lit_dau: 120, km_trong_ngay: 380 },
      ];

      // Gọi Server Action
      // const mockCompanyId = '00000000-0000-0000-0000-000000000001';
      // const result = await importFuelLogs(mockCompanyId, mockParsedData);
      
      // Giả lập delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      alert('Import thành công (Giả lập)! Hệ thống đã tự động khớp Rơ-moóc và cộng dồn ODO.');
      setIsImportModalOpen(false);
      fetchLogs();
    } catch (error: any) {
      alert('Lỗi import: ' + error.message);
    } finally {
      setImporting(false);
      if (e.target) e.target.value = ''; // Reset input
    }
  };

  const totalPages = Math.ceil(totalCount / PAGE_SIZE) || 1;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-full">
      {/* Header & Filters */}
      <div className="p-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          {/* Search Biển số */}
          <div className="relative w-full sm:w-64">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              placeholder="Tìm biển số xe..."
              value={searchPlate}
              onChange={(e) => setSearchPlate(e.target.value)}
            />
          </div>
          
          {/* Lọc theo ngày */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <input
              type="date"
              className="border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none w-full sm:w-auto"
              value={dateFrom}
              onChange={(e) => { setDateFrom(e.target.value); setPage(0); }}
            />
            <span className="text-slate-500">-</span>
            <input
              type="date"
              className="border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none w-full sm:w-auto"
              value={dateTo}
              onChange={(e) => { setDateTo(e.target.value); setPage(0); }}
            />
          </div>
        </div>

        <button 
          onClick={() => setIsImportModalOpen(true)}
          className="inline-flex items-center justify-center px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 transition-colors shrink-0"
        >
          <Upload className="w-4 h-4 mr-2" />
          Import CSV/Excel
        </button>
      </div>

      {/* Data Table */}
      <div className="overflow-x-auto flex-1">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-5 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Ngày</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Đầu kéo</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Rơ-moóc (Tự động)</th>
              <th className="px-5 py-3 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">Số Km</th>
              <th className="px-5 py-3 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">Nhiên liệu (Lít)</th>
              <th className="px-5 py-3 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">Tiêu thụ (L/100km)</th>
              <th className="px-5 py-3 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">ODO Tích lũy</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {loading ? (
              <tr><td colSpan={7} className="px-5 py-8 text-center text-sm text-slate-500">Đang tải dữ liệu...</td></tr>
            ) : logs.length === 0 ? (
              <tr><td colSpan={7} className="px-5 py-8 text-center text-sm text-slate-500">Không tìm thấy dữ liệu</td></tr>
            ) : (
              logs.map((log) => {
                // Tính mức tiêu thụ Lít/100km
                const tieuThu = log.km_trong_ngay > 0 ? ((log.lit_dau / log.km_trong_ngay) * 100).toFixed(1) : '0.0';
                // Highlight nếu tiêu thụ quá cao (> 38L/100km)
                const isHighConsumption = parseFloat(tieuThu) > 38;

                return (
                  <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-4 text-sm text-slate-600 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      {new Date(log.ngay_log).toLocaleDateString('vi-VN')}
                    </td>
                    <td className="px-5 py-4 text-sm font-bold text-slate-900">
                      {log.trucks?.license_plate}
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-600">
                      {log.trailers?.trailer_number ? (
                        <span className="inline-flex items-center px-2 py-1 rounded bg-slate-100 text-slate-700 font-mono text-xs">
                          {log.trailers.trailer_number}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic text-xs">Chạy đầu không</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-sm text-right font-medium text-slate-700">
                      {log.km_trong_ngay.toLocaleString()}
                    </td>
                    <td className="px-5 py-4 text-sm text-right font-medium text-slate-700 flex items-center justify-end gap-1">
                      {log.lit_dau.toLocaleString()} <Droplets className="w-3 h-3 text-blue-500" />
                    </td>
                    <td className="px-5 py-4 text-sm text-right">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                        isHighConsumption ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {tieuThu}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm text-right text-slate-500 font-mono flex items-center justify-end gap-1">
                      {log.odo_tich_luy_xe?.toLocaleString()} <Gauge className="w-3 h-3" />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="p-4 border-t border-slate-200 flex items-center justify-between bg-slate-50 rounded-b-xl">
        <div className="text-sm text-slate-500">
          Hiển thị <span className="font-medium text-slate-900">{logs.length > 0 ? page * PAGE_SIZE + 1 : 0}</span> đến <span className="font-medium text-slate-900">{Math.min((page + 1) * PAGE_SIZE, totalCount)}</span> trong <span className="font-medium text-slate-900">{totalCount}</span> dòng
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

      {/* Import Modal */}
      {isImportModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-emerald-100 mb-4">
              <FileSpreadsheet className="w-6 h-6 text-emerald-600" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Import Dữ liệu Nhiên liệu</h3>
            <p className="text-sm text-slate-500 mb-6">
              Tải lên file Excel/CSV chứa dữ liệu ODO và Nhiên liệu. Hệ thống sẽ tự động tra cứu Rơ-moóc và cộng dồn ODO.
            </p>
            
            <div className="space-y-4">
              <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:bg-slate-50 transition-colors cursor-pointer relative">
                <input 
                  type="file" 
                  accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  onChange={handleImport}
                  disabled={importing}
                />
                <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <span className="text-sm font-medium text-indigo-600">Click để chọn file</span>
                <span className="text-sm text-slate-500"> hoặc kéo thả vào đây</span>
              </div>
            </div>

            <div className="mt-6 flex justify-end space-x-3">
              <button 
                onClick={() => setIsImportModalOpen(false)} 
                disabled={importing}
                className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg disabled:opacity-50"
              >
                Hủy
              </button>
              <button 
                disabled={importing}
                className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg disabled:opacity-50 flex items-center"
              >
                {importing ? 'Đang xử lý...' : 'Tải file mẫu'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
