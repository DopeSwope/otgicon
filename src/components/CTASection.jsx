import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

export default function CTASection({ title, buttonText, link = "/contact" }) {
  const navigate = useNavigate();

  return (
    <section className="py-24 text-center">
      <div className="max-w-3xl mx-auto px-6">
        <h2 className="text-3xl md:text-5xl font-bold mb-8">{title || "Ready to elevate your visual identity?"}</h2>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate(link)}
          className="bg-primary text-white px-8 py-4 rounded-full font-bold text-sm uppercase tracking-wider inline-flex items-center gap-3 hover:bg-[#a01830] transition-colors shadow-xl shadow-primary/20"
        >
          {buttonText || "Start Your Project"} <ArrowRight size={18} />
        </motion.button>
      </div>
    </section>
  );
}