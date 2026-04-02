
import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Clock, DollarSign } from 'lucide-react';
import { formatDistanceToNow, differenceInHours } from 'date-fns';
import { Badge } from '@/components/ui/badge';

export default function LeadCard({ lead, onClick }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: lead.id, data: { ...lead } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const hoursSinceInquiry = differenceInHours(new Date(), new Date(lead.created_at));
  const isStale = hoursSinceInquiry > 48 && lead.status === 'New';

  const categoryColors = {
    'Commercial': 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    'Documentary': 'bg-purple-500/10 text-purple-500 border-purple-500/20',
    'Event': 'bg-green-500/10 text-green-500 border-green-500/20',
    'Real Estate': 'bg-orange-500/10 text-orange-500 border-orange-500/20',
  };

  const badgeColor = categoryColors[lead.service_category] || 'bg-primary/10 text-primary border-primary/20';

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={(e) => {
        // Prevent click if dragging
        if (!isDragging) onClick(lead);
      }}
      className={`bg-card p-4 rounded-xl border shadow-sm cursor-pointer hover:shadow-md transition-all group ${
        isStale ? 'border-destructive/50 bg-destructive/5' : 'border-border'
      }`}
    >
      <div className="flex justify-between items-start mb-3">
        <h4 className="font-medium text-card-foreground line-clamp-1 flex-1 pr-2">{lead.name}</h4>
        {isStale && (
          <div className="w-2 h-2 rounded-full bg-destructive animate-pulse mt-1.5" title="Needs attention" />
        )}
      </div>
      
      <div className="mb-3">
        <Badge variant="outline" className={`text-xs font-normal ${badgeColor}`}>
          {lead.service_category || 'General'}
        </Badge>
      </div>

      <div className="flex items-center justify-between text-xs text-muted-foreground mt-4 pt-3 border-t border-border/50">
        <div className="flex items-center">
          <Clock className="w-3 h-3 mr-1" />
          <span>{formatDistanceToNow(new Date(lead.created_at), { addSuffix: true })}</span>
        </div>
        {lead.revenue_amount && (
          <div className="flex items-center text-green-600 dark:text-green-400 font-medium">
            <DollarSign className="w-3 h-3" />
            <span>{Number(lead.revenue_amount).toLocaleString()}</span>
          </div>
        )}
      </div>
    </div>
  );
}
