import React from 'react';
import CommentThread from './CommentThread';
import { MessageSquare } from 'lucide-react';

export default function CommentPanel({ comments, currentUser, isAdmin, onAddReply, onResolveComment, onSeek }) {
  if (!comments || comments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-white/30 p-8 text-center">
        <MessageSquare size={48} className="mb-4 opacity-50" />
        <p>No comments yet.</p>
        <p className="text-sm mt-2">Click on the video or timeline to add feedback.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
      {comments.map((comment) => (
        <CommentThread 
          key={comment.id}
          comment={comment}
          currentUser={currentUser}
          isAdmin={isAdmin}
          onAddReply={onAddReply}
          onResolveComment={onResolveComment}
          onSeek={onSeek}
        />
      ))}
    </div>
  );
}