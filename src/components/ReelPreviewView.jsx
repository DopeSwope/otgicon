
import React from 'react';
import { DndContext, closestCenter } from '@dnd-kit/core';
import { SortableContext, horizontalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const SortableImage = ({ id, url }) => {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });
  const style = { transform: CSS.Transform.toString(transform), transition };
  
  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} className="w-32 h-24 shrink-0 rounded-md overflow-hidden cursor-grab active:cursor-grabbing border-2 border-transparent hover:border-primary">
      <img src={url} className="w-full h-full object-cover" alt="" />
    </div>
  );
};

export default function ReelPreviewView({ media, onReorder }) {
  const reels = ['Top', 'Middle', 'Bottom'];

  const handleDragEnd = (event) => {
    // In a full implementation, calculate new order and call onReorder
    // For brevity, we stub the actual db reorder here.
  };

  return (
    <div className="space-y-8 bg-card p-6 rounded-xl border border-border">
      <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        {reels.map(reelName => {
          const reelMedia = media.filter(m => m.reel_assignment === reelName);
          return (
            <div key={reelName} className="space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold">{reelName} Reel</h3>
                <span className="text-xs text-muted-foreground">{reelMedia.length} items</span>
              </div>
              <div className="flex gap-3 overflow-x-auto p-4 bg-muted/30 rounded-lg min-h-[120px] border border-dashed border-border">
                <SortableContext items={reelMedia.map(m => m.id)} strategy={horizontalListSortingStrategy}>
                  {reelMedia.map(m => (
                    <SortableImage key={m.id} id={m.id} url={m.thumbnail_url || m.url} />
                  ))}
                  {reelMedia.length === 0 && (
                    <div className="w-full h-24 flex items-center justify-center text-muted-foreground text-sm">
                      Drag media here or assign via details panel
                    </div>
                  )}
                </SortableContext>
              </div>
            </div>
          );
        })}
      </DndContext>
    </div>
  );
}
