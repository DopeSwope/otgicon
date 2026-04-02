
import React from 'react';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AdminDashboardOverview from '@/components/AdminDashboardOverview';
import RevenueAnalyticsPanel from '@/components/RevenueAnalyticsPanel';
import LeadsPage from '@/pages/LeadsPage';

export default function AdminDashboard() {
  const { user } = useAdminAuth();

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-playfair font-bold text-foreground">Welcome back, {user?.name?.split(' ')[0] || 'Admin'}</h1>
          <p className="text-muted-foreground">Here's what's happening with your business today.</p>
        </div>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="revenue">Revenue Analytics</TabsTrigger>
          <TabsTrigger value="leads">Leads Management</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-6">
          <AdminDashboardOverview />
        </TabsContent>

        <TabsContent value="revenue" className="space-y-6">
          <RevenueAnalyticsPanel />
        </TabsContent>

        <TabsContent value="leads" className="m-0 border-none outline-none">
          <div className="bg-card border rounded-xl overflow-hidden shadow-sm">
             <LeadsPage />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
