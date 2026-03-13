import React, { useState } from 'react';
import { User, DollarSign, CheckCircle, FileText, ArrowRight, Wallet, AlertCircle } from 'lucide-react';
import { mockData } from '../../lib/mockData';

// Mock Data
const mockDrivers = mockData.drivers.map(d => ({
  id: d.id,
  name: d.full_name,
  total_advance: mockData.advances.filter(a => a.driver_id === d.id).reduce((sum, a) => sum + a.amount, 0),
  total_cleared: mockData.advances.filter(a => a.driver_id === d.id && a.status === 'CLEARED').reduce((sum, a) => sum + a.amount, 0)
}));

const mockAdvances = mockData.advances.map(a => ({
  id: a.id,
  driver_id: a.driver_id,
  date: a.request_date,
  amount: a.amount,
  cleared_amount: a.status === 'CLEARED' ? a.amount : 0,
  status: a.status === 'CLEARED' ? 'CLOSED' : a.status === 'APPROVED' ? 'OPEN' : 'PARTIAL',
  description: a.reason
}));

const mockExpenses = mockData.transactions.filter(t => t.driver_id).map(t => ({
  id: t.id,
  driver_id: t.driver_id,
  date: t.transaction_date,
  amount: t.amount,
  category: mockData.expense_categories.find(c => c.id === t.category_id)?.name || 'Khác',
  description: t.description,
  status: 'OPEN' // Simplified for mock
}));

