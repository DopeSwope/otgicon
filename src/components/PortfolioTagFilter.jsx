
import React, { useEffect } from 'react';
import { useMediaTags } from '@/hooks/useMediaTags';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

export default function PortfolioTagFilter({ selectedTag, onSelectTag }) {
  const { tags, loading, getAllTags } = useMediaTags();

  useEffect(() => {
    getAllTags();
  }, [getAllTags]);

  if (loading && tags.length === 0) {
    return (
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="h-9 w-24 bg-muted animate-pulse rounded-full shrink-0" />
        ))}
      </div>
    );
  }

  return (
    <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide items-center justify-start md:justify-center w-full relative">
      <Button
        variant={selectedTag === 'All' ? 'default' : 'outline'}
        className="rounded-full shrink-0 transition-all duration-300"
        onClick={() => onSelectTag('All')}
      >
        All
      </Button>
      {tags.map(tag => (
        <Button
          key={tag}
          variant={selectedTag === tag ? 'default' : 'outline'}
          className="rounded-full shrink-0 transition-all duration-300 capitalize"
          onClick={() => onSelectTag(tag)}
        >
          {tag}
        </Button>
      ))}
    </div>
  );
}
