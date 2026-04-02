import React from 'react';
import { Helmet } from 'react-helmet';
import StickyNavigation from '@/components/StickyNavigation';
import HeroSection from '@/components/HeroSection';
import ServicesSection from '@/components/ServicesSection';
import PortfolioSection from '@/components/PortfolioSection';
import ReelsSection from '@/components/ReelsSection';
import BrandsSection from '@/components/BrandsSection';
import CTASection from '@/components/CTASection';

export default function HomePage() {
  return (
    <div className="bg-black min-h-screen text-white w-full overflow-x-hidden">
      <Helmet>
        <title>OFFTHEGROUND | Premium Digital Creative Agency</title>
        <meta name="description" content="OFFTHEGROUND is a premium digital creative agency specializing in high-end production, branding, and digital experiences." />
      </Helmet>
      
      <StickyNavigation />
      <main>
        <HeroSection />
        <ServicesSection />
        <PortfolioSection />
        <ReelsSection />
        <BrandsSection />
        <CTASection />
      </main>
    </div>
  );
}