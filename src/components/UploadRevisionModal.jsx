import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload, FileVideo } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export default function UploadRevisionModal({ 
  isOpen, 
  onClose, 
  projectId, 
  uploadRevision,
  nextVersion
}) {
  const [file, setFile] = useState(null);
  const [notes, setNotes] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const { currentUser } = useAuth();

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;

    setIsUploading(true);
    const result = await uploadRevision(file, notes, currentUser?.id);
    setIsUploading(false);
    
    if (result.success) {
      setFile(null);
      setNotes('');
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-[#111] border border-white/10 rounded-xl shadow-2xl w-full max-w-md overflow-hidden"
          >
            <div className="flex justify-between items-center p-5 border-b border-white/10 bg-[#0a0a0a]">
              <h3 className="font-bold text-lg text-white flex items-center gap-2">
                <Upload size={18} className="text-[#C41E3A]" /> 
                Upload Revision v{nextVersion}
              </h3>
              <button onClick={onClose} className="text-white/50 hover:text-white transition-colors p-1">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">Media File</label>
                <div className="border-2 border-dashed border-white/20 rounded-lg p-6 flex flex-col items-center justify-center text-center hover:border-[#C41E3A] transition-colors bg-white/5 relative">
                  <input 
                    type="file" 
                    accept="video/*" 
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    disabled={isUploading}
                  />
                  <FileVideo size={32} className="text-white/40 mb-2" />
                  {file ? (
                    <span className="text-[#C41E3A] font-medium truncate max-w-[250px]">{file.name}</span>
                  ) : (
                    <span className="text-white/50 text-sm">Click or drag video file here</span>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">Release Notes / Changes</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Describe what changed in this version..."
                  className="w-full bg-[#0a0a0a] border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-[#C41E3A] min-h-[100px] resize-none transition-colors text-sm"
                  disabled={isUploading}
                />
              </div>
              
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm text-white/70 hover:text-white transition-colors"
                  disabled={isUploading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUploading || !file}
                  className="px-6 py-2 text-sm bg-[#C41E3A] text-white font-medium rounded-lg hover:bg-[#a01830] transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  {isUploading ? (
                    <>Uploading...</>
                  ) : (
                    <>Upload Revision</>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}