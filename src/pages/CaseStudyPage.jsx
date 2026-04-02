import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/customSupabaseClient';
import StickyNavigation from '@/components/StickyNavigation';
import CaseStudyHero from '@/components/CaseStudyHero';
import TestimonialSection from '@/components/TestimonialSection';
import CTASection from '@/components/CTASection';
import { ArrowLeft } from 'lucide-react';

export default function CaseStudyPage() {
  const { caseStudyId } = useParams();
  const navigate = useNavigate();
  const [caseStudy, setCaseStudy] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCaseStudy() {
      const { data } = await supabase
        .from('case_studies')
        .select('*, projects(title)')
        .eq('id', caseStudyId)
        .single();
      
      setCaseStudy(data);
      setLoading(false);
    }
    fetchCaseStudy();
  }, [caseStudyId]);

  if (loading) return <div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>;
  if (!caseStudy) return <div className="min-h-screen bg-background flex items-center justify-center">Case Study not found</div>;

  return (
    <div className="min-h-screen bg-background">
      <StickyNavigation />
      
      <div className="fixed top-24 left-6 z-40">
        <button onClick={() => navigate('/portfolio')} className="text-foreground/50 hover:text-primary flex items-center gap-2 text-sm font-bold uppercase tracking-wider transition-colors bg-background/50 backdrop-blur px-4 py-2 rounded-full border border-border">
          <ArrowLeft size={16} /> Back
        </button>
      </div>

      <CaseStudyHero 
        title={caseStudy.title}
        clientName={caseStudy.testimonial_author?.split(',')[0]} 
        category="Case Study"
      />
      
      <main className="py-24 max-w-4xl mx-auto px-6 space-y-24">
        {caseStudy.challenge && (
          <section>
            <h2 className="text-sm font-bold uppercase tracking-widest text-primary mb-6">The Challenge</h2>
            <p className="text-2xl text-foreground/90 leading-relaxed font-serif">{caseStudy.challenge}</p>
          </section>
        )}
        
        {caseStudy.solution && (
          <section>
            <h2 className="text-sm font-bold uppercase tracking-widest text-primary mb-6">The Solution</h2>
            <p className="text-lg text-foreground/70 leading-relaxed">{caseStudy.solution}</p>
          </section>
        )}
        
        {caseStudy.results && (
          <section>
            <h2 className="text-sm font-bold uppercase tracking-widest text-primary mb-6">The Results</h2>
            <p className="text-lg text-foreground/70 leading-relaxed">{caseStudy.results}</p>
          </section>
        )}
      </main>

      <TestimonialSection quote={caseStudy.testimonial_quote} author={caseStudy.testimonial_author} />
      <CTASection />
    </div>
  );
}