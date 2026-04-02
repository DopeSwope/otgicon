
import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';

export default function MediaListView({ media, selectedIds, onSelect, onSelectAll, onMediaClick }) {
  const allSelected = media.length > 0 && selectedIds.length === media.length;

  return (
    <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
      <Table>
        <TableHeader className="bg-muted/50">
          <TableRow>
            <TableHead className="w-12 text-center">
              <Checkbox checked={allSelected} onCheckedChange={onSelectAll} />
            </TableHead>
            <TableHead className="w-16">Preview</TableHead>
            <TableHead>Filename</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Reel</TableHead>
            <TableHead>Uploaded</TableHead>
            <TableHead>Size</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {media.map((item) => {
            const isSelected = selectedIds.includes(item.id);
            return (
              <TableRow 
                key={item.id} 
                className="cursor-pointer hover:bg-muted/30 transition-colors"
                onClick={() => onMediaClick(item)}
              >
                <TableCell className="text-center" onClick={(e) => e.stopPropagation()}>
                  <Checkbox checked={isSelected} onCheckedChange={(c) => onSelect(item.id, c)} />
                </TableCell>
                <TableCell>
                  <div className="w-10 h-10 rounded overflow-hidden bg-muted">
                    {item.media_type === 'video' ? (
                      <div className="w-full h-full flex items-center justify-center bg-black/10 text-xs font-bold">VID</div>
                    ) : (
                      <img src={item.thumbnail_url || item.url} className="w-full h-full object-cover" alt="" />
                    )}
                  </div>
                </TableCell>
                <TableCell className="font-medium text-foreground truncate max-w-[200px]">{item.title || item.filename}</TableCell>
                <TableCell><Badge variant="outline">{item.media_type}</Badge></TableCell>
                <TableCell>
                  {item.reel_assignment ? (
                    <Badge variant="secondary" className="bg-primary/10 text-primary border-none">{item.reel_assignment}</Badge>
                  ) : '-'}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {formatDistanceToNow(new Date(item.created_at), { addSuffix: true })}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {(item.file_size / 1024 / 1024).toFixed(2)} MB
                </TableCell>
              </TableRow>
            );
          })}
          {media.length === 0 && (
            <TableRow>
              <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">No media found.</TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
