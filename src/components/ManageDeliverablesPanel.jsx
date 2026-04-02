import React, { useState, useEffect } from 'react';
import { Upload, Trash2, File, HardDrive } from 'lucide-react';

const formatBytes = (bytes, decimals = 2) => {
  if (!+bytes) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
};

export default function ManageDeliverablesPanel({ 
  deliverables, 
  uploadDeliverable, 
  deleteDeliverable,
  loading 
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = async (e) => {
    if (e.target.files && e.target.files.length > 0) {
      await handleUpload(e.target.files[0]);
    }
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await handleUpload(e.dataTransfer.files[0]);
    }
  };

  const handleUpload = async (file) => {
    setIsUploading(true);
    await uploadDeliverable(file);
    setIsUploading(false);
  };

  return (
    <div className="admin-card space-y-6">
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <h3 className="text-lg font-bold flex items-center gap-2">
          <HardDrive size={20} className="text-[#C41E3A]" />
          Manage Deliverables
        </h3>
      </div>

      {/* Upload Area */}
      <div 
        className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors relative ${
          isDragging ? 'border-[#C41E3A] bg-[#C41E3A]/5' : 'border-white/20 hover:border-white/40 bg-white/5'
        }`}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
      >
        <input 
          type="file" 
          onChange={handleFileChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          disabled={isUploading}
        />
        <Upload size={32} className={`mx-auto mb-3 ${isDragging ? 'text-[#C41E3A]' : 'text-white/40'}`} />
        <p className="text-sm font-medium mb-1">
          {isUploading ? 'Uploading...' : 'Drag & drop final files here'}
        </p>
        <p className="text-xs text-white/50">or click to browse your computer</p>
      </div>

      {/* Deliverables List */}
      <div className="space-y-3">
        <h4 className="text-sm font-bold uppercase tracking-wider text-white/50">Uploaded Files</h4>
        {loading ? (
          <div className="text-sm text-white/40 p-4 text-center">Loading files...</div>
        ) : deliverables.length === 0 ? (
          <div className="text-sm text-white/40 p-4 text-center border border-white/5 rounded-lg bg-white/5">
            No deliverables uploaded yet.
          </div>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto custom-scrollbar pr-2">
            {deliverables.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-3 bg-black/50 border border-white/10 rounded-lg hover:border-white/20 transition-colors">
                <div className="flex items-center gap-3 overflow-hidden">
                  <File size={16} className="text-[#C41E3A] shrink-0" />
                  <div className="truncate">
                    <p className="text-sm font-medium truncate">{item.file_name}</p>
                    <p className="text-xs text-white/50">{formatBytes(item.file_size)}</p>
                  </div>
                </div>
                <button 
                  onClick={() => deleteDeliverable(item.id, item.file_url)}
                  className="p-2 text-white/40 hover:text-red-500 hover:bg-white/5 rounded-md transition-colors shrink-0"
                  title="Delete File"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}