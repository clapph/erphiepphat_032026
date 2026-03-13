import React, { useEffect, useState } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { financeService } from '../services/financeService';
import { DollarSign, FileText, Wallet, AlertCircle } from 'lucide-react';

export const FinanceDashboard: React.FC = () => {
  const { companyId } = useAuth();
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (companyId) {
      fetchData();
    }
  }, [companyId]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Gọi service với companyId từ AuthContext
      const result = await financeService.getInvoices(companyId!);
      if (result.success && result.data) {
        setInvoices(result.data);
      }
    } catch (error) {
      console.error('Error fetching finance data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  const totalReceivables = invoices.reduce((sum, inv) => sum + (inv.total_amount - inv.paid_amount), 0);

  if (loading) {
    return <div className="flex justify-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div></div>;
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Tổng quan Tài chính</h2>
          <p className="text-sm text-slate-500">Quản lý dòng tiền, công nợ và tạm ứng của công ty.</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-slate-500">Tổng Công nợ phải thu</h3>
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><FileText className="w-5 h-5" /></div>
          </div>
          <div className="text-2xl font-bold text-slate-900">{formatCurrency(totalReceivables)}</div>
        </div>
        
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-slate-500">Tổng Tiền mặt (Quỹ)</h3>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><Wallet className="w-5 h-5" /></div>
          </div>
          <div className="text-2xl font-bold text-emerald-600">{formatCurrency(0)}</div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-slate-500">Cảnh báo Nợ quá hạn</h3>
            <div className="p-2 bg-red-50 text-red-600 rounded-lg"><AlertCircle className="w-5 h-5" /></div>
          </div>
          <div className="text-2xl font-bold text-red-600">0</div>
        </div>
      </div>

      {/* Recent Invoices Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-200">
          <h3 className="font-semibold text-slate-800">Hóa đơn gần đây</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-6 py-4 font-medium">Mã HĐ</th>
                <th className="px-6 py-4 font-medium">Ngày lập</th>
                <th className="px-6 py-4 font-medium">Tổng tiền</th>
                <th className="px-6 py-4 font-medium">Đã thanh toán</th>
                <th className="px-6 py-4 font-medium">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {invoices.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                    Chưa có dữ liệu hóa đơn.
                  </td>
                </tr>
              ) : (
                invoices.slice(0, 5).map((invoice) => (
                  <tr key={invoice.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900">{invoice.invoice_number}</td>
                    <td className="px-6 py-4 text-slate-600">{new Date(invoice.invoice_date).toLocaleDateString('vi-VN')}</td>
                    <td className="px-6 py-4 font-medium text-slate-900">{formatCurrency(invoice.total_amount)}</td>
                    <td className="px-6 py-4 text-emerald-600">{formatCurrency(invoice.paid_amount)}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        invoice.status === 'PAID' ? 'bg-emerald-100 text-emerald-700' : 
                        invoice.status === 'PARTIAL' ? 'bg-yellow-100 text-yellow-700' : 
                        'bg-red-100 text-red-700'
                      }`}>
                        {invoice.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
