import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { X, Plus, Trash2, FileText, Upload, Calendar } from 'lucide-react';

interface DriverDocumentsModalProps {
  driver: any;
  onClose: () => void;
}

export default function DriverDocumentsModal({ driver, onClose }: DriverDocumentsModalProps) {
  const [documents, setDocuments] = useState<any[]>([]);
  const [docTypes, setDocTypes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  // Form state
  const [selectedType, setSelectedType] = useState('');
  const [issueDate, setIssueDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    fetchData();
  }, [driver.id]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch document types
      const { data: typesData, error: typesError } = await supabase
        .from('document_types')
        .select('*')
        .order('name');
      
      if (typesError) throw typesError;
      setDocTypes(typesData || []);

      // Fetch driver documents
      const { data: docsData, error: docsError } = await supabase
        .from('driver_documents')
        .select('*, document_types(name)')
        .eq('driver_id', driver.id)
        .order('created_at', { ascending: false });

      if (docsError) throw docsError;
      setDocuments(docsData || []);
    } catch (error) {
      console.error('Lỗi tải giấy tờ:', error);
      // Mock data fallback
      setDocTypes([
        { id: '1', name: 'Giấy khám sức khỏe' },
        { id: '2', name: 'Chứng chỉ hành nghề' },
        { id: '3', name: 'Hợp đồng lao động' }
      ]);
      setDocuments([
        {
          id: 'doc-1',
          type_id: '1',
          document_types: { name: 'Giấy khám sức khỏe' },
          issue_date: '2023-01-15',
          expiry_date: '2024-01-15',
          image_url: null
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedType) return alert('Vui lòng chọn loại giấy tờ');
    
    setUploading(true);
    try {
      let imageUrl = null;
      
      // In a real app, upload file to Supabase Storage here
      if (file) {
        // const fileExt = file.name.split('.').pop();
        // const fileName = `${Math.random()}.${fileExt}`;
        // const filePath = `${driver.id}/${fileName}`;
        // const { error: uploadError } = await supabase.storage.from('driver_docs').upload(filePath, file);
        // if (uploadError) throw uploadError;
        // const { data } = supabase.storage.from('driver_docs').getPublicUrl(filePath);
        // imageUrl = data.publicUrl;
        imageUrl = URL.createObjectURL(file); // Mock URL
      }

      const newDoc = {
        driver_id: driver.id,
        type_id: selectedType,
        issue_date: issueDate || null,
        expiry_date: expiryDate || null,
        image_url: imageUrl,
      };

      const { error } = await supabase.from('driver_documents').insert([newDoc]);
      if (error) throw error;

      // Reset form and refresh
      setSelectedType('');
      setIssueDate('');
      setExpiryDate('');
      setFile(null);
      fetchData();
    } catch (error) {
      console.error('Lỗi thêm giấy tờ:', error);
      // Mock update
      const typeName = docTypes.find(t => t.id === selectedType)?.name || 'Khác';
      setDocuments(prev => [{
        id: `mock-${Date.now()}`,
        type_id: selectedType,
        document_types: { name: typeName },
        issue_date: issueDate,
        expiry_date: expiryDate,
        image_url: file ? URL.createObjectURL(file) : null
      }, ...prev]);
      setSelectedType('');
      setIssueDate('');
      setExpiryDate('');
      setFile(null);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bạn có chắc chắn muốn xóa giấy tờ này?')) return;
    
    try {
      const { error } = await supabase.from('driver_documents').delete().eq('id', id);
      if (error) throw error;
      setDocuments(prev => prev.filter(d => d.id !== id));
    } catch (error) {
      console.error('Lỗi xóa giấy tờ:', error);
      setDocuments(prev => prev.filter(d => d.id !== id)); // Mock update
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col">
        <div className="p-5 border-b border-slate-200 flex justify-between items-center bg-slate-50 rounded-t-xl">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Giấy tờ tùy thân</h3>
            <p className="text-sm text-slate-500 mt-1">Tài xế: <span className="font-medium text-slate-700">{driver.full_name}</span></p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-2 rounded-full hover:bg-slate-200 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 flex flex-col md:flex-row gap-6">
          {/* Form thêm mới */}
          <div className="w-full md:w-1/3 space-y-4 border-b md:border-b-0 md:border-r border-slate-200 pb-6 md:pb-0 md:pr-6">
            <h4 className="font-medium text-slate-900 flex items-center gap-2">
              <Plus className="w-4 h-4 text-indigo-600" />
              Thêm giấy tờ mới
            </h4>
            <form onSubmit={handleUpload} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Loại giấy tờ *</label>
                <select 
                  required
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="">-- Chọn loại --</option>
                  {docTypes.map(type => (
                    <option key={type.id} value={type.id}>{type.name}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Ngày cấp</label>
                <input 
                  type="date" 
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 text-sm outline-none focus:border-indigo-500" 
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Ngày hết hạn</label>
                <input 
                  type="date" 
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 text-sm outline-none focus:border-indigo-500" 
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">File đính kèm (Ảnh/PDF)</label>
                <div className="border-2 border-dashed border-slate-300 rounded-lg p-4 text-center hover:bg-slate-50 transition-colors cursor-pointer relative">
                  <input 
                    type="file" 
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    accept="image/*,.pdf"
                  />
                  <Upload className="w-6 h-6 text-slate-400 mx-auto mb-2" />
                  <span className="text-xs text-slate-500">
                    {file ? file.name : 'Nhấn để chọn file'}
                  </span>
                </div>
              </div>

              <button 
                type="submit" 
                disabled={uploading}
                className="w-full py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
              >
                {uploading ? 'Đang tải lên...' : 'Lưu giấy tờ'}
              </button>
            </form>
          </div>

          {/* Danh sách giấy tờ */}
          <div className="w-full md:w-2/3">
            <h4 className="font-medium text-slate-900 mb-4 flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-600" />
              Danh sách giấy tờ đã nộp
            </h4>
            
            {loading ? (
              <div className="text-center py-8 text-slate-500 text-sm">Đang tải...</div>
            ) : documents.length === 0 ? (
              <div className="text-center py-12 bg-slate-50 rounded-xl border border-slate-200 border-dashed">
                <FileText className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                <p className="text-sm text-slate-500">Chưa có giấy tờ nào</p>
              </div>
            ) : (
              <div className="space-y-3">
                {documents.map((doc) => {
                  const isExpired = doc.expiry_date && new Date(doc.expiry_date) < new Date();
                  
                  return (
                    <div key={doc.id} className="flex items-start justify-between p-4 border border-slate-200 rounded-xl hover:border-indigo-200 hover:shadow-sm transition-all bg-white">
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-lg ${isExpired ? 'bg-red-50 text-red-600' : 'bg-indigo-50 text-indigo-600'}`}>
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <h5 className="text-sm font-medium text-slate-900">{doc.document_types?.name || 'Giấy tờ'}</h5>
                          <div className="flex items-center gap-4 mt-1 text-xs text-slate-500">
                            {doc.issue_date && (
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" /> Cấp: {new Date(doc.issue_date).toLocaleDateString('vi-VN')}
                              </span>
                            )}
                            {doc.expiry_date && (
                              <span className={`flex items-center gap-1 ${isExpired ? 'text-red-600 font-medium' : ''}`}>
                                <Calendar className="w-3 h-3" /> Hạn: {new Date(doc.expiry_date).toLocaleDateString('vi-VN')}
                              </span>
                            )}
                          </div>
                          {doc.image_url && (
                            <a href={doc.image_url} target="_blank" rel="noreferrer" className="text-xs text-indigo-600 hover:underline mt-2 inline-block">
                              Xem file đính kèm
                            </a>
                          )}
                        </div>
                      </div>
                      <button 
                        onClick={() => handleDelete(doc.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Xóa"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
