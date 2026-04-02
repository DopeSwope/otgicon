
import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Plus, Trash2, Loader2, Save } from 'lucide-react';

export default function ServiceManagementPanel() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newService, setNewService] = useState({ name: '', description: '' });

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    setLoading(true);
    const { data } = await supabase.from('otg_services').select('*').order('created_at', { ascending: true });
    if (data) setServices(data);
    setLoading(false);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newService.name) return;
    await supabase.from('otg_services').insert([newService]);
    setNewService({ name: '', description: '' });
    fetchServices();
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this service?')) {
      await supabase.from('otg_services').delete().eq('id', id);
      fetchServices();
    }
  };

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-playfair font-bold text-foreground">Services Management</h2>

      <form onSubmit={handleAdd} className="bg-card p-6 rounded-xl shadow-sm border border-border grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        <div>
          <label className="block text-sm font-medium mb-1">Service Name</label>
          <input 
            value={newService.name}
            onChange={(e) => setNewService({ ...newService, name: e.target.value })}
            className="w-full bg-input border border-border rounded-lg px-4 py-2" 
            placeholder="e.g. Weddings"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          <input 
            value={newService.description}
            onChange={(e) => setNewService({ ...newService, description: e.target.value })}
            className="w-full bg-input border border-border rounded-lg px-4 py-2" 
            placeholder="Short description..."
          />
        </div>
        <button type="submit" className="bg-primary text-primary-foreground px-4 py-2 rounded-lg flex items-center justify-center gap-2 hover:bg-primary/90">
          <Plus size={18} /> Add Service
        </button>
      </form>

      {loading ? <Loader2 className="animate-spin text-primary" /> : (
        <div className="grid grid-cols-1 gap-4">
          {services.map(svc => (
            <div key={svc.id} className="bg-card p-4 rounded-xl shadow-sm border border-border flex justify-between items-center">
              <div>
                <h3 className="font-bold text-lg">{svc.name}</h3>
                <p className="text-foreground/70 text-sm">{svc.description || 'No description'}</p>
              </div>
              <button onClick={() => handleDelete(svc.id)} className="text-destructive hover:bg-destructive/10 p-2 rounded-lg transition-colors">
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
