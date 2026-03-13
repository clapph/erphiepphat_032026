import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Wallet, ArrowRightLeft, Upload, CheckCircle, Clock, FileText, ArrowDownRight, ArrowUpRight, Building2, Truck, User, Settings, Plus, Edit2, Trash2, AlertCircle, Users, BarChart3, UserCircle } from 'lucide-react';
import { processTransaction } from '../../services/financeActions';
import AccountsReceivable from './AccountsReceivable';
import FinanceOverview from './FinanceOverview';
import DriverAdvances from './DriverAdvances';
import { mockData } from '../../lib/mockData';

// Mock Data
const mockRawImports = Array.from({ length: 15 }).map((_, i) => {
  const isOut = Math.random() > 0.4;
  const amount = Math.floor(Math.random() * 20000000) + 500000;
  return {
    id: `raw-${i}`,
    account_id: i % 2 === 0 ? mockData.bank_accounts[0].id : mockData.bank_accounts[1].id,
    ngay_gd: new Date(Date.now() - i * 86400000).toISOString().split('T')[0],
    no: isOut ? amount : 0,
    co: !isOut ? amount : 0,
    noi_dung: isOut ? `Thanh toan chi phi dau xe 51C-${10000+i}` : `CTY ABC Thanh toan cuoc van tai thang ${new Date().getMonth()}`,
    is_processed: false
  };
});

