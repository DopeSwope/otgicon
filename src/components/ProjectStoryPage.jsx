import React, { useEffect, useMemo, useRef, useState } from 'react';
import ReactPlayer from 'react-player';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowLeft, ArrowRight, CalendarDays, MapPin, X } from 'lucide-react';
import BookingForm from '@/components/BookingForm';
import {
  getProjectBySlug,
  getRelatedProjects,
  getTeamMembersForProject,
} from '@/lib/portfolioContent';

function StoryImage({ image, onOpen, className = '' }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`group relative overflow-hidden rounded-[1.75rem] border border-white/8 ${className}`}
    >
      <img
        src={image.src}
        alt={image.alt}
        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
    </button>
  );
}

function Lightbox({ images, index, onClose, onPrev, onNext }) {
  const touchStartRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') onNext();
      if (event.key === 'ArrowLeft') onPrev();
    };

    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [onClose, onNext, onPrev]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4"
      onTouchStart={(event) => {
        touchStartRef.current = event.changedTouches[0]?.clientX ?? null;
      }}
      onTouchEnd={(event) => {
        const endX = event.changedTouches[0]?.clientX ?? null;
        if (touchStartRef.current == null || endX == null) return;
        const delta = endX - touchStartRef.current;
        if (delta > 40) onPrev();
        if (delta < -40) onNext();
      }}
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute right-4 top-4 rounded-full border border-white/15 bg-white/10 p-3 text-white"
      >
        <X className="h-5 w-5" />
      </button>
      <button
        type="button"
        onClick={onPrev}
        className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-white/10 p-3 text-white"
      >
        <ArrowLeft className="h-5 w-5" />
      </button>
      <div className="max-h-full max-w-6xl overflow-hidden rounded-[1.5rem]">
        <img src={images[index].src} alt={images[index].alt} className="max-h-[88vh] w-auto object-contain" />
      </div>
      <button
        type="button"
        onClick={onNext}
        className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-white/10 p-3 text-white"
      >
        <ArrowRight className="h-5 w-5" />
      </button>
    </div>
  );
}

