import {
  getPortfolioDestination,
  getSuggestionMatches,
  portfolioServices,
} from '@/lib/portfolioContent';

export function searchServices(query) {
  return getSuggestionMatches(query).map((match) => match.label);
}

export function getSearchMatches(query) {
  return getSuggestionMatches(query);
}

export function getServiceByQuery(query) {
  return getPortfolioDestination(query);
}

export function getAllServices() {
  return portfolioServices.map((service) => service.title);
}
