
import React from 'react';
import {
  DndContext,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import LeadCard from './LeadCard';

const COLUMNS = ['New', 'Contacted', 'Proposal Sent', 'Booked', 'Completed', 'Archived'];

export default function LeadsKanbanBoard({ leads, onLeadClick, onStatusChange }) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor)
  );

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over) return;

    const leadId = active.id;
    const newStatus = over.id; // column ID is the status name

    const lead = leads.find(l => l.id === leadId);
    if (lead && lead.status !== newStatus) {
      onStatusChange(leadId, newStatus);
    }
  };

  return (
    <div className="h-full w-full overflow-x-auto pb-4">
      <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
        <div className="flex gap-6 h-full min-w-max p-2">
          {COLUMNS.map(columnId => {
            const columnLeads = leads.filter(l => l.status === columnId);
            
            return (
              <div key={columnId} className="w-[320px] flex flex-col bg-muted/20 rounded-xl border border-border shrink-0">
                <div className="p-4 border-b border-border flex justify-between items-center bg-card rounded-t-xl shrink-0">
                  <h3 className="font-semibold text-sm text-foreground">{columnId}</h3>
                  <span className="bg-muted text-muted-foreground text-xs font-medium px-2 py-0.5 rounded-full">
                    {columnLeads.length}
                  </span>
                </div>
                
                <div className="flex-1 p-3 overflow-y-auto min-h-[150px]">
                  <SortableContext
                    id={columnId}
                    items={columnLeads.map(l => l.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <div className="space-y-3 min-h-[50px]">
                      {columnLeads.map(lead => (
                        <LeadCard key={lead.id} lead={lead} onClick={onLeadClick} />
                      ))}
                      {columnLeads.length === 0 && (
                        <div className="h-full min-h-[100px] border-2 border-dashed border-border/50 rounded-xl flex items-center justify-center text-muted-foreground/50 text-sm">
                          Drop here
                        </div>
                      )}
                    </div>
                  </SortableContext>
                </div>
              </div>
            );
          })}
        </div>
      </DndContext>
    </div>
  );
}
