
import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { format, subMonths } from 'date-fns';

export default function RevenueAnalyticsPanel() {
  const [data, setData] = useState({
    totalRevenue: 0,
    avgRevenue: 0,
    conversionRate: 0,
    revenueByCategory: [],
    trendData: [],
    topLeads: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const { data: leads, error } = await supabase.from('leads').select('*');
        if (error) throw error;
        
        const validLeads = leads || [];
        const total = validLeads.reduce((sum, l) => sum + (Number(l.revenue) || 0), 0);
        const avg = validLeads.length > 0 ? total / validLeads.length : 0;
        
        const converted = validLeads.filter(l => l.status === 'converted').length;
        const convRate = validLeads.length > 0 ? (converted / validLeads.length) * 100 : 0;

        const byCat = validLeads.reduce((acc, l) => {
          const cat = l.service_category || 'Other';
          acc[cat] = (acc[cat] || 0) + (Number(l.revenue) || 0);
          return acc;
        }, {});
        
        const catArray = Object.entries(byCat).map(([name, value]) => ({ name, value })).sort((a,b) => b.value - a.value);

        // Monthly trend
        const months = Array.from({length: 12}).map((_, i) => format(subMonths(new Date(), i), 'MMM yyyy')).reverse();
        const trend = months.map(m => ({ name: m, revenue: 0 }));
        
        validLeads.forEach(l => {
          if (!l.created_at) return;
          const leadMonth = format(new Date(l.created_at), 'MMM yyyy');
          const t = trend.find(x => x.name === leadMonth);
          if (t) t.revenue += (Number(l.revenue) || 0);
        });

        const top = [...validLeads].sort((a, b) => (Number(b.revenue) || 0) - (Number(a.revenue) || 0)).slice(0, 5);

        setData({ totalRevenue: total, avgRevenue: avg, conversionRate: convRate, revenueByCategory: catArray, trendData: trend, topLeads: top });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  if (loading) return <div className="p-8 text-center animate-pulse">Loading analytics...</div>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm">Total Revenue</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">${data.totalRevenue.toLocaleString()}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm">Average Revenue / Lead</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">${data.avgRevenue.toLocaleString(undefined, {maximumFractionDigits: 2})}</div></CardContent></Card>
        <Card><CardHeader className="pb-2"><CardTitle className="text-sm">Conversion Rate</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{data.conversionRate.toFixed(1)}%</div></CardContent></Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Revenue by Category</CardTitle></CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.revenueByCategory} layout="vertical" margin={{ left: 40 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={100} />
                <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
                <Bar dataKey="value" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Revenue Trend (12m)</CardTitle></CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.trendData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
                <Line type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Top 5 Leads by Revenue</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data.topLeads.map((l, i) => (
              <div key={l.id} className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="font-bold text-lg text-muted-foreground w-6">#{i+1}</div>
                  <div><p className="font-medium">{l.name}</p><p className="text-sm text-muted-foreground">{l.service_category || 'Other'}</p></div>
                </div>
                <div className="font-bold text-lg">${Number(l.revenue || 0).toLocaleString()}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