export default function ProjectStoryPage() {
  const { serviceSlug, projectSlug } = useParams();
  const navigate = useNavigate();
  const bookingRef = useRef(null);
  const galleryRef = useRef(null);
  const [showStickyCta, setShowStickyCta] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const project = getProjectBySlug(serviceSlug, projectSlug);
  const allImages = useMemo(
    () => (project?.gallery ?? []).flatMap((block) => block.images ?? []),
    [project],
  );
  const relatedProjects = project ? getRelatedProjects(project) : [];
  const teamMembers = project ? getTeamMembersForProject(project) : [];
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 500], [0, 120]);

  useEffect(() => {
    const onScroll = () => {
      const galleryTop = galleryRef.current?.offsetTop ?? 480;
      setShowStickyCta(window.scrollY > galleryTop + 120);
    };

    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!project) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0c0c0e] px-6 text-white">
        <div className="max-w-xl text-center">
          <h1 className="font-playfair text-5xl">That project story isn’t available.</h1>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 text-sm uppercase tracking-[0.26em] text-white/85"
          >
            <ArrowLeft className="h-4 w-4" />
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const openLightbox = (image) => {
    const index = allImages.findIndex((entry) => entry.src === image.src);
    if (index >= 0) setLightboxIndex(index);
  };

  const renderBlock = (block, blockIndex) => {
    if (block.type === 'video') {
      return (
        <motion.section
          key={`${block.type}-${blockIndex}`}
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          className="overflow-hidden rounded-[2rem] border border-white/8 bg-[#111113] p-4"
        >
          <div className="aspect-video overflow-hidden rounded-[1.5rem]">
            <ReactPlayer url={block.embedUrl} width="100%" height="100%" controls muted playing={false} />
          </div>
          <p className="px-2 pb-2 pt-4 text-sm uppercase tracking-[0.26em] text-white/55">{block.title}</p>
        </motion.section>
      );
    }

    if (block.type === 'full') {
      const [image] = block.images;
      return (
        <motion.section
          key={`${block.type}-${blockIndex}`}
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
        >
          <StoryImage image={image} onOpen={() => openLightbox(image)} className="aspect-[16/9]" />
        </motion.section>
      );
    }

    if (block.type === 'pair') {
      return (
        <motion.section
          key={`${block.type}-${blockIndex}`}
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          className="grid gap-5 md:grid-cols-[1.15fr_0.85fr]"
        >
          {block.images.map((image, imageIndex) => (
            <StoryImage
              key={image.src}
              image={image}
              onOpen={() => openLightbox(image)}
              className={imageIndex === 0 ? 'aspect-[5/6]' : 'aspect-[4/5]'}
            />
          ))}
        </motion.section>
      );
    }

    if (block.type === 'triptych') {
      return (
        <motion.section
          key={`${block.type}-${blockIndex}`}
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          className="grid gap-5 md:grid-cols-[1.1fr_0.9fr]"
        >
          <StoryImage image={block.images[0]} onOpen={() => openLightbox(block.images[0])} className="aspect-[4/5]" />
          <div className="grid gap-5">
            <StoryImage image={block.images[1]} onOpen={() => openLightbox(block.images[1])} className="aspect-[16/10]" />
            <StoryImage image={block.images[2]} onOpen={() => openLightbox(block.images[2])} className="aspect-[16/10]" />
          </div>
        </motion.section>
      );
    }

    return (
      <motion.section
        key={`${block.type}-${blockIndex}`}
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        className="grid grid-cols-2 gap-4 md:grid-cols-4"
      >
        {block.images.map((image) => (
          <StoryImage key={image.src} image={image} onOpen={() => openLightbox(image)} className="aspect-square" />
        ))}
      </motion.section>
    );
  };

  return (
    <div className="min-h-screen bg-[#0c0c0e] text-white">
      <section className="relative flex min-h-screen items-end overflow-hidden">
        <motion.img
          src={project.heroImage}
          alt={project.title}
          style={{ y: heroY }}
          className="absolute inset-0 h-[112%] w-full object-cover"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.28),rgba(0,0,0,0.78)_65%,#0c0c0e_100%)]" />
        <div className="absolute left-6 top-6 z-10 md:left-8 md:top-8">
          <Link
            to={`/portfolio/${serviceSlug}?specialty=${project.specialties[0]}`}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/20 px-4 py-2 text-xs uppercase tracking-[0.28em] text-white/80 backdrop-blur"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Portfolio
          </Link>
        </div>
        <div className="relative z-10 mx-auto max-w-6xl px-6 pb-20 pt-32 text-center md:px-10 md:pb-24">
          <p className="text-xs uppercase tracking-[0.45em] text-[#f2c29d]">{project.specialties.join(' · ')}</p>
          <h1 className="mt-5 font-playfair text-6xl md:text-8xl">{project.title}</h1>
          <p className="mt-4 text-base uppercase tracking-[0.25em] text-white/70 md:text-lg">
            {project.subtitle} — {project.date}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {project.servicesProvided.map((service) => (
              <span
                key={service}
                className="rounded-full border border-white/12 bg-white/8 px-4 py-2 text-xs uppercase tracking-[0.24em] text-white/80"
              >
                {service}
              </span>
            ))}
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-6 pb-24 md:px-10">
        <section className="grid gap-10 border-b border-white/8 py-16 md:grid-cols-[1.2fr_0.8fr]">
          <div>
            <p className="text-xs uppercase tracking-[0.45em] text-[#f2c29d]">The Story</p>
            <p className="mt-6 max-w-3xl font-playfair text-3xl leading-[1.4] text-white/92 md:text-4xl">
              {project.story}
            </p>
          </div>
          <div className="grid gap-4 text-sm text-white/70">
            <div className="rounded-[1.5rem] border border-white/8 bg-white/[0.03] p-5">
              <div className="mb-3 flex items-center gap-2 uppercase tracking-[0.26em] text-white/45">
                <MapPin className="h-4 w-4" />
                Location
              </div>
              <p className="text-base text-white/85">{project.location.label}</p>
            </div>
            <div className="rounded-[1.5rem] border border-white/8 bg-white/[0.03] p-5">
              <div className="mb-3 flex items-center gap-2 uppercase tracking-[0.26em] text-white/45">
                <CalendarDays className="h-4 w-4" />
                Date
              </div>
              <p className="text-base text-white/85">{project.date}</p>
            </div>
          </div>
        </section>

        <section ref={galleryRef} className="space-y-6 py-16">
          {project.gallery.map((block, index) => renderBlock(block, index))}
        </section>

        <section className="grid gap-6 border-t border-white/8 py-16 md:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-[1.75rem] border border-white/8 bg-white/[0.03] p-6">
            <p className="text-xs uppercase tracking-[0.45em] text-[#f2c29d]">Project Details</p>
            <div className="mt-6 space-y-5 text-white/75">
              <div>
                <h3 className="text-xs uppercase tracking-[0.28em] text-white/45">Services Provided</h3>
                <p className="mt-2 text-base leading-7">{project.servicesProvided.join(', ')}</p>
              </div>
              <div>
                <h3 className="text-xs uppercase tracking-[0.28em] text-white/45">Gear / Style Notes</h3>
                <p className="mt-2 text-base leading-7">{project.gearNotes}</p>
              </div>
              <div>
                <h3 className="text-xs uppercase tracking-[0.28em] text-white/45">Client Gallery</h3>
                <p className="mt-2 text-base leading-7">
                  {project.clientGallery?.passwordProtected ? 'Password-protected' : 'Public preview'} ·
                  {' '}
                  {project.clientGallery?.allowDownload ? 'Downloads enabled' : 'Downloads disabled'}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-[1.75rem] border border-white/8 bg-white/[0.03] p-6">
            <p className="text-xs uppercase tracking-[0.45em] text-[#f2c29d]">OTG Crew</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {teamMembers.map((member) => (
                <div key={member.id} className="rounded-[1.25rem] border border-white/8 bg-black/20 p-4">
                  <div className="flex items-center gap-4">
                    <img src={member.photo} alt={member.name} className="h-14 w-14 rounded-full object-cover" />
                    <div>
                      <h3 className="font-medium text-white">{member.name}</h3>
                      <p className="text-sm uppercase tracking-[0.2em] text-white/45">{member.role}</p>
                    </div>
                  </div>
                  <p className="mt-4 text-sm leading-6 text-white/65">{member.bio}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-white/8 py-16">
          <div className="mb-8 flex items-end justify-between gap-6">
            <div>
              <p className="text-xs uppercase tracking-[0.45em] text-[#f2c29d]">More Like This</p>
              <h2 className="mt-3 font-playfair text-4xl">Keep Browsing</h2>
            </div>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {relatedProjects.map((related) => (
              <Link
                key={related.id}
                to={`/portfolio/${related.serviceSlug}/${related.slug}`}
                className="group overflow-hidden rounded-[1.75rem] border border-white/8 bg-white/[0.03]"
              >
                <div className="aspect-[4/5] overflow-hidden">
                  <img
                    src={related.coverImage}
                    alt={related.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="p-5">
                  <h3 className="font-playfair text-2xl">{related.title}</h3>
                  <p className="mt-2 text-sm uppercase tracking-[0.22em] text-white/55">{related.subtitle}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section ref={bookingRef} id="booking" className="border-t border-white/8 py-16">
          <div className="mb-8 max-w-2xl">
            <p className="text-xs uppercase tracking-[0.45em] text-[#f2c29d]">Book OTG Icons</p>
            <h2 className="mt-3 font-playfair text-4xl">Love this? Let’s create yours.</h2>
          </div>
          <BookingForm defaultCategory={project.servicesProvided[0] || project.title} />
        </section>
      </main>

      {showStickyCta && (
        <div className="fixed inset-x-0 bottom-4 z-30 flex justify-center px-4">
          <button
            type="button"
            onClick={() => bookingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            className="rounded-full bg-[linear-gradient(135deg,#8c3b1a_0%,#d97745_50%,#f4a261_100%)] px-6 py-4 text-xs uppercase tracking-[0.3em] text-white shadow-[0_24px_60px_rgba(0,0,0,0.35)]"
          >
            Love this? Let’s create yours.
          </button>
        </div>
      )}

      {lightboxIndex !== null && (
        <Lightbox
          images={allImages}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onPrev={() => setLightboxIndex((index) => (index === 0 ? allImages.length - 1 : index - 1))}
          onNext={() => setLightboxIndex((index) => (index === allImages.length - 1 ? 0 : index + 1))}
        />
      )}
    </div>
  );
}
