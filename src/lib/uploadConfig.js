export const MAX_FILE_SIZE_MB = 500;
export const MAX_FILE_SIZE = MAX_FILE_SIZE_MB * 1024 * 1024;

export function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function isFileSizeValid(file) {
  if (!file || !file.size) return false;
  return file.size <= MAX_FILE_SIZE;
}

export function getFileSizeErrorMessage(fileSize) {
  return `File size (${formatFileSize(fileSize)}) exceeds the ${MAX_FILE_SIZE_MB} MB limit.`;
}