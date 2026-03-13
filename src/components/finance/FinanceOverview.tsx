import React, { useState } from 'react';
import { TrendingUp, TrendingDown, DollarSign, Filter, BarChart3, PieChart } from 'lucide-react';
import { mockData } from '../../lib/mockData';

// Calculate PNL from mock data
const calculatePNL = () => {
  const total_revenue = mockData.invoices.reduce((sum, inv) => sum + inv.total_amount, 0);
  const actual_collected = mockData.invoices.reduce((sum, inv) => sum + inv.paid_amount, 0);
  const outstanding_debt = total_revenue - actual_collected;
  
  const income_details = mockData.transactions
    .filter(t => mockData.transaction_types.find(tt => tt.id === t.type_id)?.flow === 'IN')
    .reduce((acc: any[], t) => {
      const type = mockData.transaction_types.find(tt => tt.id === t.type_id);
      const existing = acc.find(i => i.category === type?.name);
      if (existing) {
        existing.amount += t.amount;
      } else {
        acc.push({ id: t.id, category: type?.name || 'Khác', amount: t.amount });
      }
      return acc;
    }, []);

  const expense_details = mockData.transactions
    .filter(t => mockData.transaction_types.find(tt => tt.id === t.type_id)?.flow === 'OUT')
    .reduce((acc: any[], t) => {
      const type = mockData.transaction_types.find(tt => tt.id === t.type_id);
      const existing = acc.find(i => i.category === type?.name);
      if (existing) {
        existing.amount += t.amount;
      } else {
        acc.push({ id: t.id, category: type?.name || 'Khác', amount: t.amount });
      }
      return acc;
    }, []);

  return { total_revenue, actual_collected, outstanding_debt, income_details, expense_details };
};

export default function FinanceOverview({ transactionTypes, expenseCategories }: any) {
  const [dateRange, setDateRange] = useState('this_month');
  const pnlData = calculatePNL();
  
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  const totalIncome = pnlData.income_details.reduce((sum, item) => sum + item.amount, 0);
  const totalExpense = pnlData.expense_details.reduce((sum, item) => sum + item.amount, 0);
  const netProfit = totalIncome - totalExpense;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Báo cáo Tài chính Tổng thể (P&L)</h2>
          <p className="text-sm text-slate-500">Theo dõi dòng tiền thực tế và lợi nhuận hoạt động.</p>
        </div>
        <div className="flex items-center space-x-3">
          <select 
            className="border border-slate-300 rounded-lg px-4 py-2 text-sm outline-none focus:border-indigo-500 bg-white shadow-sm"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
          >
            <option value="this_month">Tháng này</option>
            <option value="last_month">Tháng trước</option>
            <option value="this_year">Năm nay</option>
          </select>
          <button className="inline-flex items-center px-4 py-2 bg-white border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors shadow-sm">
            <Filter className="w-4 h-4 mr-2" />
            Lọc chi tiết
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-slate-500">Tổng Doanh thu (Hóa đơn)</h3>
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><BarChart3 className="w-5 h-5" /></div>
          </div>
          <div className="text-2xl font-bold text-slate-900">{formatCurrency(pnlData.total_revenue)}</div>
          <p className="text-xs text-slate-500 mt-2">Bao gồm cả công nợ chưa thu</p>
        </div>
        
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-slate-500">Thực thu (Dòng tiền IN)</h3>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><TrendingUp className="w-5 h-5" /></div>
          </div>
          <div className="text-2xl font-bold text-emerald-600">{formatCurrency(pnlData.actual_collected)}</div>
          <p className="text-xs text-slate-500 mt-2">Tiền đã vào tài khoản/quỹ</p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-slate-500">Công nợ còn tồn (AR)</h3>
            <div className="p-2 bg-red-50 text-red-600 rounded-lg"><TrendingDown className="w-5 h-5" /></div>
          </div>
          <div className="text-2xl font-bold text-red-600">{formatCurrency(pnlData.outstanding_debt)}</div>
          <p className="text-xs text-slate-500 mt-2">Chưa thu hồi từ khách hàng</p>
        </div>
      </div>

      {/* P&L Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
          <h3 className="font-bold text-slate-800 flex items-center">
            <PieChart className="w-5 h-5 mr-2 text-indigo-600" />
            Báo cáo Lợi nhuận & Lỗ (P&L) - Dòng tiền thực tế
          </h3>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
          {/* Cột Thu nhập */}
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h4 className="font-semibold text-emerald-700 text-lg flex items-center">
                <TrendingUp className="w-5 h-5 mr-2" /> THU NHẬP (IN)
              </h4>
              <span className="font-bold text-emerald-700 text-lg">{formatCurrency(totalIncome)}</span>
            </div>
            <div className="space-y-4">
              {pnlData.income_details.map(item => (
                <div key={item.id} className="flex justify-between items-center py-2 border-b border-slate-100 last:border-0">
                  <span className="text-slate-700 font-medium">{item.category}</span>
                  <span className="text-slate-900 font-semibold">{formatCurrency(item.amount)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Cột Chi phí */}
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h4 className="font-semibold text-red-700 text-lg flex items-center">
                <TrendingDown className="w-5 h-5 mr-2" /> CHI PHÍ (OUT)
              </h4>
              <span className="font-bold text-red-700 text-lg">{formatCurrency(totalExpense)}</span>
            </div>
            <div className="space-y-4">
              {pnlData.expense_details.map(item => (
                <div key={item.id} className="flex justify-between items-center py-2 border-b border-slate-100 last:border-0">
                  <span className="text-slate-700 font-medium">{item.category}</span>
                  <span className="text-slate-900 font-semibold">{formatCurrency(item.amount)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Lợi nhuận */}
        <div className="p-6 bg-slate-50 border-t border-slate-200 flex justify-between items-center">
          <h4 className="font-bold text-slate-900 text-xl">LỢI NHUẬN RÒNG (NET PROFIT)</h4>
          <span className={`font-bold text-2xl ${netProfit >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
            {formatCurrency(netProfit)}
          </span>
        </div>
      </div>
    </div>
  );
}
