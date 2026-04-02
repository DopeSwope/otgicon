
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, Search, Hash, TrendingUp } from 'lucide-react';

export default function SearchIntelligenceDashboard({ metrics }) {
  if (!metrics) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
      <Card className="bg-card">
        <CardHeader className="pb-2 flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-medium text-muted-foreground">Total Searches</CardTitle>
          <Search className="w-4 h-4 text-muted-foreground" />
        </CardHeader>
        <CardContent><div className="text-2xl font-bold">{metrics.totalSearches}</div></CardContent>
      </Card>
      
      <Card className="bg-card">
        <CardHeader className="pb-2 flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-medium text-muted-foreground">Unique Queries</CardTitle>
          <Hash className="w-4 h-4 text-muted-foreground" />
        </CardHeader>
        <CardContent><div className="text-2xl font-bold">{metrics.uniqueQueries}</div></CardContent>
      </Card>

      <Card className="bg-card border-destructive/50">
        <CardHeader className="pb-2 flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-medium text-destructive">Unmatched</CardTitle>
          <AlertCircle className="w-4 h-4 text-destructive" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-destructive">{metrics.unmatchedCount}</div>
          {metrics.unmatchedCount > 10 && <p className="text-xs text-destructive mt-1">Needs attention</p>}
        </CardContent>
      </Card>

      <Card className="bg-card">
        <CardHeader className="pb-2 flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-medium text-muted-foreground">Top Category</CardTitle>
          <TrendingUp className="w-4 h-4 text-primary" />
        </CardHeader>
        <CardContent><div className="text-xl font-bold truncate">{metrics.topService}</div></CardContent>
      </Card>
    </div>
  );
}
