
import React from 'react';
import { Button } from '@/components/ui/button';

export default function CategorySelector({ categories, selectedCategoryId, onSelect, className = '' }) {
  if (!categories || categories.length === 0) {
    return <div className="text-sm text-muted-foreground animate-pulse">Loading categories...</div>;
  }

  const selectedCategory = categories.find(c => c.id === selectedCategoryId);

  return (
    <div className={`space-y-3 ${className}`}>
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <Button
            key={cat.id}
            variant={selectedCategoryId === cat.id ? "default" : "outline"}
            onClick={() => onSelect(cat.id)}
            className={`transition-all ${selectedCategoryId === cat.id ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : ''}`}
          >
            {cat.name}
          </Button>
        ))}
      </div>
      {selectedCategory && (
        <p className="text-sm font-medium text-primary bg-primary/10 px-3 py-2 rounded-md inline-block">
          📌 This media will appear in the <strong>{selectedCategory.name}</strong> portfolio
        </p>
      )}
    </div>
  );
}
