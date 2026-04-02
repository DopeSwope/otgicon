
import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Plus, Trash2, Loader2, MessageSquare } from 'lucide-react';

export default function TestimonialManagementPanel() {
  const [testimonials, setTestimonials] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ quote: '', client_name: '', role: '', service_id: '' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const [tRes, sRes] = await Promise.all([
      supabase.from('otg_testimonials').select('*, otg_services(name)'),
      supabase.from('otg_services').select('id, name')
    ]);
    if (tRes.data) setTestimonials(tRes.data);
    if (sRes.data) {
      setServices(sRes.data);
      if (sRes.data.length > 0) setForm(prev => ({ ...prev, service_id: sRes.data[0].id }));
    }
    setLoading(false);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.quote || !form.client_name) return;
    await supabase.from('otg_testimonials').insert([form]);
    setForm({ ...form, quote: '', client_name: '', role: '' });
    fetchData();
  };

  const handleDelete = async (id) => {
    await supabase.from('otg_testimonials').delete().eq('id', id);
    fetchData();
  };

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-playfair font-bold text-foreground">Testimonials</h2>

      <form onSubmit={handleAdd} className="bg-card p-6 rounded-xl shadow-sm border border-border space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-3">
            <label className="block text-sm font-medium mb-1">Quote</label>
            <textarea 
              value={form.quote}
              onChange={(e) => setForm({ ...form, quote: e.target.value })}
              className="w-full bg-input border border-border rounded-lg px-4 py-2 resize-none" 
              placeholder="What did the client say?"
              required
              rows={3}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Client Name</label>
            <input 
              value={form.client_name}
              onChange={(e) => setForm({ ...form, client_name: e.target.value })}
              className="w-full bg-input border border-border rounded-lg px-4 py-2" 
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Role / Company (Optional)</label>
            <input 
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="w-full bg-input border border-border rounded-lg px-4 py-2" 
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Service</label>
            <select 
              value={form.service_id}
              onChange={(e) => setForm({ ...form, service_id: e.target.value })}
              className="w-full bg-input border border-border rounded-lg px-4 py-2"
            >
              {services.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
        </div>
        <div className="flex justify-end">
          <button type="submit" className="bg-primary text-primary-foreground px-6 py-2 rounded-lg flex items-center gap-2">
            <Plus size={18} /> Add Testimonial
          </button>
        </div>
      </form>

      {loading ? <Loader2 className="animate-spin text-primary" /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {testimonials.map(t => (
            <div key={t.id} className="bg-card p-6 rounded-xl shadow-sm border border-border relative group">
              <MessageSquare className="absolute top-6 right-6 text-foreground/10" size={32} />
              <p className="text-foreground/80 italic mb-4 relative z-10">"{t.quote}"</p>
              <div className="flex justify-between items-end relative z-10">
                <div>
                  <h4 className="font-bold">{t.client_name}</h4>
                  <p className="text-sm text-foreground/60">{t.role}</p>
                  <span className="inline-block mt-2 bg-muted/50 text-foreground/70 px-2 py-0.5 rounded text-xs">
                    {t.otg_services?.name}
                  </span>
                </div>
                <button onClick={() => handleDelete(t.id)} className="text-destructive hover:bg-destructive/10 p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-all">
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
