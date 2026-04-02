
import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Loader2, Plus, Edit, Trash2 } from 'lucide-react';
import CaseStudyFormModal from './CaseStudyFormModal';
import { useToast } from '@/components/ui/use-toast';

export default function CaseStudiesManagementPanel() {
  const [studies, setStudies] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudy, setEditingStudy] = useState(null);
  const { toast } = useToast();

  const fetchData = async () => {
    setLoading(true);
    const [studiesRes, projRes] = await Promise.all([
      supabase.from('case_studies').select('*, projects(title)').order('created_at', { ascending: false }),
      supabase.from('portfolio_projects').select('id, title')
    ]);
      
    if (!studiesRes.error) setStudies(studiesRes.data || []);
    if (!projRes.error) setProjects(projRes.data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this case study?')) return;
    const { error } = await supabase.from('case_studies').delete().eq('id', id);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      fetchData();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Case Studies</h2>
        <Button onClick={() => { setEditingStudy(null); setIsModalOpen(true); }}>
          <Plus className="w-4 h-4 mr-2" /> New Case Study
        </Button>
      </div>

      <div className="bg-card border rounded-xl overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Project</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={4} className="text-center py-8"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></TableCell></TableRow>
            ) : studies.length === 0 ? (
              <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">No case studies found.</TableCell></TableRow>
            ) : (
              studies.map(s => (
                <TableRow key={s.id}>
                  <TableCell className="font-medium">{s.title}</TableCell>
                  <TableCell>{s.projects?.title || 'N/A'}</TableCell>
                  <TableCell>
                    <Badge variant={s.is_published ? "default" : "secondary"}>
                      {s.is_published ? 'Published' : 'Draft'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => { setEditingStudy(s); setIsModalOpen(true); }}><Edit className="w-4 h-4" /></Button>
                    <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(s.id)}><Trash2 className="w-4 h-4" /></Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <CaseStudyFormModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        initialData={editingStudy} 
        projects={projects}
        onSuccess={fetchData} 
      />
    </div>
  );
}
