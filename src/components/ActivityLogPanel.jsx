
import React from 'react';
import { formatDistanceToNow } from 'date-fns';
import { Activity } from 'lucide-react';

export default function ActivityLogPanel({ activity }) {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Activity Log</h3>
      
      <div className="space-y-4">
        {activity.map((item, idx) => (
          <div key={item.id || idx} className="flex gap-4 p-4 bg-card border border-border rounded-xl shadow-sm">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <Activity className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-foreground">
                <span className="font-semibold">{item.admin_users?.name || 'User'}</span>{' '}
                {item.action}{' '}
                <span className="font-medium text-foreground">{item.entity_type}</span>
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {item.created_at ? formatDistanceToNow(new Date(item.created_at), { addSuffix: true }) : 'Just now'}
              </p>
            </div>
          </div>
        ))}
        {activity.length === 0 && (
          <div className="p-8 text-center text-muted-foreground border-2 border-dashed border-border rounded-xl">
            No recent activity found.
          </div>
        )}
      </div>
    </div>
  );
}
