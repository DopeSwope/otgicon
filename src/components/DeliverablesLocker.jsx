import React from 'react';
import { Download, Lock, CheckCircle } from 'lucide-react';

const formatBytes = (bytes, decimals = 2) => {
  if (!+bytes) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
};

export default function DeliverablesLocker({ deliverables, onDownload, currentUser }) {
  if (!deliverables || deliverables.length === 0) {
    return (
      <div className="border border-white/10 rounded-xl p-8 text-center bg-[#0a0a0a] flex flex-col items-center">
        <Lock size={32} className="text-white/20 mb-3" />
        <h3 className="font-bold text-lg mb-1">Project Files Locked</h3>
        <p className="text-sm text-white/50">Final deliverables will appear here once the project is completed.</p>
      </div>
    );
  }

  return (
    <div className="border border-green-500/30 rounded-xl overflow-hidden bg-[#0a0a0a] shadow-[0_0_20px_rgba(34,197,94,0.05)]">
      <div className="p-5 border-b border-white/10 bg-[#111] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <CheckCircle size={20} className="text-green-500" />
          <div>
            <h3 className="font-bold text-white leading-tight">Final Deliverables</h3>
            <p className="text-xs text-green-500/70 font-medium">Project Approved</p>
          </div>
        </div>
      </div>
      
      <div className="p-2 space-y-1">
        {deliverables.map((item) => (
          <div key={item.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-white/5 transition-colors group">
            <div className="min-w-0 flex-1 pr-4">
              <p className="text-sm font-medium text-white truncate">{item.file_name}</p>
              <p className="text-xs text-white/50">{formatBytes(item.file_size)}</p>
            </div>
            <button
              onClick={() => onDownload(item, currentUser?.id)}
              className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-md text-sm font-medium transition-colors shrink-0"
            >
              <Download size={16} /> 
              <span className="hidden sm:inline">Download</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}