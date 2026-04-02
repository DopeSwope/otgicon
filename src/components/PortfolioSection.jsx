import React, { useState } from 'react';
import PortfolioGrid from './PortfolioGrid';
import { testSupabaseConnection } from '@/lib/supabaseConnectionTest';

export default function PortfolioSection() {
  const [sectionError, setSectionError] = useState(null);

  const handlePortfolioError = (error) => {
    console.error('[PortfolioSection] Received error from grid:', error);
    setSectionError(error);
  };

  const runDiagnostics = async () => {
    console.log('[PortfolioSection] Running connectivity diagnostics...');
    const result = await testSupabaseConnection();
    console.log('[PortfolioSection] Diagnostics result:', result);
    alert(`Diagnostics completed.\nSuccess: ${result.success}\nDetails checked in console.`);
  };

  return (
    <section 
      id="portfolio" 
      className="w-full bg-background py-24 px-4 min-h-screen flex flex-col items-center border-t border-border relative overflow-hidden scroll-mt-20"
    >
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[120px] pointer-events-none"></div>
      
      <div className="max-w-7xl mx-auto w-full relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-foreground mb-6 tracking-tighter uppercase">
            Our <span className="text-primary">Work</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            A curated selection of our finest projects across motion, branding, and digital experiences.
          </p>
          
          {sectionError && (
            <div className="mt-6 flex justify-center">
              <button 
                onClick={runDiagnostics}
                className="text-xs bg-secondary hover:bg-secondary/80 text-secondary-foreground px-3 py-1 rounded-full transition-colors"
              >
                Run Connection Diagnostics
              </button>
            </div>
          )}
        </div>
        
        <PortfolioGrid onError={handlePortfolioError} />
      </div>
    </section>
  );
}