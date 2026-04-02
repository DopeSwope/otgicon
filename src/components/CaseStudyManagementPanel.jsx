import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import CaseStudyEditorModal from './CaseStudyEditorModal';
import { Edit, Trash2 } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

export default function CaseStudyManagementPanel() {
  const [caseStudies, setCaseStudies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingStudy, setEditingStudy] = useState(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchCaseStudies();
  }, []);

  const fetchCaseStudies = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('case_studies')
      .select('*, projects(title)')
      .order('created_at', { ascending: false });
    
    setCaseStudies(data || []);
    setLoading(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this case study?")) return;
    
    const { error } = await supabase.from('case_studies').delete().eq('id', id);
    if (error) {
      toast({ title: "Error deleting", variant: "destructive" });
    } else {
      toast({ title: "Deleted successfully" });
      fetchCaseStudies();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold">Manage Case Studies</h3>
      </div>

      <div className="admin-card p-0 overflow-hidden">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-secondary border-b border-border text-foreground/60 uppercase tracking-wider text-xs">
            <tr>
              <th className="p-4 font-medium">Title</th>
              <th className="p-4 font-medium">Project</th>
              <th className="p-4 font-medium">Status</th>
              <th className="p-4 font-medium">Date Created</th>
              <th className="p-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loading ? (
              <tr><td colSpan="5" className="p-8 text-center text-foreground/40">Loading...</td></tr>
            ) : caseStudies.map(cs => (
              <tr key={cs.id} className="hover:bg-muted/30 transition-colors">
                <td className="p-4 font-bold">{cs.title}</td>
                <td className="p-4 text-foreground/70">{cs.projects?.title}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded-full text-[10px] uppercase font-bold tracking-wider ${
                    cs.is_published ? 'bg-green-500/20 text-green-500' : 'bg-yellow-500/20 text-yellow-500'
                  }`}>
                    {cs.is_published ? 'Published' : 'Draft'}
                  </span>
                </td>
                <td className="p-4 text-foreground/50">{new Date(cs.created_at).toLocaleDateString()}</td>
                <td className="p-4 text-right flex justify-end gap-2">
                  <button 
                    onClick={() => setEditingStudy(cs)}
                    className="p-2 text-foreground/50 hover:text-foreground hover:bg-muted rounded-md transition-colors"
                  >
                    <Edit size={16} />
                  </button>
                  <button 
                    onClick={() => handleDelete(cs.id)}
                    className="p-2 text-foreground/50 hover:text-destructive hover:bg-destructive/10 rounded-md transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <CaseStudyEditorModal 
        isOpen={!!editingStudy}
        onClose={() => setEditingStudy(null)}
        caseStudy={editingStudy}
        onSaved={fetchCaseStudies}
      />
    </div>
  );
}