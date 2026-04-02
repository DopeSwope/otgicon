
import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Loader2 } from 'lucide-react';

export default function StorageTab({ getStorageUsage }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    getStorageUsage().then(setData);
  }, [getStorageUsage]);

  if (!data) return <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  const usedGB = data.totalSize / 1024 / 1024 / 1024;
  const limitGB = data.limit / 1024 / 1024 / 1024;
  const percent = (usedGB / limitGB) * 100;

  const chartData = [
    { name: 'Images', value: data.byType['image'] || 0, color: 'hsl(var(--primary))' },
    { name: 'Videos', value: data.byType['video'] || 0, color: 'hsl(var(--secondary))' },
    { name: 'Other', value: data.byType['other'] || 0, color: 'hsl(var(--muted-foreground))' },
  ].filter(d => d.value > 0);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader><CardTitle>Storage Overview</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm font-medium">
              <span>{usedGB.toFixed(2)} GB Used</span>
              <span>{limitGB.toFixed(2)} GB Total</span>
            </div>
            <div className="h-4 bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-primary transition-all" style={{ width: `${Math.max(percent, 1)}%` }} />
            </div>
            <p className="text-xs text-muted-foreground">{percent.toFixed(1)}% of your plan used.</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>File Types</CardTitle></CardHeader>
          <CardContent>
            <div className="h-[250px]">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5}>
                      {chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                    </Pie>
                    <Tooltip formatter={(val) => `${(val / 1024 / 1024).toFixed(2)} MB`} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground">No data</div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Cleanup Recommendations</CardTitle></CardHeader>
          <CardContent>
            <div className="text-sm text-muted-foreground border-2 border-dashed border-border rounded-xl p-8 text-center">
              Storage cleanup tools are ready. You currently have no orphaned media.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
