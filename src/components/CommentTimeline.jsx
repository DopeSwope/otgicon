import React from 'react';

const formatTime = (seconds) => {
  if (isNaN(seconds)) return "00:00";
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = Math.floor(seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
};

export default function CommentTimeline({ comments, duration, onSeek }) {
  if (!duration || duration <= 0) return null;

  return (
    <div className="absolute bottom-0 left-0 w-full h-2 bg-black/40 group-hover:h-3 transition-all z-10">
      <div className="relative w-full h-full">
        {comments.map((comment) => {
          const leftPercent = Math.min(Math.max((comment.timestamp_seconds / duration) * 100, 0), 100);
          return (
            <div
              key={comment.id}
              className="absolute top-0 h-full timeline-marker-container"
              style={{ left: `${leftPercent}%` }}
            >
              <div 
                className={`timeline-marker ${comment.resolved ? 'bg-gray-400 border-gray-600' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onSeek(comment.timestamp_seconds);
                }}
              />
              <div className="timeline-tooltip">
                <div className="font-bold mb-1">{comment.profiles?.name || 'User'} at {formatTime(comment.timestamp_seconds)}</div>
                <div className="truncate w-48 text-white/70">{comment.comment_text}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}