
import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, TrendingUp, DollarSign, LayoutList } from 'lucide-react';
import { format } from 'date-fns';

export default function AdminDashboardOverview() {
  const [stats, setStats] = useState({
    totalLeads: 0,
    newLeadsThisMonth: 0,
    totalRevenue: 0,
    statusBreakdown: {},
    recentLeads: []
  });
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const now = new Date();
      const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

      const [leadsRes, monthLeadsRes, recentRes] = await Promise.all([
        supabase.from('leads').select('revenue, status'),
        supabase.from('leads').select('id', { count: 'exact' }).gte('created_at', firstDayOfMonth),
        supabase.from('leads').select('id, name, email, service_category, revenue, status, created_at').order('created_at', { ascending: false }).limit(10)
      ]);

      const leads = leadsRes.data || [];
      const totalRevenue = leads.reduce((sum, l) => sum + (Number(l.revenue) || 0), 0);
      
      const statusBreakdown = leads.reduce((acc, l) => {
        const status = l.status || 'new';
        acc[status] = (acc[status] || 0) + 1;
        return acc;
      }, {});

      setStats({
        totalLeads: leads.length,
        newLeadsThisMonth: monthLeadsRes.count || 0,
        totalRevenue,
        statusBreakdown,
        recentLeads: recentRes.data || []
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    
    const channel = supabase.channel('leads_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'leads' }, fetchDashboardData)
      .subscribe();
      
    return () => supabase.removeChannel(channel);
  }, []);

  if (loading) return <div className="p-8 text-center"><span className="animate-pulse">Loading dashboard...</span></div>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Total Leads</CardTitle><Users className="w-4 h-4 text-muted-foreground"/></CardHeader>
          <CardContent><div className="text-2xl font-bold">{stats.totalLeads}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">New Leads (This Month)</CardTitle><TrendingUp className="w-4 h-4 text-muted-foreground"/></CardHeader>
          <CardContent><div className="text-2xl font-bold">{stats.newLeadsThisMonth}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Total Revenue</CardTitle><DollarSign className="w-4 h-4 text-muted-foreground"/></CardHeader>
          <CardContent><div className="text-2xl font-bold">${stats.totalRevenue.toLocaleString()}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium">Converted Leads</CardTitle><LayoutList className="w-4 h-4 text-muted-foreground"/></CardHeader>
          <CardContent><div className="text-2xl font-bold">{stats.statusBreakdown['converted'] || 0}</div></CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Recent Leads</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-4">
            {stats.recentLeads.map(lead => (
              <div key={lead.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <p className="font-medium">{lead.name}</p>
                  <p className="text-sm text-muted-foreground">{lead.email} • {lead.service_category}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold">${Number(lead.revenue || 0).toLocaleString()}</p>
                  <p className="text-xs uppercase tracking-wider">{lead.status}</p>
                </div>
              </div>
            ))}
            {stats.recentLeads.length === 0 && <p className="text-muted-foreground">No leads found.</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
