
import React, { useState, useEffect } from 'react';
import { useKeywords } from '@/hooks/useKeywords';
import { useServices } from '@/hooks/useServices';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import SearchIntelligenceDashboard from '@/components/SearchIntelligenceDashboard';
import KeywordMappingModal from '@/components/KeywordMappingModal';
import { useToast } from '@/components/ui/use-toast';

export default function KeywordsPage() {
  const { keywords, searchLogs, metrics, loading, fetchKeywords, createKeyword, deleteKeyword, fetchSearchLogs } = useKeywords();
  const { services, fetchServices } = useServices();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedQuery, setSelectedQuery] = useState(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchKeywords();
    fetchSearchLogs();
    fetchServices();
  }, [fetchKeywords, fetchSearchLogs, fetchServices]);

  const handleCreateMapping = async (data) => {
    const res = await createKeyword(data);
    if (res.success) {
      toast({ title: 'Mapping created' });
    } else {
      toast({ title: 'Error', description: res.error, variant: 'destructive' });
    }
  };

  const handleDelete = async (id) => {
    const res = await deleteKeyword(id);
    if (res.success) toast({ title: 'Deleted successfully' });
  };

  if (loading && keywords.length === 0) {
    return <div className="flex h-64 items-center justify-center"><Loader2 className="w-8 h-8 animate-spin" /></div>;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in">
      <div>
        <h1 className="text-3xl font-playfair font-bold">Search & Keywords</h1>
        <p className="text-muted-foreground mt-1">Manage keyword routing and view search intelligence.</p>
      </div>

      <SearchIntelligenceDashboard metrics={metrics} />

      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Active Mappings</h2>
        <Button onClick={() => { setSelectedQuery(null); setIsModalOpen(true); }}>
          <Plus className="w-4 h-4 mr-2" /> New Mapping
        </Button>
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead>Keyword / Phrase</TableHead>
              <TableHead>Routes To</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {keywords.map(kw => (
              <TableRow key={kw.id}>
                <TableCell className="font-medium">{kw.keyword}</TableCell>
                <TableCell><Badge variant="outline">{kw.otg_services?.name || 'Unknown'}</Badge></TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(kw.id)} className="text-destructive hover:text-destructive hover:bg-destructive/10">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {keywords.length === 0 && (
              <TableRow><TableCell colSpan={3} className="text-center py-8 text-muted-foreground">No keywords mapped yet.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className="pt-8">
        <h2 className="text-xl font-semibold mb-4">Recent Unmatched Queries</h2>
        <div className="bg-card rounded-xl border border-destructive/20 overflow-hidden">
          <Table>
            <TableHeader className="bg-destructive/5 text-destructive">
              <TableRow>
                <TableHead>Query</TableHead>
                <TableHead>Frequency</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {searchLogs.filter(l => !l.matched).map(log => (
                <TableRow key={log.id}>
                  <TableCell className="font-medium">{log.query}</TableCell>
                  <TableCell>{log.frequency}</TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant="secondary" onClick={() => { setSelectedQuery({ keyword: log.query }); setIsModalOpen(true); }}>
                      Map Keyword
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <KeywordMappingModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleCreateMapping}
        services={services}
        initialData={selectedQuery}
      />
    </div>
  );
}
