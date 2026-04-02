
import React from 'react';
import { cn } from '@/lib/utils';
import { Youtube } from 'lucide-react';

export default function TagFilter({ availableTags, activeTag, onSelectTag }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
      <button
        onClick={() => onSelectTag('All')}
        className={cn(
          "px-4 py-2 rounded-full text-sm font-medium transition-all duration-300",
          activeTag === 'All'
            ? "bg-primary text-white shadow-lg shadow-primary/30 scale-105"
            : "bg-white/5 text-white/70 hover:bg-white/10 hover:text-white"
        )}
      >
        All
      </button>
      {availableTags.map((tag) => {
        const isYoutubeTag = tag.toLowerCase().includes('youtube');
        return (
          <button
            key={tag}
            onClick={() => onSelectTag(tag)}
            className={cn(
              "px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 capitalize flex items-center gap-1.5",
              activeTag === tag
                ? "bg-primary text-white shadow-lg shadow-primary/30 scale-105"
                : "bg-white/5 text-white/70 hover:bg-white/10 hover:text-white"
            )}
          >
            {isYoutubeTag && <Youtube size={14} className={activeTag === tag ? "text-white" : "text-red-500"} />}
            {tag}
          </button>
        );
      })}
    </div>
  );
}
