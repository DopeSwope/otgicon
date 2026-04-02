
import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Plus, Trash2, Loader2 } from 'lucide-react';

export default function KeywordManagementPanel() {
  const [keywords, setKeywords] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newKeyword, setNewKeyword] = useState('');
  const [selectedService, setSelectedService] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const [kwRes, svRes] = await Promise.all([
      supabase.from('otg_keywords').select('*, otg_services(name)'),
      supabase.from('otg_services').select('id, name')
    ]);
    if (kwRes.data) setKeywords(kwRes.data);
    if (svRes.data) {
      setServices(svRes.data);
      if (svRes.data.length > 0) setSelectedService(svRes.data[0].id);
    }
    setLoading(false);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newKeyword || !selectedService) return;
    await supabase.from('otg_keywords').insert([{ keyword: newKeyword, service_id: selectedService }]);
    setNewKeyword('');
    fetchData();
  };

  const handleDelete = async (id) => {
    await supabase.from('otg_keywords').delete().eq('id', id);
    fetchData();
  };

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-playfair font-bold text-foreground">Keyword Mapping</h2>

      <form onSubmit={handleAdd} className="bg-card p-6 rounded-xl shadow-sm border border-border flex flex-wrap gap-4 items-end">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm font-medium mb-1">Keyword</label>
          <input 
            value={newKeyword}
            onChange={(e) => setNewKeyword(e.target.value)}
            className="w-full bg-input border border-border rounded-lg px-4 py-2" 
            placeholder="e.g. bridal shoot"
            required
          />
        </div>
        <div className="flex-1 min-w-[200px]">
          <label className="block text-sm font-medium mb-1">Target Service</label>
          <select 
            value={selectedService}
            onChange={(e) => setSelectedService(e.target.value)}
            className="w-full bg-input border border-border rounded-lg px-4 py-2"
          >
            {services.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <button type="submit" className="bg-primary text-primary-foreground px-4 py-2 rounded-lg flex items-center justify-center gap-2">
          <Plus size={18} /> Add
        </button>
      </form>

      {loading ? <Loader2 className="animate-spin text-primary" /> : (
        <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/50 text-foreground/70">
              <tr>
                <th className="p-4 font-medium">Keyword</th>
                <th className="p-4 font-medium">Mapped Service</th>
                <th className="p-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {keywords.map(kw => (
                <tr key={kw.id} className="hover:bg-muted/20 transition-colors">
                  <td className="p-4">{kw.keyword}</td>
                  <td className="p-4">
                    <span className="bg-secondary/20 text-secondary px-2 py-1 rounded-full text-xs font-medium">
                      {kw.otg_services?.name || 'Unknown'}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button onClick={() => handleDelete(kw.id)} className="text-destructive hover:bg-destructive/10 p-2 rounded-lg">
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
              {keywords.length === 0 && (
                <tr><td colSpan="3" className="p-4 text-center text-foreground/50">No keywords found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