export default function FinanceManager() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'inbox' | 'ar' | 'advances' | 'overview' | 'settings'>('inbox');
  const [accounts, setAccounts] = useState(mockData.bank_accounts);
  const [rawImports, setRawImports] = useState(mockRawImports);
  
  const [transactionTypes, setTransactionTypes] = useState(mockData.transaction_types);
  const [expenseCategories, setExpenseCategories] = useState(mockData.expense_categories);

  // Form State cho từng dòng
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<any>({});

  // Settings State
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any>(null);

  const handleProcess = async (rawId: string) => {
    const data = formData[rawId];
    if (!data || !data.typeId) {
      alert('Vui lòng chọn loại giao dịch');
      return;
    }

    const type = transactionTypes.find(t => t.id === data.typeId);
    if (type?.flow !== 'INTERNAL' && !data.categoryId) {
      alert('Vui lòng chọn nhóm chi phí/doanh thu');
      return;
    }

    setProcessingId(rawId);
    
    // Giả lập gọi API
    await new Promise(resolve => setTimeout(resolve, 800));

    // Optimistic Update
    setRawImports(prev => prev.filter(r => r.id !== rawId));
    
    // Cập nhật số dư giả lập
    const raw = rawImports.find(r => r.id === rawId);
    if (raw) {
      const amount = raw.no > 0 ? raw.no : raw.co;
      if (type?.flow === 'INTERNAL') {
        setAccounts(prev => prev.map(acc => {
          if (acc.id === raw.account_id) return { ...acc, balance: acc.balance - amount };
          if (acc.id === data.destAccountId) return { ...acc, balance: acc.balance + amount };
          return acc;
        }));
      } else {
        setAccounts(prev => prev.map(acc => {
          if (acc.id === raw.account_id) {
            return { ...acc, balance: raw.no > 0 ? acc.balance - amount : acc.balance + amount };
          }
          return acc;
        }));
      }
    }

    setProcessingId(null);
  };

  const handleDeleteCategory = async (id: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa danh mục này?')) {
      // Giả lập check ràng buộc
      const isUsed = Math.random() > 0.5; // Randomly fail to simulate constraint
      if (isUsed) {
        alert('Không thể xóa danh mục đã phát sinh giao dịch.');
      } else {
        setExpenseCategories(prev => prev.filter(c => c.id !== id));
        alert('Đã xóa thành công.');
      }
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-full overflow-hidden">
      {/* Sub-Tabs */}
      <div className="border-b border-slate-200 bg-slate-50 px-4 flex gap-6 overflow-x-auto">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`py-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === 'dashboard' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          Dashboard Số dư
        </button>
        <button
          onClick={() => setActiveTab('inbox')}
          className={`py-4 text-sm font-medium border-b-2 transition-colors flex items-center whitespace-nowrap ${activeTab === 'inbox' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          Hộp thư đối soát
          <span className="ml-2 bg-red-100 text-red-600 py-0.5 px-2 rounded-full text-xs">{rawImports.length}</span>
        </button>
        <button
          onClick={() => setActiveTab('ar')}
          className={`py-4 text-sm font-medium border-b-2 transition-colors flex items-center whitespace-nowrap ${activeTab === 'ar' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          <Users className="w-4 h-4 mr-2" />
          Công nợ (AR)
        </button>
        <button
          onClick={() => setActiveTab('advances')}
          className={`py-4 text-sm font-medium border-b-2 transition-colors flex items-center whitespace-nowrap ${activeTab === 'advances' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          <UserCircle className="w-4 h-4 mr-2" />
          Tạm ứng & Hoàn ứng
        </button>
        <button
          onClick={() => setActiveTab('overview')}
          className={`py-4 text-sm font-medium border-b-2 transition-colors flex items-center whitespace-nowrap ${activeTab === 'overview' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          <BarChart3 className="w-4 h-4 mr-2" />
          Báo cáo P&L
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`py-4 text-sm font-medium border-b-2 transition-colors flex items-center whitespace-nowrap ${activeTab === 'settings' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
        >
          <Settings className="w-4 h-4 mr-2" />
          Cài đặt Danh mục
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
        {/* DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6 max-w-5xl mx-auto">
            <h2 className="text-lg font-bold text-slate-900">Tổng quan Số dư</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {accounts.map(acc => (
                <div key={acc.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`p-2.5 rounded-xl ${acc.type === 'Bank' ? 'bg-blue-100 text-blue-600' : 'bg-emerald-100 text-emerald-600'}`}>
                        <Wallet className="w-5 h-5" />
                      </div>
                      <span className="font-semibold text-slate-700">{acc.name}</span>
                    </div>
                    <span className="text-xs font-medium px-2.5 py-1 bg-slate-100 text-slate-600 rounded-lg">{acc.type}</span>
                  </div>
                  <div className="text-3xl font-bold text-slate-900 tracking-tight">
                    {formatCurrency(acc.balance)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* RECONCILIATION INBOX */}
        {activeTab === 'inbox' && (
          <div className="space-y-4 max-w-6xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Hộp thư đối soát (Reconciliation Inbox)</h2>
                <p className="text-sm text-slate-500">Phân loại và ghi nhận các giao dịch từ sao kê ngân hàng.</p>
              </div>
              <button className="inline-flex items-center px-4 py-2 bg-white border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors shadow-sm">
                <Upload className="w-4 h-4 mr-2" />
                Import Sao kê
              </button>
            </div>

            {rawImports.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 border-dashed">
                <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
                <h3 className="text-lg font-medium text-slate-900">Đã đối soát xong!</h3>
                <p className="text-slate-500 text-sm">Không còn giao dịch nào cần xử lý.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {rawImports.map((raw) => {
                  const isOut = raw.no > 0;
                  const amount = isOut ? raw.no : raw.co;
                  const accName = accounts.find(a => a.id === raw.account_id)?.name;
                  const currentForm = formData[raw.id] || {};
                  
                  // Lọc Transaction Types phù hợp với luồng tiền (IN/OUT)
                  const availableTypes = transactionTypes.filter(t => t.flow === 'INTERNAL' || (isOut ? t.flow === 'OUT' : t.flow === 'IN'));
                  const selectedType = transactionTypes.find(t => t.id === currentForm.typeId);
                  // Lọc Expense Categories theo Transaction Type đã chọn
                  const availableCategories = expenseCategories.filter(c => c.type_id === currentForm.typeId);

                  return (
                    <div key={raw.id} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col lg:flex-row gap-6 transition-all hover:border-indigo-300">
                      {/* Thông tin gốc từ Bank */}
                      <div className="flex-1 lg:max-w-sm border-r border-slate-100 pr-6">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs font-medium px-2 py-1 bg-slate-100 text-slate-600 rounded-md">{accName}</span>
                          <span className="text-xs text-slate-500 flex items-center"><Clock className="w-3 h-3 mr-1"/> {new Date(raw.ngay_gd).toLocaleDateString('vi-VN')}</span>
                        </div>
                        <div className={`text-xl font-bold mb-2 flex items-center ${isOut ? 'text-red-600' : 'text-emerald-600'}`}>
                          {isOut ? <ArrowUpRight className="w-5 h-5 mr-1" /> : <ArrowDownRight className="w-5 h-5 mr-1" />}
                          {formatCurrency(amount)}
                        </div>
                        <p className="text-sm text-slate-700 font-mono bg-slate-50 p-2 rounded-lg border border-slate-100 line-clamp-3">
                          {raw.noi_dung}
                        </p>
                      </div>

                      {/* Form Phân loại */}
                      <div className="flex-[2] flex flex-col justify-between">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                          <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Loại giao dịch</label>
                            <select 
                              className="w-full border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none bg-slate-50"
                              value={currentForm.typeId || ''}
                              onChange={(e) => setFormData({...formData, [raw.id]: {...currentForm, typeId: e.target.value, categoryId: ''}})}
                            >
                              <option value="">-- Chọn --</option>
                              {availableTypes.map(t => (
                                <option key={t.id} value={t.id}>{t.name}</option>
                              ))}
                            </select>
                          </div>

                          {selectedType?.flow === 'INTERNAL' ? (
                            <div className="sm:col-span-2">
                              <label className="block text-xs font-medium text-slate-500 mb-1">Tài khoản {isOut ? 'Đích (Nhận)' : 'Nguồn (Chuyển)'}</label>
                              <select 
                                className="w-full border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                                value={currentForm.destAccountId || ''}
                                onChange={(e) => setFormData({...formData, [raw.id]: {...currentForm, destAccountId: e.target.value}})}
                              >
                                <option value="">-- Chọn tài khoản --</option>
                                {accounts.filter(a => a.id !== raw.account_id).map(a => (
                                  <option key={a.id} value={a.id}>{a.name} (Dư: {formatCurrency(a.balance)})</option>
                                ))}
                              </select>
                            </div>
                          ) : currentForm.typeId ? (
                            <>
                              <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">Nhóm {isOut ? 'Chi phí' : 'Doanh thu'}</label>
                                <select 
                                  className="w-full border border-slate-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                                  value={currentForm.categoryId || ''}
                                  onChange={(e) => setFormData({...formData, [raw.id]: {...currentForm, categoryId: e.target.value}})}
                                >
                                  <option value="">-- Chọn nhóm --</option>
                                  {availableCategories.map(c => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">Gắn với Xe / Tài xế (Tùy chọn)</label>
                                <div className="flex gap-2">
                                  <button className="flex-1 border border-slate-300 rounded-lg p-2 text-sm text-slate-600 hover:bg-slate-50 flex items-center justify-center" title="Chọn Xe">
                                    <Truck className="w-4 h-4" />
                                  </button>
                                  <button className="flex-1 border border-slate-300 rounded-lg p-2 text-sm text-slate-600 hover:bg-slate-50 flex items-center justify-center" title="Chọn Tài xế">
                                    <User className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            </>
                          ) : null}
                        </div>

                        <div className="flex justify-end">
                          <button 
                            onClick={() => handleProcess(raw.id)}
                            disabled={processingId === raw.id || !currentForm.typeId || (selectedType?.flow !== 'INTERNAL' && !currentForm.categoryId)}
                            className="inline-flex items-center px-6 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {processingId === raw.id ? 'Đang xử lý...' : 'XÁC NHẬN GHI SỔ'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ACCOUNTS RECEIVABLE */}
        {activeTab === 'ar' && (
          <AccountsReceivable 
            accounts={accounts} 
            transactionTypes={transactionTypes} 
            expenseCategories={expenseCategories} 
          />
        )}

        {/* DRIVER ADVANCES */}
        {activeTab === 'advances' && (
          <DriverAdvances />
        )}

        {/* FINANCE OVERVIEW (P&L) */}
        {activeTab === 'overview' && (
          <FinanceOverview 
            transactionTypes={transactionTypes} 
            expenseCategories={expenseCategories} 
          />
        )}

        {/* SETTINGS (QUẢN LÝ DANH MỤC) */}
        {activeTab === 'settings' && (
          <div className="max-w-5xl mx-auto space-y-8">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-slate-900">Quản lý Nhóm Chi phí / Doanh thu</h2>
                <button 
                  onClick={() => { setEditingCategory(null); setIsCategoryModalOpen(true); }}
                  className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Thêm Nhóm mới
                </button>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                {transactionTypes.filter(t => t.flow !== 'INTERNAL').map(type => {
                  const cats = expenseCategories.filter(c => c.type_id === type.id);
                  return (
                    <div key={type.id} className="border-b border-slate-200 last:border-0">
                      <div className="bg-slate-50 px-5 py-3 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-800">{type.name}</span>
                          {type.is_system && <span className="text-xs bg-slate-200 text-slate-600 px-2 py-0.5 rounded">Mặc định</span>}
                        </div>
                        <span className="text-sm text-slate-500">{cats.length} nhóm</span>
                      </div>
                      <div className="divide-y divide-slate-100">
                        {cats.length === 0 ? (
                          <div className="px-5 py-4 text-sm text-slate-500 italic">Chưa có nhóm nào.</div>
                        ) : (
                          cats.map(cat => (
                            <div key={cat.id} className="px-5 py-3 flex items-center justify-between hover:bg-slate-50 transition-colors">
                              <div>
                                <div className="font-medium text-slate-900">{cat.name}</div>
                                {cat.description && <div className="text-sm text-slate-500">{cat.description}</div>}
                              </div>
                              <div className="flex items-center gap-2">
                                <button 
                                  onClick={() => { setEditingCategory(cat); setIsCategoryModalOpen(true); }}
                                  className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors"
                                >
                                  <Edit2 className="w-4 h-4" />
                                </button>
                                <button 
                                  onClick={() => handleDeleteCategory(cat.id)}
                                  className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Category Modal */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h3 className="text-lg font-bold text-slate-900 mb-4">
              {editingCategory ? 'Cập nhật Nhóm' : 'Thêm Nhóm mới'}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Loại giao dịch cha</label>
                <select 
                  defaultValue={editingCategory?.type_id || ''} 
                  className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="">-- Chọn loại giao dịch --</option>
                  {transactionTypes.filter(t => t.flow !== 'INTERNAL').map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Tên nhóm</label>
                <input type="text" defaultValue={editingCategory?.name} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:border-indigo-500" placeholder="VD: Tiền dầu, Cầu đường..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Mô tả (Tùy chọn)</label>
                <textarea defaultValue={editingCategory?.description} className="w-full border border-slate-300 rounded-lg p-2.5 text-sm outline-none focus:border-indigo-500" rows={3}></textarea>
              </div>
            </div>
            <div className="mt-6 flex justify-end space-x-3">
              <button onClick={() => setIsCategoryModalOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg">Hủy</button>
              <button onClick={() => { setIsCategoryModalOpen(false); alert('Đã lưu thành công (Giả lập)'); }} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg">Lưu lại</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
