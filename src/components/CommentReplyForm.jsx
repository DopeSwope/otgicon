import React, { useState } from 'react';
import { Send, X } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

export default function CommentReplyForm({ parentCommentId, currentUser, onAddReply, onCancel }) {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    setLoading(true);
    const { success, error } = await onAddReply({
      parent_comment_id: parentCommentId,
      comment_text: text,
      user_id: currentUser?.id,
      timestamp_seconds: 0, // Replies inherit parent's time visually
    });

    setLoading(false);
    if (success) {
      setText('');
      toast({ title: "Reply added successfully." });
      if (onCancel) onCancel(); // Close form
    } else {
      toast({ title: "Failed to add reply", description: error, variant: "destructive" });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Write a reply..."
        className="flex-1 bg-white/10 border border-white/20 rounded-md px-3 py-1.5 text-sm text-white focus:outline-none focus:border-[#C41E3A] transition-colors"
        disabled={loading}
      />
      <button 
        type="submit" 
        disabled={loading || !text.trim()}
        className="bg-white/10 hover:bg-white/20 text-white p-1.5 rounded-md transition-colors disabled:opacity-50"
      >
        <Send size={16} />
      </button>
      <button 
        type="button" 
        onClick={onCancel}
        disabled={loading}
        className="text-white/50 hover:text-white p-1.5 transition-colors"
      >
        <X size={16} />
      </button>
    </form>
  );
}