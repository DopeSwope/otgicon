
import React, { useState, useEffect } from 'react';
import { useMediaLibrary } from '@/hooks/useMediaLibrary';
import MediaUploadSection from '@/components/MediaUploadSection';
import MediaGridView from '@/components/MediaGridView';
import MediaEditModal from '@/components/MediaEditModal';
import MediaManagementPanel from '@/components/MediaManagementPanel';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function MediaLibraryPage() {
  const { media, loading, fetchMedia, updateMedia, deleteMedia } = useMediaLibrary();
  const [editingMedia, setEditingMedia] = useState(null);

  useEffect(() => {
    fetchMedia();
  }, [fetchMedia]);

  return (
    <div className="h-full flex flex-col space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
        <div>
          <h1 className="text-3xl font-playfair font-bold">Media Library</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage all your uploaded photos, videos, and tags.</p>
        </div>
      </div>

      <Tabs defaultValue="library" className="w-full flex-1 flex flex-col">
        <TabsList className="mb-4">
          <TabsTrigger value="library">Library & Upload</TabsTrigger>
          <TabsTrigger value="bulk-tagging">Bulk Tagging</TabsTrigger>
        </TabsList>
        
        <TabsContent value="library" className="flex-1 space-y-6 flex flex-col m-0 p-0 overflow-y-auto">
          <MediaUploadSection onUploadComplete={() => fetchMedia()} />

          <div className="flex-1 pb-12">
            <MediaGridView 
              media={media} 
              loading={loading} 
              onEdit={setEditingMedia} 
              onDelete={deleteMedia} 
            />
          </div>
        </TabsContent>
        
        <TabsContent value="bulk-tagging" className="m-0 p-0 flex-1 overflow-y-auto pb-12">
          <MediaManagementPanel />
        </TabsContent>
      </Tabs>

      <MediaEditModal 
        media={editingMedia}
        isOpen={!!editingMedia}
        onClose={() => setEditingMedia(null)}
        onSave={updateMedia}
      />
    </div>
  );
}
