
export function extractVideoId(url) {
  if (!url) return null;
  const regExp = /^.*(youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
}

export function isValidYouTubeUrl(url) {
  return !!extractVideoId(url);
}

export function getYouTubeThumbnailUrl(videoId) {
  if (!videoId) return null;
  return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
}

export function validateAndExtractVideoId(url) {
  const id = extractVideoId(url);
  if (!id) {
    throw new Error('Invalid YouTube URL provided. Please use a valid youtube.com or youtu.be link.');
  }
  return id;
}
