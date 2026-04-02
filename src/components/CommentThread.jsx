import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, CheckCircle, Clock } from 'lucide-react';
import CommentReplyForm from './CommentReplyForm';

const formatTime = (seconds) => {
  if (isNaN(seconds)) return "00:00";
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = Math.floor(seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
};

export default function CommentThread({ 
  comment, 
  currentUser, 
  onAddReply, 
  onResolveComment, 
  isAdmin,
  onSeek
}) {
  // Resolved comments default to collapsed unless clicked
  const [expanded, setExpanded] = useState(!comment.resolved);
  const [showReplyForm, setShowReplyForm] = useState(false);

  return (
    <div className={`bg-white/5 border border-white/10 rounded-lg p-4 transition-all duration-300 ${comment.resolved ? 'comment-resolved' : 'hover:border-white/30'}`}>
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => onSeek(comment.timestamp_seconds)}>
          <span className="font-bold text-sm">{comment.profiles?.name || 'User'}</span>
          <span className="flex items-center text-xs text-[#C41E3A] bg-[#C41E3A]/10 px-1.5 py-0.5 rounded gap-1 hover:bg-[#C41E3A]/20 transition-colors">
            <Clock size={12} /> {formatTime(comment.timestamp_seconds)}
          </span>
        </div>
        <div className="flex gap-2">
          {isAdmin && (
            <button 
              onClick={() => onResolveComment(comment.id, !comment.resolved)}
              className="text-white/40 hover:text-green-500 transition-colors"
              title={comment.resolved ? "Reopen" : "Mark Resolved"}
            >
              <CheckCircle size={16} className={comment.resolved ? "text-green-500" : ""} />
            </button>
          )}
        </div>
      </div>
      
      <p className="text-sm text-white/80 mb-3 whitespace-pre-wrap">{comment.comment_text}</p>
      
      <div className="flex items-center justify-between text-xs text-white/50 border-t border-white/10 pt-2">
        <button 
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1 hover:text-white transition-colors"
        >
          <MessageSquare size={14} /> 
          {comment.replies?.length || 0} Replies
        </button>
        
        <button 
          onClick={() => { setExpanded(true); setShowReplyForm(true); }}
          className="hover:text-white transition-colors"
        >
          Reply
        </button>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden mt-3 pl-4 border-l-2 border-white/10 space-y-3"
          >
            {comment.replies?.map(reply => (
              <div key={reply.id} className="pt-2">
                <div className="font-bold text-xs mb-1">{reply.profiles?.name || 'User'}</div>
                <p className="text-sm text-white/70">{reply.comment_text}</p>
              </div>
            ))}
            
            {showReplyForm && (
              <CommentReplyForm 
                parentCommentId={comment.id}
                currentUser={currentUser}
                onAddReply={async (data) => {
                  const res = await onAddReply({ ...data, project_id: comment.project_id });
                  if (res.success) setShowReplyForm(false);
                  return res;
                }}
                onCancel={() => setShowReplyForm(false)}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}