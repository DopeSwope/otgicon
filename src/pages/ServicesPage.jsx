
import React from 'react';
import ServicesManagementPanel from '@/components/ServicesManagementPanel';

export default function ServicesPage() {
  return (
    <div className="space-y-6 animate-in fade-in">
      <div>
        <h1 className="text-3xl font-playfair font-bold">Services Management</h1>
        <p className="text-muted-foreground">Manage the services offered on your booking form and site.</p>
      </div>
      <ServicesManagementPanel />
    </div>
  );
}
