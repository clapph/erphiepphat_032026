import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { Search, Plus, Edit2, CheckCircle, XCircle, ChevronLeft, ChevronRight, User, ShieldAlert, FileText } from 'lucide-react';
import DriverDocumentsModal from './DriverDocumentsModal';
import { mockData } from '../../lib/mockData';

const PAGE_SIZE = 20;

// Helper to calculate warnings on the frontend for mock data
const checkWarnings = (driver: any) => {
  const today = new Date();
  let isLicenseWarning = false;

  if (driver.driver_license_expiry_date) {
    const expDate = new Date(driver.driver_license_expiry_date);
    const diffDays = Math.ceil((expDate.getTime() - today.getTime()) / (1000 * 3600 * 24));
    if (diffDays <= 30) isLicenseWarning = true; // Cảnh báo trước 30 ngày cho bằng lái
  }

  return { isLicenseWarning };
};

// Mock data
const MOCK_DRIVERS = mockData.drivers;

export default function DriversManager() {
  const [drivers, setDrivers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filterType, setFilterType] = useState('all'); // all, license_warning
  const [useMock, setUseMock] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState<any>(null);
  const [selectedDriverForDocs, setSelectedDriverForDocs] = useState<any>(null);

  // Debounce Search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setPage(0);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const fetchDrivers = useCallback(async () => {
    setLoading(true);
    try {
      const from = page * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;

      let query = supabase
        .from('profiles')
        .select('*', { count: 'exact' })
        .eq('role', 'DRIVER'); // Chỉ lấy tài xế

      if (debouncedSearch) {
        query = query.ilike('full_name', `%${debouncedSearch}%`);
      }

      if (filterType === 'license_warning') {
        const next30Days = new Date();
        next30Days.setDate(next30Days.getDate() + 30);
        query = query.lte('driver_license_expiry_date', next30Days.toISOString());
      }

      const { data, count, error } = await query
        .order('created_at', { ascending: false })
        .range(from, to);

      if (error) throw error;

      setDrivers(data || []);
      if (count !== null) setTotalCount(count);
      setUseMock(false);
    } catch (error) {
      console.error('Lỗi tải danh sách tài xế:', error);
      let filtered = MOCK_DRIVERS;
      if (debouncedSearch) {
        filtered = filtered.filter(d => d.full_name.toLowerCase().includes(debouncedSearch.toLowerCase()));
      }
      if (filterType === 'license_warning') {
        filtered = filtered.filter(d => checkWarnings(d).isLicenseWarning);
      }
      setTotalCount(filtered.length);
      setDrivers(filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE));
      setUseMock(true);
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, filterType]);

  useEffect(() => {
    fetchDrivers();
  }, [fetchDrivers]);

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
              placeholder="Tìm kiếm theo tên tài xế..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <select 
            className="border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            value={filterType}
            onChange={(e) => { setFilterType(e.target.value); setPage(0); }}
          >
            <option value="all">Tất cả tài xế</option>
            <option value="license_warning">Sắp hết hạn GPLX (≤ 30 ngày)</option>
          </select>
        </div>
        <button 
          onClick={() => { setEditingDriver(null); setIsModalOpen(true); }}
          className="inline-flex items-center justify-center px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shrink-0"
        >
          <Plus className="w-4 h-4 mr-2" />
          Thêm Tài Xế
        </button>
      </div>

      <div className="overflow-x-auto flex-1">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-5 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Họ và tên</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Số điện thoại</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Bằng lái</th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Trạng thái</th>
              <th className="px-5 py-3 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">Thao tác</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {loading ? (
              <tr><td colSpan={5} className="px-5 py-8 text-center text-sm text-slate-500">Đang tải dữ liệu...</td></tr>
            ) : drivers.length === 0 ? (
              <tr><td colSpan={5} className="px-5 py-8 text-center text-sm text-slate-500">Không tìm thấy tài xế nào</td></tr>
            ) : (
              drivers.map((driver) => {
                const { isLicenseWarning } = checkWarnings(driver);
                
                return (
                  <tr key={driver.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-4 text-sm font-medium text-slate-900 flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                        <User className="w-4 h-4" />
                      </div>
                      {driver.full_name}
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-600">{driver.phone || '-'}</td>
                    <td className="px-5 py-4 text-sm">
                      <div className="flex flex-col">
                        <span className="font-mono text-slate-600">{driver.license_number || '-'}</span>
                        {driver.driver_license_expiry_date && (
                          <div className="flex items-center gap-1 mt-0.5">
                            <span className={`text-xs ${isLicenseWarning ? 'text-red-600 font-medium' : 'text-slate-400'}`}>
                              Hạn: {new Date(driver.driver_license_expiry_date).toLocaleDateString('vi-VN')}
                            </span>
                            {isLicenseWarning && <ShieldAlert className="w-3 h-3 text-red-500" title="Sắp hết hạn GPLX" />}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm">
                      {driver.is_active ? (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                          <CheckCircle className="w-3 h-3 mr-1" /> Đang làm việc
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                          <XCircle className="w-3 h-3 mr-1" /> Đã nghỉ
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-sm text-right space-x-3">
                      <button 
                        onClick={() => setSelectedDriverForDocs(driver)}
                        className="text-indigo-600 hover:text-indigo-900 font-medium"
                        title="Quản lý giấy tờ"
                      >
                        <FileText className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => { setEditingDriver(driver); setIsModalOpen(true); }}
                        className="text-slate-400 hover:text-slate-600"
                        title="Sửa"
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
          Hiển thị <span className="font-medium text-slate-900">{drivers.length > 0 ? page * PAGE_SIZE + 1 : 0}</span> đến <span className="font-medium text-slate-900">{Math.min((page + 1) * PAGE_SIZE, totalCount)}</span> trong <span className="font-medium text-slate-900">{totalCount}</span> tài xế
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
              {editingDriver ? 'Cập nhật Tài xế' : 'Thêm Tài xế mới'}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Họ và tên</label>
                <input type="text" defaultValue={editingDriver?.full_name} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:border-indigo-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Số điện thoại</label>
                  <input type="text" defaultValue={editingDriver?.phone} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:border-indigo-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Bằng lái</label>
                  <input type="text" defaultValue={editingDriver?.license_number} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:border-indigo-500" />
                </div>
              </div>
            </div>
            <div className="mt-6 flex justify-end space-x-3">
              <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg">Hủy</button>
              <button onClick={() => { setIsModalOpen(false); fetchDrivers(); }} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg">Lưu lại</button>
            </div>
          </div>
        </div>
      )}

      {selectedDriverForDocs && (
        <DriverDocumentsModal 
          driver={selectedDriverForDocs} 
          onClose={() => setSelectedDriverForDocs(null)} 
        />
      )}
    </div>
  );
}
