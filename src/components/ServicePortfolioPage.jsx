import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ChevronDown, MapPin } from 'lucide-react';
import BookingForm from '@/components/BookingForm';
import {
  getProjectsForService,
  getServiceBySlug,
  getSpecialtyLabel,
} from '@/lib/portfolioContent';

function ProjectCard({ project, serviceSlug, featured }) {
  const primarySpecialty = project.specialties[0];

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className={featured ? 'md:col-span-2' : ''}
    >
      <Link
        to={`/portfolio/${serviceSlug}/${project.slug}`}
        className="group relative block overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.03]"
      >
        <div className={`relative overflow-hidden ${featured ? 'aspect-[16/9]' : 'aspect-[4/5]'}`}>
          <img
            src={project.coverImage}
            alt={project.title}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-90" />
          <div className="absolute left-5 top-5 rounded-full border border-white/15 bg-[#f4a261]/20 px-3 py-1 text-[11px] uppercase tracking-[0.28em] text-white">
            {primarySpecialty.replace('-', ' ')}
          </div>
          <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
            <div className="mb-4 max-w-[14rem] rounded-full border border-white/15 bg-[#d97745]/20 px-4 py-2 text-sm text-white/90 opacity-0 transition duration-300 group-hover:opacity-100">
              View Story
            </div>
            <h3 className="font-playfair text-3xl text-white md:text-4xl">{project.title}</h3>
            <div className="mt-2 flex items-center gap-2 text-sm uppercase tracking-[0.24em] text-white/70">
              <MapPin className="h-4 w-4" />
              <span>{project.subtitle}</span>
            </div>
          </div>
          <div className="absolute inset-0 bg-[#8c4b28]/20 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        </div>
      </Link>
    </motion.article>
  );
}

