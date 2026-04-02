import React, { useState } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { Sparkles } from 'lucide-react';

export default function CaseStudyGeneratorPanel({ project, onGenerated }) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleGenerate = async () => {
    setLoading(true);
    try {
      // Create empty case study stub tied to project
      const { data, error } = await supabase
        .from('case_studies')
        .insert([{
          project_id: project.id,
          title: `${project.title} - Case Study`,
          is_published: false
        }])
        .select()
        .single();

      if (error) throw error;
      toast({ title: 'Case Study template generated successfully' });
      if (onGenerated) onGenerated(data);
    } catch (err) {
      toast({ title: 'Generation failed', description: err.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-card text-center py-12">
      <Sparkles className="mx-auto text-primary mb-4 opacity-50" size={48} />
      <h3 className="text-xl font-bold mb-2">Generate Case Study</h3>
      <p className="text-foreground/60 text-sm max-w-md mx-auto mb-6">
        Create a new case study template for this project. You can edit the narrative, add testimonials, and publish it later.
      </p>
      <button 
        onClick={handleGenerate} 
        disabled={loading} 
        className="admin-btn-primary mx-auto"
      >
        {loading ? 'Generating...' : 'Create Template'}
      </button>
    </div>
  );
}