import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Clock } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

const formatTime = (seconds) => {
  if (isNaN(seconds)) return "00:00";
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = Math.floor(seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
};

export default function AddCommentModal({ 
  isOpen, 
  onClose, 
  projectId, 
  currentTime, 
  currentUser, 
  onCommentAdded 
}) {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen) {
      setText('');
    }
  }, [isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    setLoading(true);
    const { success, error } = await onCommentAdded({
      project_id: projectId,
      user_id: currentUser?.id,
      timestamp_seconds: Math.floor(currentTime),
      comment_text: text,
      parent_comment_id: null,
      resolved: false
    });

    setLoading(false);
    if (success) {
      toast({ title: "Comment added" });
      onClose();
    } else {
      toast({ title: "Failed to add comment", description: error, variant: "destructive" });
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-[#111] border border-white/20 rounded-xl shadow-2xl w-full max-w-lg overflow-hidden"
          >
            <div className="flex justify-between items-center p-4 border-b border-white/10 bg-[#0a0a0a]">
              <h3 className="font-bold text-lg text-white">Add Feedback</h3>
              <button onClick={onClose} className="text-white/50 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-4">
              <div className="flex items-center gap-2 mb-4 text-[#C41E3A] bg-[#C41E3A]/10 w-fit px-2 py-1 rounded text-sm font-medium">
                <Clock size={16} /> Timestamp: {formatTime(currentTime)}
              </div>
              
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="What needs to be changed here?"
                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-[#C41E3A] min-h-[100px] resize-none transition-colors"
                autoFocus
              />
              
              <div className="flex justify-end gap-3 mt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm text-white/70 hover:text-white transition-colors"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || !text.trim()}
                  className="px-4 py-2 text-sm bg-[#C41E3A] text-white rounded-lg hover:bg-[#a01830] transition-colors disabled:opacity-50"
                >
                  {loading ? 'Saving...' : 'Post Comment'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}