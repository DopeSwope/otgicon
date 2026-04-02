
import React, { useState, useEffect } from 'react';
import { useLeads } from '@/hooks/useLeads';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Loader2, Trash2, RefreshCw, ArrowUpDown } from 'lucide-react';
import LeadDetailModal from '@/components/LeadDetailModal';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

export default function LeadsPage() {
  const { leads, loading, error, fetchLeads, deleteLead } = useLeads();
  const [data, setData] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedLeadId, setSelectedLeadId] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: 'created_at', direction: 'desc' });

  const loadData = async () => {
    const fetchedLeads = await fetchLeads({ status: statusFilter });
    setData(fetchedLeads);
  };

  useEffect(() => {
    loadData();
  }, [statusFilter, fetchLeads]);

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this lead?")) {
      const res = await deleteLead(id);
      if (res.success) {
        loadData();
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'new': return 'bg-blue-500/10 text-blue-500';
      case 'contacted': return 'bg-yellow-500/10 text-yellow-500';
      case 'converted': return 'bg-green-500/10 text-green-500';
      case 'rejected': return 'bg-red-500/10 text-red-500';
      default: return 'bg-gray-500/10 text-gray-500';
    }
  };

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
    setSortConfig({ key, direction });
  };

  const sortedData = React.useMemo(() => {
    let sortable = [...data];
    if (sortConfig !== null) {
      sortable.sort((a, b) => {
        let aVal = a[sortConfig.key];
        let bVal = b[sortConfig.key];
        if (sortConfig.key === 'revenue' || sortConfig.key === 'budget') {
          aVal = Number(aVal) || 0;
          bVal = Number(bVal) || 0;
        }
        if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return sortable;
  }, [data, sortConfig]);

  const totalRevenue = data.reduce((sum, l) => sum + (Number(l.revenue) || 0), 0);
  
  const revenueByStatus = data.reduce((acc, l) => {
    const status = l.status || 'new';
    acc[status] = (acc[status] || 0) + (Number(l.revenue) || 0);
    return acc;
  }, {});

  const revenueByCategory = data.reduce((acc, l) => {
    const cat = l.service_category || 'Other';
    acc[cat] = (acc[cat] || 0) + (Number(l.revenue) || 0);
    return acc;
  }, {});

  return (
    <div className="h-[calc(100vh-80px)] flex flex-col space-y-6 bg-background">
      <div className="p-6 shrink-0 bg-card border-b">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-playfair font-bold text-foreground">Leads Management</h1>
            <p className="text-muted-foreground mt-1">Manage and track your incoming business inquiries.</p>
          </div>
          <div className="flex items-center gap-4">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px] bg-background">
                <SelectValue placeholder="Filter by Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="new">New</SelectItem>
                <SelectItem value="contacted">Contacted</SelectItem>
                <SelectItem value="converted">Converted</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon" onClick={loadData}>
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
           <div className="border rounded-lg p-3 bg-muted/20">
             <div className="text-muted-foreground font-medium mb-1">Overview</div>
             <div>Total Leads: {data.length}</div>
             <div className="font-bold text-primary">Total Revenue: ${totalRevenue.toLocaleString()}</div>
           </div>
           <div className="border rounded-lg p-3 bg-muted/20">
             <div className="text-muted-foreground font-medium mb-1">Rev by Status</div>
             {Object.entries(revenueByStatus).map(([k, v]) => (
               <div key={k} className="capitalize flex justify-between"><span>{k}:</span> <span>${v.toLocaleString()}</span></div>
             ))}
           </div>
           <div className="border rounded-lg p-3 bg-muted/20">
             <div className="text-muted-foreground font-medium mb-1">Rev by Category</div>
             {Object.entries(revenueByCategory).slice(0,3).map(([k, v]) => (
               <div key={k} className="truncate flex justify-between"><span>{k}:</span> <span>${v.toLocaleString()}</span></div>
             ))}
           </div>
        </div>
      </div>

      <div className="flex-1 overflow-hidden bg-card border border-border mx-6 mb-6 rounded-xl">
        {error ? (
          <div className="flex flex-col items-center justify-center h-full space-y-4">
            <p className="text-destructive">Failed to load leads.</p>
            <Button onClick={loadData}>Retry</Button>
          </div>
        ) : (
          <div className="overflow-y-auto h-full">
            <Table>
              <TableHeader className="sticky top-0 bg-card z-10 shadow-sm">
                <TableRow>
                  <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSort('name')}>
                    Name <ArrowUpDown className="inline w-3 h-3 ml-1" />
                  </TableHead>
                  <TableHead>Email / Phone</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSort('budget')}>
                    Budget <ArrowUpDown className="inline w-3 h-3 ml-1" />
                  </TableHead>
                  <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSort('revenue')}>
                    Revenue <ArrowUpDown className="inline w-3 h-3 ml-1" />
                  </TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSort('created_at')}>
                    Date Added <ArrowUpDown className="inline w-3 h-3 ml-1" />
                  </TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading && data.length === 0 ? (
                  Array(5).fill(0).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell></TableCell>
                    </TableRow>
                  ))
                ) : data.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">
                      No leads found.
                    </TableCell>
                  </TableRow>
                ) : (
                  sortedData.map((lead) => (
                    <TableRow 
                      key={lead.id} 
                      className="cursor-pointer hover:bg-muted/50 transition-colors"
                      onClick={() => setSelectedLeadId(lead.id)}
                    >
                      <TableCell className="font-medium">{lead.name}</TableCell>
                      <TableCell>
                        <div className="flex flex-col text-sm">
                          <span>{lead.email}</span>
                          <span className="text-muted-foreground">{lead.phone}</span>
                        </div>
                      </TableCell>
                      <TableCell>{lead.service_category || '-'}</TableCell>
                      <TableCell className="currency-text text-muted-foreground">
                        {lead.budget ? `$${Number(lead.budget).toLocaleString()}` : '-'}
                      </TableCell>
                      <TableCell className="currency-text font-medium text-foreground">
                        {lead.revenue ? `$${Number(lead.revenue).toLocaleString()}` : '-'}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={getStatusColor(lead.status)}>
                          {lead.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm">
                        {new Date(lead.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="text-destructive hover:bg-destructive/10"
                          onClick={(e) => handleDelete(e, lead.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      <LeadDetailModal 
        leadId={selectedLeadId} 
        isOpen={!!selectedLeadId} 
        onClose={() => setSelectedLeadId(null)}
        onUpdated={loadData}
      />
    </div>
  );
}
