import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';

export default function AssignmentForm({ onAssignmentCreated }: { onAssignmentCreated: () => void }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    driver_id: '',
    truck_id: '',
    trailer_id: '',
    tu_ngay: new Date().toISOString().slice(0, 16),
    ghi_chu: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Mocking user and company for preview purposes
      const mockCompanyId = '00000000-0000-0000-0000-000000000001';
      const mockUserId = '00000000-0000-0000-0000-000000000002';

      // In a real app, you would get this from auth:
      // const { data: { user } } = await supabase.auth.getUser();
      // const { data: profile } = await supabase.from('profiles').select('company_id').eq('id', user.id).single();

      const { error } = await supabase
        .from('phan_cong_xe')
        .insert({
          company_id: mockCompanyId,
          driver_id: formData.driver_id,
          truck_id: formData.truck_id,
          trailer_id: formData.trailer_id || null,
          tu_ngay: new Date(formData.tu_ngay).toISOString(),
          ghi_chu: formData.ghi_chu,
          created_by: mockUserId
        });

      if (error) throw error;
      
      alert('Tạo lệnh phân công thành công!');
      onAssignmentCreated();
      
    } catch (error: any) {
      console.error(error);
      alert('Lỗi: ' + error.message + ' (Lưu ý: Cần kết nối Supabase thật để chạy)');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Tài xế nhận xe</label>
        <select 
          required
          className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
          value={formData.driver_id}
          onChange={e => setFormData({...formData, driver_id: e.target.value})}
        >
          <option value="">-- Chọn tài xế --</option>
          <option value="driver-1">Nguyễn Văn A</option>
          <option value="driver-2">Trần Văn B</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Đầu kéo</label>
        <select 
          required
          className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
          value={formData.truck_id}
          onChange={e => setFormData({...formData, truck_id: e.target.value})}
        >
          <option value="">-- Chọn đầu kéo --</option>
          <option value="truck-1">51C-123.45</option>
          <option value="truck-2">29H-987.65</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Rơ-moóc (Tùy chọn)</label>
        <select 
          className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
          value={formData.trailer_id}
          onChange={e => setFormData({...formData, trailer_id: e.target.value})}
        >
          <option value="">-- Không kèm rơ-moóc --</option>
          <option value="trailer-1">51R-111.22</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Thời gian nhận xe</label>
        <input 
          type="datetime-local" 
          required
          className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
          value={formData.tu_ngay}
          onChange={e => setFormData({...formData, tu_ngay: e.target.value})}
        />
        <p className="text-xs text-slate-500 mt-1.5">
          * Lệnh cũ của xe này sẽ tự động được chốt đến thời điểm này.
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Ghi chú</label>
        <textarea 
          className="w-full border border-slate-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
          rows={2}
          value={formData.ghi_chu}
          onChange={e => setFormData({...formData, ghi_chu: e.target.value})}
        ></textarea>
      </div>

      <button 
        type="submit" 
        disabled={loading}
        className="w-full bg-slate-900 text-white font-medium py-2.5 px-4 rounded-lg hover:bg-slate-800 transition-colors disabled:opacity-50"
      >
        {loading ? 'Đang xử lý...' : 'Xác nhận phân công'}
      </button>
    </form>
  );
}
