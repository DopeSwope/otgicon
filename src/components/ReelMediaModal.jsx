
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Trash2, GripVertical, Plus } from 'lucide-react';
import { useReels } from '@/hooks/useReels';
import { toast } from '@/components/ui/use-toast';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, rectSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import AddMediaToReelModal from './AddMediaToReelModal';

function SortableMediaItem({ id, item, onRemove }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    opacity: isDragging ? 0.8 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="relative group bg-card border border-border rounded-xl overflow-hidden aspect-square">
      {item.file_type?.startsWith('video/') ? (
        <video src={item.publicUrl} className="w-full h-full object-cover" />
      ) : (
        <img src={item.publicUrl} alt={item.title} className="w-full h-full object-cover" />
      )}
      
      {/* Overlay controls */}
      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2">
        <div className="flex justify-end">
          <Button 
            variant="destructive" 
            size="icon" 
            className="w-8 h-8"
            onClick={(e) => { e.stopPropagation(); onRemove(item.id); }}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
        <div className="flex justify-center mb-2">
          <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing p-2 bg-background/80 rounded-full text-foreground hover:bg-background">
            <GripVertical className="w-5 h-5" />
          </div>
        </div>
        <p className="text-white text-xs truncate bg-black/50 px-1 py-0.5 rounded text-center">
          {item.title || item.file_name}
        </p>
      </div>
    </div>
  );
}

export default function ReelMediaModal({ isOpen, onClose, reel, onRefresh }) {
  const [items, setItems] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const { removeMediaFromReel, updateBulkOrder } = useReels();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => {
    if (reel?.media_items) {
      // DndKit requires string ids
      setItems(reel.media_items.map(m => ({ ...m, dndId: m.id.toString() })));
    }
  }, [reel]);

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = items.findIndex((i) => i.dndId === active.id);
    const newIndex = items.findIndex((i) => i.dndId === over.id);
    
    const newItems = arrayMove(items, oldIndex, newIndex);
    setItems(newItems);

    // Save order to db
    const orderedMediaIds = newItems.map(item => item.id);
    const result = await updateBulkOrder(reel.id, orderedMediaIds);
    if (result.success) {
      toast({ title: 'Order Saved', description: 'Reel sequence updated.' });
      if (onRefresh) onRefresh();
    } else {
      toast({ title: 'Error', description: 'Failed to update order.', variant: 'destructive' });
      setItems(items); // revert
    }
  };

  const handleRemove = async (mediaId) => {
    const result = await removeMediaFromReel(mediaId, reel.id);
    if (result.success) {
      setItems(prev => prev.filter(i => i.id !== mediaId));
      toast({ title: 'Removed', description: 'Media removed from reel.' });
      if (onRefresh) onRefresh();
    } else {
      toast({ title: 'Error', description: 'Failed to remove media.', variant: 'destructive' });
    }
  };

  if (!reel) return null;

  return (
    <>
      <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="max-w-5xl max-h-[90vh] flex flex-col">
          <DialogHeader className="flex flex-row items-center justify-between">
            <div>
              <DialogTitle>Manage Reel: {reel.name}</DialogTitle>
              <DialogDescription>Drag to reorder media. Changes are saved automatically.</DialogDescription>
            </div>
            <Button onClick={() => setShowAddModal(true)} size="sm">
              <Plus className="w-4 h-4 mr-2" /> Add Media
            </Button>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto p-4 bg-muted/30 rounded-xl border border-border">
            {items.length === 0 ? (
              <div className="text-center py-20 text-muted-foreground">
                <p>No media in this reel yet.</p>
                <Button variant="outline" className="mt-4" onClick={() => setShowAddModal(true)}>
                  Add Media
                </Button>
              </div>
            ) : (
              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={items.map(i => i.dndId)} strategy={rectSortingStrategy}>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {items.map((item) => (
                      <SortableMediaItem 
                        key={item.dndId} 
                        id={item.dndId} 
                        item={item} 
                        onRemove={handleRemove} 
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {showAddModal && (
        <AddMediaToReelModal 
          isOpen={showAddModal} 
          onClose={() => setShowAddModal(false)} 
          reel={reel}
          onAdded={() => {
            setShowAddModal(false);
            if (onRefresh) onRefresh();
          }}
        />
      )}
    </>
  );
}
