import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Eye, Save } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import CaseStudyPreviewModal from './CaseStudyPreviewModal';

export default function CaseStudyEditorModal({ isOpen, onClose, caseStudy, onSaved }) {
  const [formData, setFormData] = useState({
    title: '', challenge: '', solution: '', results: '',
    testimonial_quote: '', testimonial_author: '', is_published: false
  });
  const [loading, setLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (caseStudy) {
      setFormData({
        title: caseStudy.title || '',
        challenge: caseStudy.challenge || '',
        solution: caseStudy.solution || '',
        results: caseStudy.results || '',
        testimonial_quote: caseStudy.testimonial_quote || '',
        testimonial_author: caseStudy.testimonial_author || '',
        is_published: caseStudy.is_published || false
      });
    }
  }, [caseStudy]);

  const handleSave = async (publishStatus = formData.is_published) => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('case_studies')
        .update({
          ...formData,
          is_published: publishStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', caseStudy.id);

      if (error) throw error;
      setFormData(prev => ({ ...prev, is_published: publishStatus }));
      toast({ title: 'Case study saved successfully' });
      if (onSaved) onSaved();
    } catch (error) {
      toast({ title: 'Failed to save', description: error.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !caseStudy) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-card border border-border rounded-xl shadow-2xl w-full max-w-4xl flex flex-col max-h-[90vh]"
        >
          <div className="flex justify-between items-center p-6 border-b border-border bg-card shrink-0 rounded-t-xl">
            <div>
              <h3 className="font-bold text-xl text-foreground">Edit Case Study</h3>
              <p className="text-sm text-foreground/50 mt-1">Project ID: {caseStudy.project_id}</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowPreview(true)} className="admin-btn-secondary">
                <Eye size={16} /> Preview
              </button>
              <button onClick={onClose} className="p-2 text-foreground/50 hover:text-foreground transition-colors rounded-full hover:bg-muted">
                <X size={20} />
              </button>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-6 custom-scrollbar space-y-6">
            <div>
              <label className="block text-sm font-medium text-foreground/70 mb-1">Title</label>
              <input type="text" className="admin-input text-lg font-bold" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-foreground/70 mb-1">The Challenge</label>
                <textarea className="admin-input h-32" value={formData.challenge} onChange={e => setFormData({...formData, challenge: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground/70 mb-1">The Solution</label>
                <textarea className="admin-input h-32" value={formData.solution} onChange={e => setFormData({...formData, solution: e.target.value})} />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground/70 mb-1">The Results</label>
              <textarea className="admin-input h-32" value={formData.results} onChange={e => setFormData({...formData, results: e.target.value})} />
            </div>

            <div className="p-6 bg-secondary rounded-xl border border-border">
              <h4 className="font-bold text-sm uppercase tracking-wider text-primary mb-4">Client Testimonial</h4>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground/70 mb-1">Quote</label>
                  <textarea className="admin-input h-24" value={formData.testimonial_quote} onChange={e => setFormData({...formData, testimonial_quote: e.target.value})} placeholder="It was amazing working with OFFTHEGROUND..." />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground/70 mb-1">Author / Role</label>
                  <input type="text" className="admin-input" value={formData.testimonial_author} onChange={e => setFormData({...formData, testimonial_author: e.target.value})} placeholder="Jane Doe, CEO" />
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center p-6 border-t border-border bg-card shrink-0 rounded-b-xl">
            <div className="flex items-center gap-3">
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${formData.is_published ? 'bg-green-500/20 text-green-500' : 'bg-yellow-500/20 text-yellow-500'}`}>
                {formData.is_published ? 'Published' : 'Draft'}
              </span>
            </div>
            <div className="flex gap-3">
              <button 
                onClick={() => handleSave(!formData.is_published)} 
                disabled={loading} 
                className="admin-btn-secondary"
              >
                {formData.is_published ? 'Unpublish' : 'Publish'}
              </button>
              <button 
                onClick={() => handleSave(formData.is_published)} 
                disabled={loading} 
                className="admin-btn-primary"
              >
                <Save size={16} /> Save Changes
              </button>
            </div>
          </div>
        </motion.div>

        <CaseStudyPreviewModal 
          isOpen={showPreview} 
          onClose={() => setShowPreview(false)} 
          data={formData} 
        />
      </div>
    </AnimatePresence>
  );
}