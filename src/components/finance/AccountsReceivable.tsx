import React, { useState } from 'react';
import { Users, FileText, DollarSign, Plus, ArrowRight, CheckCircle, Clock } from 'lucide-react';
import { mockData } from '../../lib/mockData';

// Mock Data
const mockCustomers = mockData.invoices.reduce((acc: any[], inv) => {
  const existing = acc.find(c => c.name === inv.customer_name);
  if (existing) {
    existing.total_debt += (inv.total_amount - inv.paid_amount);
  } else {
    acc.push({ id: `cust-${acc.length + 1}`, name: inv.customer_name, total_debt: inv.total_amount - inv.paid_amount });
  }
  return acc;
}, []);

export default function AccountsReceivable({ accounts, transactionTypes, expenseCategories }: any) {
  const [selectedCustomer, setSelectedCustomer] = useState<string | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentForm, setPaymentForm] = useState({
    customerId: '',
    invoiceId: '',
    amount: '',
    accountId: '',
    typeId: '',
    categoryId: '',
    date: new Date().toISOString().split('T')[0]
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  const handlePaymentSubmit = () => {
    if (!paymentForm.invoiceId || !paymentForm.amount || !paymentForm.accountId || !paymentForm.typeId || !paymentForm.categoryId) {
      alert('Vui lòng điền đầy đủ thông tin bắt buộc.');
      return;
    }
    alert('Đã ghi nhận thanh toán thành công (Giả lập). Dòng tiền đã được đồng bộ vào sổ quỹ.');
    setIsPaymentModalOpen(false);
  };

  // Lọc danh mục theo loại giao dịch (chỉ lấy loại IN - Doanh thu)
  const availableTypes = transactionTypes.filter((t: any) => t.flow === 'IN');
  const availableCategories = expenseCategories.filter((c: any) => c.type_id === paymentForm.typeId);

  const customerInvoices = mockData.invoices.filter(inv => inv.customer_name === mockCustomers.find(c => c.id === selectedCustomer)?.name);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Quản lý Công nợ Khách hàng (AR)</h2>
          <p className="text-sm text-slate-500">Theo dõi hóa đơn và ghi nhận thanh toán từ khách hàng.</p>
        </div>
        <button 
          onClick={() => setIsPaymentModalOpen(true)}
          className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <DollarSign className="w-4 h-4 mr-2" />
          Ghi nhận thu tiền
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Danh sách khách hàng */}
        <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-[600px]">
          <div className="p-4 border-b border-slate-200 bg-slate-50">
            <h3 className="font-semibold text-slate-800 flex items-center">
              <Users className="w-4 h-4 mr-2 text-indigo-600" />
              Khách hàng nợ
            </h3>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {mockCustomers.map(cust => (
              <button
                key={cust.id}
                onClick={() => setSelectedCustomer(cust.id)}
                className={`w-full text-left p-4 hover:bg-slate-50 transition-colors ${selectedCustomer === cust.id ? 'bg-indigo-50 border-l-4 border-indigo-600' : 'border-l-4 border-transparent'}`}
              >
                <div className="font-medium text-slate-900 mb-1">{cust.name}</div>
                <div className="text-sm text-slate-500 flex justify-between">
                  <span>Tổng nợ:</span>
                  <span className="font-semibold text-red-600">{formatCurrency(cust.total_debt)}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Chi tiết hóa đơn */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-[600px]">
          {selectedCustomer ? (
            <>
              <div className="p-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
                <h3 className="font-semibold text-slate-800 flex items-center">
                  <FileText className="w-4 h-4 mr-2 text-indigo-600" />
                  Hóa đơn của {mockCustomers.find(c => c.id === selectedCustomer)?.name}
                </h3>
                <button className="text-sm text-indigo-600 hover:text-indigo-700 font-medium flex items-center">
                  <Plus className="w-4 h-4 mr-1" /> Tạo hóa đơn
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {customerInvoices.map(inv => {
                  const remaining = inv.total_amount - inv.paid_amount;
                  return (
                    <div key={inv.id} className="border border-slate-200 rounded-xl p-4 hover:border-indigo-300 transition-colors">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <div className="font-bold text-slate-900 text-lg">{inv.invoice_number}</div>
                          <div className="text-sm text-slate-500 flex items-center mt-1">
                            <Clock className="w-3 h-3 mr-1" /> Hạn chót: {new Date(inv.due_date).toLocaleDateString('vi-VN')}
                          </div>
                        </div>
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                          inv.status === 'PAID' ? 'bg-emerald-100 text-emerald-700' : 
                          inv.status === 'PARTIAL' ? 'bg-yellow-100 text-yellow-700' : 
                          'bg-red-100 text-red-700'
                        }`}>
                          {inv.status === 'PAID' ? 'Đã thanh toán' : inv.status === 'PARTIAL' ? 'Thanh toán 1 phần' : 'Chưa thanh toán'}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div className="bg-slate-50 p-3 rounded-lg">
                          <div className="text-slate-500 mb-1">Tổng tiền</div>
                          <div className="font-semibold text-slate-900">{formatCurrency(inv.total_amount)}</div>
                        </div>
                        <div className="bg-emerald-50 p-3 rounded-lg">
                          <div className="text-emerald-700 mb-1">Đã trả</div>
                          <div className="font-semibold text-emerald-700">{formatCurrency(inv.paid_amount)}</div>
                        </div>
                        <div className="bg-red-50 p-3 rounded-lg">
                          <div className="text-red-700 mb-1">Còn lại</div>
                          <div className="font-semibold text-red-700">{formatCurrency(remaining)}</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-slate-500">
              <div className="text-center">
                <Users className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                <p>Chọn một khách hàng để xem chi tiết hóa đơn.</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal Ghi nhận thu tiền */}
      {isPaymentModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl p-6 overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-slate-900 flex items-center">
                <DollarSign className="w-5 h-5 mr-2 text-emerald-600" />
                Ghi nhận thu tiền & Đồng bộ Tài chính
              </h3>
              <button onClick={() => setIsPaymentModalOpen(false)} className="text-slate-400 hover:text-slate-600">&times;</button>
            </div>

            <div className="space-y-6">
              {/* Bước 1: Chọn Hóa đơn */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <h4 className="font-medium text-slate-800 mb-3 text-sm">1. Thông tin Hóa đơn</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Khách hàng</label>
                    <select 
                      className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:border-indigo-500 bg-white"
                      value={paymentForm.customerId}
                      onChange={(e) => setPaymentForm({...paymentForm, customerId: e.target.value, invoiceId: ''})}
                    >
                      <option value="">-- Chọn khách hàng --</option>
                      {mockCustomers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Hóa đơn cần thanh toán</label>
                    <select 
                      className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:border-indigo-500 bg-white"
                      value={paymentForm.invoiceId}
                      onChange={(e) => setPaymentForm({...paymentForm, invoiceId: e.target.value})}
                      disabled={!paymentForm.customerId}
                    >
                      <option value="">-- Chọn hóa đơn --</option>
                      {mockData.invoices.filter(i => i.customer_name === mockCustomers.find(c => c.id === paymentForm.customerId)?.name && i.status !== 'PAID').map(i => (
                        <option key={i.id} value={i.id}>{i.invoice_number} (Còn: {formatCurrency(i.total_amount - i.paid_amount)})</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Bước 2: Thông tin thanh toán */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <h4 className="font-medium text-slate-800 mb-3 text-sm">2. Thông tin Thanh toán</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Số tiền thực nhận (VNĐ)</label>
                    <input 
                      type="number" 
                      className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:border-indigo-500 bg-white" 
                      placeholder="Nhập số tiền..."
                      value={paymentForm.amount}
                      onChange={(e) => setPaymentForm({...paymentForm, amount: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 mb-1">Ngày nhận</label>
                    <input 
                      type="date" 
                      className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:border-indigo-500 bg-white"
                      value={paymentForm.date}
                      onChange={(e) => setPaymentForm({...paymentForm, date: e.target.value})}
                    />
                  </div>
                </div>
              </div>

              {/* Bước 3: Phân loại Tài chính */}
              <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
                <h4 className="font-medium text-indigo-900 mb-3 text-sm flex items-center">
                  <ArrowRight className="w-4 h-4 mr-1" />
                  3. Đồng bộ vào Sổ quỹ (Phân loại Doanh thu)
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-indigo-700 mb-1">Tài khoản nhận tiền</label>
                    <select 
                      className="w-full border border-indigo-200 rounded-lg p-2.5 text-sm outline-none focus:border-indigo-500 bg-white"
                      value={paymentForm.accountId}
                      onChange={(e) => setPaymentForm({...paymentForm, accountId: e.target.value})}
                    >
                      <option value="">-- Chọn tài khoản --</option>
                      {accounts.map((a: any) => <option key={a.id} value={a.id}>{a.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-indigo-700 mb-1">Loại giao dịch</label>
                    <select 
                      className="w-full border border-indigo-200 rounded-lg p-2.5 text-sm outline-none focus:border-indigo-500 bg-white"
                      value={paymentForm.typeId}
                      onChange={(e) => setPaymentForm({...paymentForm, typeId: e.target.value, categoryId: ''})}
                    >
                      <option value="">-- Chọn loại (IN) --</option>
                      {availableTypes.map((t: any) => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-indigo-700 mb-1">Nhóm thu nhập</label>
                    <select 
                      className="w-full border border-indigo-200 rounded-lg p-2.5 text-sm outline-none focus:border-indigo-500 bg-white"
                      value={paymentForm.categoryId}
                      onChange={(e) => setPaymentForm({...paymentForm, categoryId: e.target.value})}
                      disabled={!paymentForm.typeId}
                    >
                      <option value="">-- Chọn nhóm --</option>
                      {availableCategories.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 flex justify-end space-x-3">
              <button onClick={() => setIsPaymentModalOpen(false)} className="px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors">Hủy</button>
              <button onClick={handlePaymentSubmit} className="px-5 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors flex items-center">
                <CheckCircle className="w-4 h-4 mr-2" />
                Xác nhận & Ghi sổ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
