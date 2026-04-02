
import React, { useEffect, useState } from 'react';
import { useAdminSettings } from '@/hooks/useAdminSettings';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit2, Trash2, GripVertical } from 'lucide-react';
import { DndContext, closestCenter } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useToast } from '@/components/ui/use-toast';
import FormFieldEditorModal from '@/components/FormFieldEditorModal';
import BookingFormPreview from '@/components/BookingFormPreview';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

const SortableRow = ({ field, onEdit, onDelete }) => {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: field.id });
  const style = { transform: CSS.Transform.toString(transform), transition };

  return (
    <div ref={setNodeRef} style={style} className="flex items-center gap-4 p-3 bg-card border border-border rounded-lg mb-2 shadow-sm group">
      <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing p-1 text-muted-foreground hover:text-foreground">
        <GripVertical className="w-5 h-5" />
      </div>
      <div className="flex-1 grid grid-cols-3 gap-4 items-center">
        <div className="font-medium flex items-center gap-2">
          {field.name} {field.is_required && <span className="text-destructive">*</span>}
          {field.is_default && <Badge variant="secondary" className="text-[10px] h-5">Default</Badge>}
        </div>
        <div className="text-muted-foreground capitalize text-sm">{field.type}</div>
        <div className="text-right flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button variant="ghost" size="icon" onClick={() => onEdit(field)}><Edit2 className="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon" onClick={() => onDelete(field.id)} disabled={field.is_default} className="text-destructive hover:text-destructive hover:bg-destructive/10">
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default function BookingFormSettingsPage() {
  const { fields, loading, fetchFields, saveField, deleteField, reorderFields } = useAdminSettings();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingField, setEditingField] = useState(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchFields();
  }, [fetchFields]);

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (active.id !== over.id) {
      const oldIndex = fields.findIndex((f) => f.id === active.id);
      const newIndex = fields.findIndex((f) => f.id === over.id);
      
      const newFields = [...fields];
      const [moved] = newFields.splice(oldIndex, 1);
      newFields.splice(newIndex, 0, moved);
      
      reorderFields(newFields.map(f => f.id));
    }
  };

  const handleSave = async (data) => {
    const res = await saveField(data);
    if (res.success) {
      toast({ title: 'Field saved successfully' });
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-playfair font-bold">Booking Form</h1>
        <p className="text-muted-foreground mt-1">Customize the fields clients see when requesting a project.</p>
      </div>

      <Tabs defaultValue="fields">
        <TabsList>
          <TabsTrigger value="fields">Form Fields</TabsTrigger>
          <TabsTrigger value="emails">Auto-Replies</TabsTrigger>
        </TabsList>

        <TabsContent value="fields" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-lg">Manage Fields</h3>
                <Button size="sm" onClick={() => { setEditingField(null); setIsModalOpen(true); }}>
                  <Plus className="w-4 h-4 mr-2" /> Add Field
                </Button>
              </div>
              
              <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={fields.map(f => f.id)} strategy={verticalListSortingStrategy}>
                  <div className="space-y-1">
                    {fields.map((field) => (
                      <SortableRow key={field.id} field={field} onEdit={(f) => { setEditingField(f); setIsModalOpen(true); }} onDelete={deleteField} />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            </div>

            <div>
              <div className="sticky top-24">
                <BookingFormPreview fields={fields} />
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="emails" className="mt-6">
          <div className="bg-card border border-border rounded-xl p-8 text-center text-muted-foreground">
            <p>Email Template Editor</p>
            <Button className="mt-4" onClick={() => toast({ title: "🚧 Feature coming soon!" })}>Edit Templates</Button>
          </div>
        </TabsContent>
      </Tabs>

      <FormFieldEditorModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        initialData={editingField} 
        onSave={handleSave} 
      />
    </div>
  );
}
