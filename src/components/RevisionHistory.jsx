import React from 'react';
import { History, PlayCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function RevisionHistory({ revisions, activeRevisionId, onSelectRevision }) {
  if (!revisions || revisions.length === 0) return null;

  return (
    <div className="mt-6 border border-white/10 rounded-xl overflow-hidden bg-[#0a0a0a]">
      <div className="p-4 border-b border-white/10 bg-[#111] flex items-center gap-2">
        <History size={18} className="text-[#C41E3A]" />
        <h3 className="font-bold text-sm">Version History</h3>
      </div>
      
      <div className="divide-y divide-white/5">
        {revisions.map((rev) => {
          const isActive = activeRevisionId === rev.id;
          const date = new Date(rev.created_at).toLocaleDateString('en-US', { 
            month: 'short', day: 'numeric', year: 'numeric' 
          });

          return (
            <button
              key={rev.id}
              onClick={() => onSelectRevision(rev)}
              className={cn(
                "w-full text-left p-4 flex items-start gap-4 transition-all duration-200 group",
                isActive ? "bg-white/5 border-l-2 border-[#C41E3A]" : "hover:bg-white/[0.02] border-l-2 border-transparent"
              )}
            >
              <div className={cn(
                "flex items-center justify-center w-10 h-10 rounded-full shrink-0 transition-colors",
                isActive ? "bg-[#C41E3A]/20 text-[#C41E3A]" : "bg-white/5 text-white/40 group-hover:text-white"
              )}>
                <PlayCircle size={20} />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <span className={cn("font-bold text-sm", isActive ? "text-white" : "text-white/80")}>
                    Version {rev.version_number}
                  </span>
                  <span className="text-xs text-white/40">{date}</span>
                </div>
                {rev.notes && (
                  <p className="text-xs text-white/60 line-clamp-2 leading-relaxed">
                    {rev.notes}
                  </p>
                )}
              </div>
              
              {isActive && (
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#C41E3A] bg-[#C41E3A]/10 px-2 py-1 rounded shrink-0">
                  Active
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}