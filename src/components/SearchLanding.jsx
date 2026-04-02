import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import FilmReelCarousel from '@/components/FilmReelCarousel';
import { getPortfolioDestination, getSuggestionMatches } from '@/lib/portfolioContent';

export default function SearchLanding() {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    setSuggestions(query.trim().length > 1 ? getSuggestionMatches(query) : []);
  }, [query]);

  const navigateToPortfolio = (destination) => {
    if (!destination) {
      navigate('/not-found');
      return;
    }

    navigate(`/portfolio/${destination.serviceSlug}?specialty=${destination.specialtySlug}`);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    navigateToPortfolio(getPortfolioDestination(query));
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.35 } }}
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080809] text-white"
    >
      <FilmReelCarousel />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(244,162,97,0.24),transparent_30%),radial-gradient(circle_at_80%_20%,rgba(217,119,69,0.18),transparent_24%),linear-gradient(180deg,rgba(0,0,0,0.44),rgba(0,0,0,0.82))]" />

      <div className="relative z-10 w-full max-w-5xl px-6">
        <div className="mx-auto max-w-4xl text-center">
          <motion.p
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="text-xs uppercase tracking-[0.6em] text-[#f2c29d] md:text-sm"
          >
            OTG Icons
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="mt-6 font-playfair text-5xl leading-[0.96] md:text-8xl"
          >
            Search the feeling.
            <br />
            Step into the story.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mx-auto mt-6 max-w-2xl text-base leading-8 text-white/72 md:text-lg"
          >
            Try “wedding photos”, “music video”, “brand shoot”, or “headshots” and the homepage transforms into the OTG Icons portfolio built for that story world.
          </motion.p>
        </div>

        <motion.form
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          onSubmit={handleSubmit}
          className="mx-auto mt-14 max-w-4xl"
        >
          <div className={`relative rounded-[2rem] border transition duration-500 ${isFocused ? 'border-[#f4a261]/55 bg-black/55 shadow-[0_30px_80px_rgba(0,0,0,0.45)]' : 'border-white/10 bg-black/35'}`}>
            <input
              id="main-search-input"
              ref={inputRef}
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setTimeout(() => setIsFocused(false), 160)}
              placeholder="What are you looking for?"
              className="w-full rounded-[2rem] bg-transparent px-8 py-7 pr-20 text-center font-playfair text-2xl text-white outline-none placeholder:text-white/35 md:text-4xl"
            />
            <button
              type="submit"
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-[linear-gradient(135deg,#8c3b1a_0%,#d97745_50%,#f4a261_100%)] p-4 text-white shadow-lg transition hover:scale-105"
              aria-label="Search"
            >
              <ArrowRight className="h-6 w-6" />
            </button>
          </div>

          <AnimatePresence>
            {suggestions.length > 0 && isFocused && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="mt-4 overflow-hidden rounded-[1.5rem] border border-white/10 bg-black/80 backdrop-blur-xl"
              >
                {suggestions.map((suggestion) => (
                  <button
                    key={`${suggestion.serviceSlug}-${suggestion.specialtySlug}-${suggestion.label}`}
                    type="button"
                    onClick={() => navigateToPortfolio(suggestion)}
                    className="flex w-full items-center justify-between gap-4 border-b border-white/8 px-6 py-5 text-left transition last:border-b-0 hover:bg-white/[0.05]"
                  >
                    <div>
                      <div className="font-playfair text-2xl text-white">{suggestion.label}</div>
                      <div className="mt-1 text-xs uppercase tracking-[0.32em] text-white/45">
                        {suggestion.serviceSlug}
                      </div>
                    </div>
                    <ArrowRight className="h-5 w-5 text-white/45" />
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.form>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.45 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-3 text-xs uppercase tracking-[0.28em] text-white/45"
        >
          <span>Weddings</span>
          <span>Music Videos</span>
          <span>Brand Shoots</span>
          <span>Portraits</span>
          <span>Events</span>
        </motion.div>
      </div>
    </motion.div>
  );
}
