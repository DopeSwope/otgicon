const PROJECT_STORAGE_KEY = 'otg-project-overrides-v1';
const TEAM_STORAGE_KEY = 'otg-team-overrides-v1';

function canUseStorage() {
  return typeof window !== 'undefined' && !!window.localStorage;
}

function readJson(key) {
  if (!canUseStorage()) return [];
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeJson(key, value) {
  if (!canUseStorage()) return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function readProjectOverrides() {
  return readJson(PROJECT_STORAGE_KEY);
}

export function writeProjectOverrides(projects) {
  writeJson(PROJECT_STORAGE_KEY, projects);
}

export function upsertProjectOverride(project) {
  const current = readProjectOverrides();
  const next = [...current.filter((item) => item.id !== project.id), project];
  writeProjectOverrides(next);
  return next;
}

export function deleteProjectOverride(id) {
  const current = readProjectOverrides().filter((item) => item.id !== id);
  const next = [...current, { id, _deleted: true }];
  writeProjectOverrides(next);
  return next;
}

export function readTeamOverrides() {
  return readJson(TEAM_STORAGE_KEY);
}

export function writeTeamOverrides(teamMembers) {
  writeJson(TEAM_STORAGE_KEY, teamMembers);
}

export function upsertTeamOverride(member) {
  const current = readTeamOverrides();
  const next = [...current.filter((item) => item.id !== member.id), member];
  writeTeamOverrides(next);
  return next;
}

export function deleteTeamOverride(id) {
  const current = readTeamOverrides().filter((item) => item.id !== id);
  const next = [...current, { id, _deleted: true }];
  writeTeamOverrides(next);
  return next;
}

export function normalizeGoogleDriveUrl(input) {
  const value = input.trim();
  const match = value.match(/[-\w]{25,}/);
  if (!match) return null;
  const fileId = match[0];

  return {
    fileId,
    viewUrl: `https://drive.google.com/uc?export=view&id=${fileId}`,
    downloadUrl: `https://drive.google.com/uc?export=download&id=${fileId}`,
    previewUrl: `https://drive.google.com/file/d/${fileId}/preview`,
  };
}
