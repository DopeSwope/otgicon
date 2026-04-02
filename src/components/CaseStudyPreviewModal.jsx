import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ExternalLink } from 'lucide-react';
import CaseStudyHero from './CaseStudyHero';
import TestimonialSection from './TestimonialSection';
import CTASection from './CTASection';

export default function CaseStudyPreviewModal({ isOpen, onClose, data }) {
  if (!data) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex flex-col bg-background">
          <div className="flex justify-between items-center px-6 py-4 border-b border-border bg-card shrink-0">
            <div className="flex items-center gap-3">
              <h3 className="font-bold">Preview Mode</h3>
              <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded-full uppercase font-bold tracking-wider">
                Live View
              </span>
            </div>
            <div className="flex items-center gap-4">
              <button className="text-sm text-foreground/60 hover:text-foreground flex items-center gap-2">
                <ExternalLink size={16} /> Open in new tab
              </button>
              <button onClick={onClose} className="p-2 bg-secondary rounded-full hover:bg-muted text-foreground transition-colors">
                <X size={20} />
              </button>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto custom-scrollbar relative">
            {/* Mock Page Container */}
            <div className="min-h-full">
              <CaseStudyHero 
                title={data.title}
                clientName={data.testimonial_author?.split(',')[0]} 
                category="Case Study"
              />
              
              <section className="py-24 max-w-4xl mx-auto px-6 space-y-20">
                {data.challenge && (
                  <div>
                    <h2 className="text-sm font-bold uppercase tracking-widest text-primary mb-6">The Challenge</h2>
                    <p className="text-xl text-foreground/80 leading-relaxed font-serif">{data.challenge}</p>
                  </div>
                )}
                
                {data.solution && (
                  <div>
                    <h2 className="text-sm font-bold uppercase tracking-widest text-primary mb-6">The Solution</h2>
                    <p className="text-lg text-foreground/70 leading-relaxed">{data.solution}</p>
                  </div>
                )}
                
                {data.results && (
                  <div>
                    <h2 className="text-sm font-bold uppercase tracking-widest text-primary mb-6">The Results</h2>
                    <p className="text-lg text-foreground/70 leading-relaxed">{data.results}</p>
                  </div>
                )}
              </section>

              <TestimonialSection quote={data.testimonial_quote} author={data.testimonial_author} />
              <CTASection buttonText="Let's build your story" />
            </div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}