import React from 'react';
import { CheckCircle2 } from 'lucide-react';

export default function ProcessTimeline({ steps = [] }) {
  if (!steps.length) return null;

  return (
    <div className="space-y-8">
      {steps.map((step, index) => (
        <div key={index} className="flex gap-6 relative">
          {index !== steps.length - 1 && (
            <div className="absolute left-3 top-8 bottom-[-2rem] w-px bg-border" />
          )}
          <div className="relative z-10 flex-shrink-0 w-6 h-6 rounded-full bg-primary flex items-center justify-center mt-1">
            <CheckCircle2 size={14} className="text-white" />
          </div>
          <div>
            <h4 className="text-lg font-bold text-white mb-2">{step.title}</h4>
            <p className="text-white/60 leading-relaxed text-sm">{step.description}</p>
          </div>
        </div>
      ))}
    </div>
  );
}