
import React, { useState } from 'react';
import { Edit2, Trash2, Image as ImageIcon, Video } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';

export default function MediaGridView({ media, loading, onEdit, onDelete }) {
  const [deleteId, setDeleteId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  if (loading && media.length === 0) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {[...Array(10)].map((_, i) => (
          <div key={i} className="aspect-square bg-muted animate-pulse rounded-xl" />
        ))}
      </div>
    );
  }

  if (media.length === 0) {
    return (
      <div className="py-20 text-center flex flex-col items-center justify-center text-muted-foreground border-2 border-dashed border-border rounded-xl bg-card/50">
        <ImageIcon className="w-12 h-12 mb-4 opacity-50" />
        <p className="text-lg font-medium text-foreground">No media found</p>
        <p className="text-sm mt-1">Upload some files to get started.</p>
      </div>
    );
  }

  const confirmDelete = async () => {
    if (!deleteId) return;
    const item = media.find(m => m.id === deleteId);
    if (!item) return;

    setIsDeleting(true);
    await onDelete(item.id, item.file_path);
    setIsDeleting(false);
    setDeleteId(null);
  };

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {media.map((item) => (
          <div key={item.id} className="group relative bg-card border border-border rounded-xl overflow-hidden hover:shadow-md transition-all flex flex-col">
            <div className="aspect-square bg-muted relative overflow-hidden flex items-center justify-center">
              {item.publicUrl ? (
                item.file_type?.startsWith('video/') ? (
                   <video src={item.publicUrl} className="w-full h-full object-cover" />
                ) : (
                  <img src={item.publicUrl} alt={item.title || item.file_name} className="w-full h-full object-cover" loading="lazy" />
                )
              ) : (
                <ImageIcon className="w-10 h-10 text-muted-foreground/50" />
              )}
              
              {/* Overlay Actions */}
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                <Button variant="secondary" size="icon" className="h-8 w-8 rounded-full" onClick={() => onEdit(item)}>
                  <Edit2 className="w-4 h-4" />
                </Button>
                <Button variant="destructive" size="icon" className="h-8 w-8 rounded-full" onClick={() => setDeleteId(item.id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>

              {/* Media Type Icon */}
              <div className="absolute top-2 right-2 bg-background/80 backdrop-blur-sm p-1.5 rounded-md shadow-sm">
                {item.file_type?.startsWith('video/') ? <Video className="w-3.5 h-3.5 text-foreground" /> : <ImageIcon className="w-3.5 h-3.5 text-foreground" />}
              </div>
            </div>
            
            <div className="p-3 flex-1 flex flex-col">
              <p className="font-medium text-sm text-foreground truncate" title={item.title || item.file_name}>
                {item.title || item.file_name}
              </p>
              <p className="text-xs text-muted-foreground truncate mt-0.5">
                {item.description || "No description"}
              </p>
              {item.tags && item.tags.length > 0 && (
                <div className="flex gap-1 mt-2 overflow-hidden">
                  {item.tags.slice(0, 2).map((tag, i) => (
                    <span key={i} className="bg-secondary text-secondary-foreground text-[10px] px-1.5 py-0.5 rounded-full truncate max-w-[60px]">
                      {tag}
                    </span>
                  ))}
                  {item.tags.length > 2 && <span className="text-[10px] text-muted-foreground">+{item.tags.length - 2}</span>}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && !isDeleting && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Media?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the file from storage and remove its data from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={(e) => { e.preventDefault(); confirmDelete(); }} className="bg-destructive text-destructive-foreground hover:bg-destructive/90" disabled={isDeleting}>
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
