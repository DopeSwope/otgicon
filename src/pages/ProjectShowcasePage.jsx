import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/customSupabaseClient';
import StickyNavigation from '@/components/StickyNavigation';
import MediaGallery from '@/components/MediaGallery';
import CTASection from '@/components/CTASection';
import { motion } from 'framer-motion';
import { ArrowLeft, BookOpen } from 'lucide-react';

export default function ProjectShowcasePage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [media, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      // Fetch portfolio project
      const { data: pData } = await supabase
        .from('portfolio_projects')
        .select('*, projects(title)')
        .eq('id', projectId)
        .single();
        
      if (pData) {
        setProject(pData);
        // Fetch related media using underlying project_id
        const { data: mData } = await supabase
          .from('project_media')
          .select('*')
          .eq('project_id', pData.project_id);
        setMedia(mData || []);
      }
      setLoading(false);
    }
    fetchData();
  }, [projectId]);

  if (loading) return <div className="min-h-screen bg-background text-white flex items-center justify-center">Loading...</div>;
  if (!project) return <div className="min-h-screen bg-background text-white flex items-center justify-center">Project not found</div>;

  return (
    <div className="min-h-screen bg-background">
      <StickyNavigation />
      
      <main className="pt-32 pb-24 max-w-7xl mx-auto px-6">
        <button onClick={() => navigate('/portfolio')} className="text-foreground/50 hover:text-primary flex items-center gap-2 mb-12 text-sm font-bold uppercase tracking-wider transition-colors">
          <ArrowLeft size={16} /> Back to Portfolio
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Details Sidebar */}
          <div className="lg:col-span-1 space-y-8">
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
              <span className="text-xs font-bold uppercase tracking-widest text-primary mb-2 block">{project.category}</span>
              <h1 className="text-4xl lg:text-5xl font-bold mb-4">{project.title}</h1>
              <p className="text-foreground/70 leading-relaxed font-serif text-lg">{project.description}</p>
            </motion.div>

            <div className="pt-8 border-t border-border">
              <button 
                onClick={() => alert('Case Study navigation linked here')}
                className="w-full bg-secondary hover:bg-muted text-foreground px-6 py-4 rounded-xl flex items-center justify-center gap-3 font-bold uppercase tracking-wider text-sm transition-colors"
              >
                <BookOpen size={18} /> View Case Study
              </button>
            </div>
          </div>

          {/* Main Media Area */}
          <div className="lg:col-span-2 space-y-12">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="aspect-video rounded-2xl overflow-hidden bg-card border border-border">
              <img src={project.featured_image_url} alt={project.title} className="w-full h-full object-cover" />
            </motion.div>
            
            <div>
              <h3 className="text-xl font-bold mb-6">Project Gallery</h3>
              <MediaGallery media={media} />
            </div>
          </div>
        </div>
      </main>

      <CTASection />
    </div>
  );
}