export default function DriverAdvances() {
  const [selectedDriver, setSelectedDriver] = useState<string | null>(null);
  const [isClearingModalOpen, setIsClearingModalOpen] = useState(false);
  const [selectedAdvance, setSelectedAdvance] = useState<any>(null);
  const [selectedExpenses, setSelectedExpenses] = useState<string[]>([]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  const currentDriverAdvances = mockAdvances.filter(a => a.driver_id === selectedDriver);
  const currentDriverExpenses = mockExpenses.filter(e => e.driver_id === selectedDriver && e.status === 'OPEN');

  const handleOpenClearing = (advance: any) => {
    setSelectedAdvance(advance);
    setSelectedExpenses([]);
    setIsClearingModalOpen(true);
  };

  const toggleExpenseSelection = (expenseId: string) => {
    setSelectedExpenses(prev => 
      prev.includes(expenseId) ? prev.filter(id => id !== expenseId) : [...prev, expenseId]
    );
  };

  const handleReconcile = () => {
    if (selectedExpenses.length === 0) {
      alert('Vui lòng chọn ít nhất 1 hóa đơn chi phí để cấn trừ.');
      return;
    }
    alert('Đã hoàn ứng thành công (Giả lập). Dữ liệu đã được ghi vào bảng advance_clearing.');
    setIsClearingModalOpen(false);
  };

  // Tính toán tổng quan
  const totalAdvancesAll = mockDrivers.reduce((sum, d) => sum + d.total_advance, 0);
  const totalClearedAll = mockDrivers.reduce((sum, d) => sum + d.total_cleared, 0);
  const totalPendingAll = totalAdvancesAll - totalClearedAll;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Quản lý Tạm ứng & Hoàn ứng Tài xế</h2>
          <p className="text-sm text-slate-500">Theo dõi số dư nợ và cấn trừ chứng từ chi phí với các khoản tạm ứng.</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-slate-500">Tổng tiền đã xuất (Tạm ứng)</h3>
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><Wallet className="w-5 h-5" /></div>
          </div>
          <div className="text-2xl font-bold text-slate-900">{formatCurrency(totalAdvancesAll)}</div>
        </div>
        
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-slate-500">Tổng chứng từ đã nộp (Hoàn ứng)</h3>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><CheckCircle className="w-5 h-5" /></div>
          </div>
          <div className="text-2xl font-bold text-emerald-600">{formatCurrency(totalClearedAll)}</div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-slate-500">Số tiền còn phải thu hồi</h3>
            <div className="p-2 bg-red-50 text-red-600 rounded-lg"><AlertCircle className="w-5 h-5" /></div>
          </div>
          <div className="text-2xl font-bold text-red-600">{formatCurrency(totalPendingAll)}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Danh sách Tài xế */}
        <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-[600px]">
          <div className="p-4 border-b border-slate-200 bg-slate-50">
            <h3 className="font-semibold text-slate-800 flex items-center">
              <User className="w-4 h-4 mr-2 text-indigo-600" />
              Số dư theo Tài xế
            </h3>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {mockDrivers.map(drv => {
              const pending = drv.total_advance - drv.total_cleared;
              return (
                <button
                  key={drv.id}
                  onClick={() => setSelectedDriver(drv.id)}
                  className={`w-full text-left p-4 hover:bg-slate-50 transition-colors ${selectedDriver === drv.id ? 'bg-indigo-50 border-l-4 border-indigo-600' : 'border-l-4 border-transparent'}`}
                >
                  <div className="font-medium text-slate-900 mb-1">{drv.name}</div>
                  <div className="text-sm flex justify-between mb-1">
                    <span className="text-slate-500">Đã nhận:</span>
                    <span className="font-medium text-slate-700">{formatCurrency(drv.total_advance)}</span>
                  </div>
                  <div className="text-sm flex justify-between">
                    <span className="text-slate-500">Còn nợ:</span>
                    <span className={`font-semibold ${pending > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                      {formatCurrency(pending)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Chi tiết các khoản Tạm ứng */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-[600px]">
          {selectedDriver ? (
            <>
              <div className="p-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
                <h3 className="font-semibold text-slate-800 flex items-center">
                  <FileText className="w-4 h-4 mr-2 text-indigo-600" />
                  Các khoản Tạm ứng của {mockDrivers.find(d => d.id === selectedDriver)?.name}
                </h3>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {currentDriverAdvances.length === 0 ? (
                  <div className="text-center py-8 text-slate-500">Tài xế này không có khoản tạm ứng nào.</div>
                ) : (
                  currentDriverAdvances.map(adv => {
                    const remaining = adv.amount - adv.cleared_amount;
                    return (
                      <div key={adv.id} className="border border-slate-200 rounded-xl p-4 hover:border-indigo-300 transition-colors">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <div className="font-bold text-slate-900 text-lg">{adv.description}</div>
                            <div className="text-sm text-slate-500 mt-1">Ngày chi: {new Date(adv.date).toLocaleDateString('vi-VN')}</div>
                          </div>
                          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                            adv.status === 'CLOSED' ? 'bg-emerald-100 text-emerald-700' : 
                            adv.status === 'PARTIAL' ? 'bg-yellow-100 text-yellow-700' : 
                            'bg-red-100 text-red-700'
                          }`}>
                            {adv.status === 'CLOSED' ? 'Đã hoàn tất' : adv.status === 'PARTIAL' ? 'Hoàn 1 phần' : 'Chưa hoàn'}
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-4 text-sm mb-4">
                          <div className="bg-slate-50 p-3 rounded-lg">
                            <div className="text-slate-500 mb-1">Số tiền nhận</div>
                            <div className="font-semibold text-slate-900">{formatCurrency(adv.amount)}</div>
                          </div>
                          <div className="bg-emerald-50 p-3 rounded-lg">
                            <div className="text-emerald-700 mb-1">Đã cấn trừ</div>
                            <div className="font-semibold text-emerald-700">{formatCurrency(adv.cleared_amount)}</div>
                          </div>
                          <div className="bg-red-50 p-3 rounded-lg">
                            <div className="text-red-700 mb-1">Cần hoàn thêm</div>
                            <div className="font-semibold text-red-700">{formatCurrency(remaining)}</div>
                          </div>
                        </div>

                        {adv.status !== 'CLOSED' && (
                          <div className="flex justify-end">
                            <button 
                              onClick={() => handleOpenClearing(adv)}
                              className="inline-flex items-center px-4 py-2 bg-indigo-50 text-indigo-700 text-sm font-medium rounded-lg hover:bg-indigo-100 transition-colors"
                            >
                              <ArrowRight className="w-4 h-4 mr-2" />
                              Tiến hành Hoàn ứng
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-500">
              <div className="text-center">
                <User className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                <p>Chọn một tài xế để xem chi tiết.</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal Cấn trừ / Hoàn ứng */}
      {isClearingModalOpen && selectedAdvance && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl p-6 overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-slate-900 flex items-center">
                <CheckCircle className="w-5 h-5 mr-2 text-indigo-600" />
                Đối soát Hoàn ứng: {selectedAdvance.description}
              </h3>
              <button onClick={() => setIsClearingModalOpen(false)} className="text-slate-400 hover:text-slate-600">&times;</button>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 mb-6 flex justify-between items-center">
              <div>
                <div className="text-sm text-slate-500 mb-1">Số tiền cần hoàn (Nợ)</div>
                <div className="text-xl font-bold text-red-600">{formatCurrency(selectedAdvance.amount - selectedAdvance.cleared_amount)}</div>
              </div>
              <div className="text-right">
                <div className="text-sm text-slate-500 mb-1">Tổng chứng từ đã chọn</div>
                <div className="text-xl font-bold text-emerald-600">
                  {formatCurrency(selectedExpenses.reduce((sum, id) => sum + (currentDriverExpenses.find(e => e.id === id)?.amount || 0), 0))}
                </div>
              </div>
            </div>

            <h4 className="font-medium text-slate-800 mb-3 text-sm">Chọn các hóa đơn chi phí để cấn trừ:</h4>
            
            {currentDriverExpenses.length === 0 ? (
              <div className="text-center py-8 text-slate-500 bg-slate-50 rounded-xl border border-slate-200 border-dashed">
                Tài xế này không có hóa đơn chi phí nào đang chờ đối soát.
              </div>
            ) : (
              <div className="space-y-3 mb-6">
                {currentDriverExpenses.map(exp => (
                  <label key={exp.id} className={`flex items-center p-4 border rounded-xl cursor-pointer transition-colors ${selectedExpenses.includes(exp.id) ? 'border-indigo-500 bg-indigo-50/50' : 'border-slate-200 hover:border-indigo-300'}`}>
                    <input 
                      type="checkbox" 
                      className="w-5 h-5 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                      checked={selectedExpenses.includes(exp.id)}
                      onChange={() => toggleExpenseSelection(exp.id)}
                    />
                    <div className="ml-4 flex-1 flex justify-between items-center">
                      <div>
                        <div className="font-medium text-slate-900">{exp.category}</div>
                        <div className="text-sm text-slate-500">{exp.description} - {new Date(exp.date).toLocaleDateString('vi-VN')}</div>
                      </div>
                      <div className="font-semibold text-slate-900">{formatCurrency(exp.amount)}</div>
                    </div>
                  </label>
                ))}
              </div>
            )}

            <div className="flex justify-end space-x-3 pt-4 border-t border-slate-200">
              <button onClick={() => setIsClearingModalOpen(false)} className="px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors">Hủy</button>
              <button 
                onClick={handleReconcile} 
                disabled={selectedExpenses.length === 0}
                className="px-5 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Xác nhận Đối soát
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
