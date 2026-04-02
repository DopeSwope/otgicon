import Fuse from 'fuse.js';
import { portfolioServices, projectStories, teamRoster } from '@/data/portfolioStories';
import { readProjectOverrides, readTeamOverrides } from '@/lib/portfolioOverrides';

const specialtyIndex = portfolioServices.flatMap((service) =>
  service.specialties.map((specialty) => ({
    type: 'specialty',
    label: specialty.name,
    searchLabel: `${specialty.name} ${service.title}`,
    serviceSlug: service.slug,
    specialtySlug: specialty.slug,
    keywords: [specialty.name, specialty.blurb, service.title].join(' '),
  })),
);

const serviceIndex = portfolioServices.map((service) => ({
  type: 'service',
  label: service.title,
  searchLabel: service.title,
  serviceSlug: service.slug,
  specialtySlug: service.specialties[0]?.slug ?? '',
  keywords: [
    service.title,
    service.description,
    ...service.specialties.map((specialty) => specialty.name),
  ].join(' '),
}));

const searchIndex = [
  ...serviceIndex,
  ...specialtyIndex,
  { type: 'specialty', label: 'Music Videos', searchLabel: 'Music Videos Videography', serviceSlug: 'videography', specialtySlug: 'music-videos', keywords: 'music video artist promo visuals rap video' },
  { type: 'specialty', label: 'Weddings', searchLabel: 'Weddings Photography', serviceSlug: 'photography', specialtySlug: 'weddings', keywords: 'wedding photos wedding video marriage elopement bridal engagement' },
  { type: 'specialty', label: 'Brand Shoots', searchLabel: 'Brand Shoots Photography', serviceSlug: 'photography', specialtySlug: 'brand-shoots', keywords: 'brand shoot campaign lookbook product launch commercial photography' },
  { type: 'specialty', label: 'Corporate', searchLabel: 'Corporate Photography', serviceSlug: 'photography', specialtySlug: 'corporate', keywords: 'corporate business executive conference summit office team headshots' },
  { type: 'specialty', label: 'Social', searchLabel: 'Social Content Photography', serviceSlug: 'photography', specialtySlug: 'social', keywords: 'social media content reels instagram campaign lifestyle content creator' },
  { type: 'specialty', label: 'Kids', searchLabel: 'Kids Photography', serviceSlug: 'photography', specialtySlug: 'kids', keywords: 'kids children birthday family child portraits' },
  { type: 'specialty', label: 'Events', searchLabel: 'Events Photography', serviceSlug: 'photography', specialtySlug: 'events', keywords: 'event coverage launch party conference summit recap' },
  { type: 'specialty', label: 'Portraits & Headshots', searchLabel: 'Portraits Headshots Photography', serviceSlug: 'photography', specialtySlug: 'portraits-headshots', keywords: 'headshots portraits personal branding artist portraits executive portraits' },
];

const fuse = new Fuse(searchIndex, {
  keys: ['label', 'searchLabel', 'keywords'],
  threshold: 0.34,
  includeScore: true,
});

function getAllProjects() {
  const overrides = readProjectOverrides();
  const mergedMap = new Map(projectStories.map((project) => [project.id, project]));
  overrides.forEach((project) => {
    if (project._deleted) {
      mergedMap.delete(project.id);
      return;
    }
    mergedMap.set(project.id, { ...mergedMap.get(project.id), ...project });
  });
  return Array.from(mergedMap.values());
}

function getAllTeamMembers() {
  const overrides = readTeamOverrides();
  const mergedMap = new Map(teamRoster.map((member) => [member.id, member]));
  overrides.forEach((member) => {
    if (member._deleted) {
      mergedMap.delete(member.id);
      return;
    }
    mergedMap.set(member.id, { ...mergedMap.get(member.id), ...member });
  });
  return Array.from(mergedMap.values());
}

export function getServiceBySlug(serviceSlug) {
  return portfolioServices.find((service) => service.slug === serviceSlug) ?? null;
}

export function getProjectBySlug(serviceSlug, projectSlug) {
  return getAllProjects().find(
    (project) => project.serviceSlug === serviceSlug && project.slug === projectSlug,
  ) ?? null;
}

export function getProjectsForService(serviceSlug, specialtySlug = null) {
  const items = getAllProjects()
    .filter((project) => project.serviceSlug === serviceSlug)
    .filter((project) => !specialtySlug || project.specialties.includes(specialtySlug))
    .sort((a, b) => {
      if (a.featured === b.featured) {
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      }
      return a.featured ? -1 : 1;
    });

  return items;
}

export function getRelatedProjects(project, limit = 3) {
  return getAllProjects()
    .filter(
      (candidate) =>
        candidate.slug !== project.slug &&
        candidate.serviceSlug === project.serviceSlug &&
        candidate.specialties.some((specialty) => project.specialties.includes(specialty)),
    )
    .slice(0, limit);
}

export function getTeamMembersForProject(project) {
  return getAllTeamMembers().filter((member) => project.team.includes(member.id));
}

export function getSuggestionMatches(query) {
  if (!query?.trim()) return [];

  return fuse.search(query).slice(0, 6).map(({ item }) => ({
    label: item.label,
    serviceSlug: item.serviceSlug,
    specialtySlug: item.specialtySlug,
    type: item.type,
  }));
}

export function getPortfolioDestination(query) {
  const [match] = getSuggestionMatches(query);
  if (!match) return null;
  return { serviceSlug: match.serviceSlug, specialtySlug: match.specialtySlug };
}

export function getSpecialtyLabel(serviceSlug, specialtySlug) {
  const service = getServiceBySlug(serviceSlug);
  return service?.specialties.find((specialty) => specialty.slug === specialtySlug)?.name ?? '';
}

export function getAllProjectStories() {
  return getAllProjects();
}

export function getAllTeamRoster() {
  return getAllTeamMembers();
}

export { portfolioServices, projectStories, teamRoster };
