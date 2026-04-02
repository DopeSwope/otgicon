import React from 'react';
import { Quote } from 'lucide-react';

export default function TestimonialSection({ quote, author }) {
  if (!quote) return null;

  return (
    <div className="py-24 bg-secondary/50 border-y border-border">
      <div className="max-w-4xl mx-auto px-6 text-center">
        <Quote className="mx-auto text-primary mb-8 opacity-50" size={48} />
        <blockquote className="text-2xl md:text-4xl font-serif text-white leading-relaxed mb-8">
          "{quote}"
        </blockquote>
        {author && (
          <cite className="text-white/60 text-sm font-bold uppercase tracking-widest not-italic">
            — {author}
          </cite>
        )}
      </div>
    </div>
  );
}