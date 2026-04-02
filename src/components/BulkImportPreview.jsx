import React, { useState, useEffect } from 'react';
import { Check, X, AlertCircle, Edit2, Save } from 'lucide-react';
import { validateParsedItem } from '@/lib/FileParser';

export default function BulkImportPreview({ items, onImport, onCancel, isImporting }) {
  const [list, setList] = useState([]);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(null);

  useEffect(() => {
    setList(items);
    // Auto-select valid items
    const validIds = new Set(items.filter(i => i.isValid).map(i => i.id));
    setSelectedIds(validIds);
  }, [items]);

  const toggleSelectAll = () => {
    if (selectedIds.size === list.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(list.map(i => i.id)));
    }
  };

  const toggleSelect = (id) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) newSelected.delete(id);
    else newSelected.add(id);
    setSelectedIds(newSelected);
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setEditForm({
      title: item.data.title,
      description: item.data.description,
      image_url: item.data.image_url,
      video_url: item.data.video_url,
      tags: item.data.tags.join(', '),
      is_published: item.data.is_published
    });
  };

  const saveEdit = (id) => {
    setList(prevList => prevList.map(item => {
      if (item.id === id) {
        // Re-validate with new data
        const updatedRaw = {
          ...item.data,
          ...editForm,
          tags: editForm.tags.split(',').map(t => t.trim()).filter(Boolean)
        };
        const revalidated = validateParsedItem(updatedRaw, parseInt(id.split('-')[1] || '0'));
        revalidated.id = id; // Keep same ID
        
        // Auto-select if it became valid
        if (revalidated.isValid && !selectedIds.has(id)) {
          setSelectedIds(prev => new Set(prev).add(id));
        }
        
        return revalidated;
      }
      return item;
    }));
    setEditingId(null);
  };

  const validCount = list.filter(i => i.isValid).length;
  const invalidCount = list.length - validCount;
  const selectedItems = list.filter(i => selectedIds.has(i.id));

  return (
    <div className="flex flex-col h-full max-h-[70vh]">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="text-lg font-bold text-foreground">Preview Import Data</h3>
          <p className="text-sm text-muted-foreground">
            {list.length} items found ({validCount} valid, {invalidCount} invalid)
          </p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={toggleSelectAll}
            className="text-xs bg-secondary text-secondary-foreground px-3 py-1.5 rounded-md hover:bg-secondary/80"
          >
            {selectedIds.size === list.length ? 'Deselect All' : 'Select All'}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto border border-border rounded-lg bg-card/50">
        <table className="w-full text-left text-sm">
          <thead className="bg-secondary/50 sticky top-0 z-10">
            <tr>
              <th className="p-3 w-10 text-center">
                <input 
                  type="checkbox" 
                  checked={list.length > 0 && selectedIds.size === list.length}
                  onChange={toggleSelectAll}
                  className="rounded border-border bg-background"
                />
              </th>
              <th className="p-3 w-16 text-center">Status</th>
              <th className="p-3 min-w-[150px]">Title</th>
              <th className="p-3 min-w-[200px]">Description</th>
              <th className="p-3 min-w-[150px]">Media URL</th>
              <th className="p-3">Tags</th>
              <th className="p-3 w-20 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {list.map((item) => (
              <tr key={item.id} className={`hover:bg-muted/20 ${!item.isValid ? 'bg-destructive/5' : ''}`}>
                <td className="p-3 text-center">
                  <input 
                    type="checkbox" 
                    checked={selectedIds.has(item.id)}
                    onChange={() => toggleSelect(item.id)}
                    disabled={!item.isValid && editingId !== item.id}
                    className="rounded border-border bg-background disabled:opacity-50"
                  />
                </td>
                <td className="p-3 text-center">
                  {item.isValid ? (
                    <Check className="w-5 h-5 text-green-500 mx-auto" />
                  ) : (
                    <div className="group relative flex justify-center">
                      <X className="w-5 h-5 text-destructive mx-auto" />
                      <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 hidden group-hover:block w-48 bg-destructive text-destructive-foreground text-xs p-2 rounded shadow-lg z-20">
                        {item.errors.map((e, i) => <div key={i}>• {e}</div>)}
                      </div>
                    </div>
                  )}
                </td>
                
                {editingId === item.id ? (
                  <>
                    <td className="p-2">
                      <input 
                        value={editForm.title} 
                        onChange={e => setEditForm({...editForm, title: e.target.value})}
                        className="w-full bg-input border border-border rounded px-2 py-1 text-sm"
                      />
                    </td>
                    <td className="p-2">
                      <input 
                        value={editForm.description} 
                        onChange={e => setEditForm({...editForm, description: e.target.value})}
                        className="w-full bg-input border border-border rounded px-2 py-1 text-sm"
                      />
                    </td>
                    <td className="p-2 space-y-1">
                      <input 
                        placeholder="Image URL"
                        value={editForm.image_url} 
                        onChange={e => setEditForm({...editForm, image_url: e.target.value})}
                        className="w-full bg-input border border-border rounded px-2 py-1 text-xs"
                      />
                      <input 
                        placeholder="Video URL (optional)"
                        value={editForm.video_url} 
                        onChange={e => setEditForm({...editForm, video_url: e.target.value})}
                        className="w-full bg-input border border-border rounded px-2 py-1 text-xs"
                      />
                    </td>
                    <td className="p-2">
                      <input 
                        value={editForm.tags} 
                        onChange={e => setEditForm({...editForm, tags: e.target.value})}
                        className="w-full bg-input border border-border rounded px-2 py-1 text-sm"
                      />
                    </td>
                    <td className="p-2 text-center">
                      <button onClick={() => saveEdit(item.id)} className="text-green-500 hover:text-green-400 p-1">
                        <Save size={16} />
                      </button>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="p-3 font-medium truncate max-w-[150px]">{item.data.title}</td>
                    <td className="p-3 text-muted-foreground truncate max-w-[200px]">{item.data.description}</td>
                    <td className="p-3 text-muted-foreground truncate max-w-[150px]">
                      {item.data.video_url || item.data.image_url}
                      <span className="ml-2 text-[10px] uppercase bg-muted px-1.5 py-0.5 rounded">
                        {item.data.video_url ? 'Video' : 'Img'}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-1">
                        {item.data.tags.map((t, i) => (
                          <span key={i} className="text-[10px] bg-primary/20 text-primary px-1.5 py-0.5 rounded">
                            {t}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-3 text-center">
                      <button onClick={() => startEdit(item)} className="text-muted-foreground hover:text-primary p-1">
                        <Edit2 size={16} />
                      </button>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-border">
        <button 
          onClick={onCancel}
          disabled={isImporting}
          className="px-4 py-2 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/80 transition-colors"
        >
          Cancel
        </button>
        <button 
          onClick={() => onImport(selectedItems)}
          disabled={selectedItems.length === 0 || isImporting}
          className="px-6 py-2 bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center gap-2"
        >
          {isImporting ? (
            <span className="animate-spin inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full" />
          ) : (
            <Check size={18} />
          )}
          {isImporting ? 'Importing...' : `Import Selected (${selectedItems.length})`}
        </button>
      </div>
    </div>
  );
}