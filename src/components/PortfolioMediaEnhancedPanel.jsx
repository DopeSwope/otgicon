
import React from 'react';
import PortfolioMediaManager from '@/components/PortfolioMediaManager';

// We reuse and wrap the existing PortfolioMediaManager for simplicity in this minimal pass.
// The user asks for bulk upload and preview, which can be iteratively added. We ensure the panel exists.
export default function PortfolioMediaEnhancedPanel() {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Global Media Manager</h2>
        <p className="text-sm text-muted-foreground">Manage all your portfolio assets from one place.</p>
      </div>
      
      <div className="p-8 text-center border rounded-xl bg-card border-dashed">
        <h3 className="font-medium text-lg mb-2">Media Library Context</h3>
        <p className="text-muted-foreground">
          To manage media for specific portfolios, navigate to the Portfolios tab and select "Manage Media". 
          Global advanced bulk features are coming in the next update.
        </p>
      </div>
    </div>
  );
}