export default function ServicePortfolioPage() {
  const { serviceSlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [visibleCount, setVisibleCount] = useState(6);
  const gridRef = useRef(null);
  const service = getServiceBySlug(serviceSlug);
  const activeSpecialty = searchParams.get('specialty') || service?.specialties[0]?.slug || '';

  useEffect(() => {
    setVisibleCount(6);
  }, [activeSpecialty, serviceSlug]);

  const filteredProjects = useMemo(
    () => getProjectsForService(serviceSlug, activeSpecialty),
    [activeSpecialty, serviceSlug],
  );

  if (!service) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0c0c0e] px-6 text-white">
        <div className="max-w-xl text-center">
          <p className="mb-4 text-sm uppercase tracking-[0.35em] text-white/55">Portfolio</p>
          <h1 className="font-playfair text-5xl">That service story is not live yet.</h1>
          <Link
            to="/"
            className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 text-sm uppercase tracking-[0.26em] text-white/85"
          >
            <ArrowLeft className="h-4 w-4" />
            Back Home
          </Link>
        </div>
      </div>
    );
  }

  const visibleProjects = filteredProjects.slice(0, visibleCount);
  const activeSpecialtyLabel = getSpecialtyLabel(service.slug, activeSpecialty);

  const jumpToGrid = () => {
    gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-[#0c0c0e] text-white">
      <section className="relative isolate min-h-screen overflow-hidden">
        <img
          src={service.heroMedia.src}
          alt={service.heroMedia.alt}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(217,119,69,0.22),transparent_34%),linear-gradient(180deg,rgba(0,0,0,0.12),rgba(0,0,0,0.82))]" />
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/70 to-transparent" />
        <div className="relative mx-auto flex min-h-screen max-w-7xl flex-col px-6 pb-10 pt-8 md:px-10">
          <div className="flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/20 px-4 py-2 text-xs uppercase tracking-[0.28em] text-white/80 backdrop-blur"
            >
              <ArrowLeft className="h-4 w-4" />
              Search Again
            </Link>
            <div className="hidden rounded-full border border-white/10 bg-black/20 px-4 py-2 text-xs uppercase tracking-[0.28em] text-white/65 md:block">
              OTG Icons Portfolio
            </div>
          </div>

          <div className="mt-auto max-w-4xl pb-8 pt-28 md:pb-14">
            <p className="text-xs uppercase tracking-[0.5em] text-[#f2c29d] md:text-sm">{service.eyebrow}</p>
            <h1 className="mt-5 max-w-3xl font-playfair text-6xl leading-[0.92] md:text-8xl">
              {service.title}
            </h1>
            <p className="mt-6 max-w-2xl text-lg text-white/84 md:text-2xl">{service.statement}</p>
            <p className="mt-8 max-w-2xl text-sm leading-7 text-white/65 md:text-base">{service.description}</p>
          </div>

          <button
            type="button"
            onClick={jumpToGrid}
            className="inline-flex w-fit items-center gap-3 text-xs uppercase tracking-[0.35em] text-white/75 transition hover:text-white"
          >
            <span>Scroll for projects</span>
            <ChevronDown className="h-4 w-4 animate-bounce" />
          </button>
        </div>
      </section>

      <section className="sticky top-0 z-20 border-y border-white/8 bg-[#0c0c0e]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl gap-3 overflow-x-auto px-6 py-4 scrollbar-hide md:px-10">
          {service.specialties.map((specialty) => {
            const active = specialty.slug === activeSpecialty;
            return (
              <button
                key={specialty.slug}
                type="button"
                onClick={() => {
                  setSearchParams({ specialty: specialty.slug });
                  requestAnimationFrame(() => jumpToGrid());
                }}
                className={`whitespace-nowrap rounded-full border px-5 py-2 text-sm transition ${
                  active
                    ? 'border-[#f4a261] bg-[#f4a261]/18 text-[#ffd8b4]'
                    : 'border-white/10 bg-white/[0.03] text-white/65 hover:border-white/25 hover:text-white'
                }`}
              >
                {specialty.name}
              </button>
            );
          })}
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-6 py-16 md:px-10 md:py-20">
        <section ref={gridRef}>
          <div className="mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.45em] text-[#f2c29d]">Project Stories</p>
              <h2 className="mt-3 font-playfair text-4xl md:text-5xl">{activeSpecialtyLabel}</h2>
            </div>
            <p className="max-w-xl text-sm leading-7 text-white/65 md:text-base">
              Curated story-led work from OTG Icons. These are complete projects designed to be felt in sequence, not thumbnails dropped in a pile.
            </p>
          </div>

          <AnimatePresence mode="popLayout">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              {visibleProjects.map((project, index) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  serviceSlug={service.slug}
                  featured={project.featured && index === 0}
                />
              ))}
            </div>
          </AnimatePresence>

          {visibleCount < filteredProjects.length && (
            <div className="mt-12 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((count) => count + 4)}
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-6 py-3 text-xs uppercase tracking-[0.3em] text-white/80 transition hover:border-[#f4a261]/50 hover:text-white"
              >
                Load More Stories
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </section>

        <section className="mt-24 grid gap-6 md:grid-cols-3">
          {service.whyOtg.map((statement) => (
            <div
              key={statement}
              className="rounded-[1.75rem] border border-white/10 bg-white/[0.03] p-7 text-lg leading-8 text-white/84"
            >
              {statement}
            </div>
          ))}
        </section>

        <section className="mt-24 overflow-hidden rounded-[2rem] border border-white/10 bg-[#111113] py-8">
          <div className="mb-6 px-6 md:px-8">
            <p className="text-xs uppercase tracking-[0.45em] text-[#f2c29d]">What Clients Felt</p>
          </div>
          <div className="flex gap-6 px-6 animate-scroll-left-1 hover-pause md:px-8">
            {[...service.testimonials, ...service.testimonials].map((testimonial, index) => (
              <div
                key={`${testimonial.client}-${index}`}
                className="min-w-[20rem] rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-6 md:min-w-[26rem]"
              >
                <p className="text-lg leading-8 text-white/90">“{testimonial.quote}”</p>
                <div className="mt-6 text-sm uppercase tracking-[0.25em] text-white/55">
                  {testimonial.client} · {testimonial.context}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section
          id="booking"
          className="mt-24 overflow-hidden rounded-[2.5rem] bg-[linear-gradient(135deg,#6e2c17_0%,#d97745_46%,#f4a261_100%)]"
        >
          <div className="grid gap-10 px-6 py-12 md:grid-cols-[0.9fr_1.1fr] md:px-10 md:py-14">
            <div className="max-w-md">
              <p className="text-xs uppercase tracking-[0.45em] text-white/75">Book OTG Icons</p>
              <h2 className="mt-4 font-playfair text-4xl text-white md:text-5xl">
                Ready to create something iconic?
              </h2>
              <p className="mt-5 text-base leading-7 text-white/80">
                Bring the story, the city, the record, the launch, or the once-in-a-lifetime day. We’ll shape the images around the feeling you want people to remember.
              </p>
            </div>
            <div className="rounded-[2rem] bg-[#111113]/90 p-2">
              <BookingForm defaultCategory={service.title} />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
