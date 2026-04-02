export const parseCSV = (text) => {
  const lines = text.split('\n').filter(line => line.trim() !== '');
  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, '').toLowerCase());
  
  const results = [];
  for (let i = 1; i < lines.length; i++) {
    const row = [];
    let inQuotes = false;
    let currentValue = '';
    
    for (let char of lines[i]) {
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        row.push(currentValue.trim());
        currentValue = '';
      } else {
        currentValue += char;
      }
    }
    row.push(currentValue.trim());

    const item = {};
    headers.forEach((header, index) => {
      item[header] = row[index]?.replace(/^"|"$/g, '') || '';
    });
    results.push(item);
  }
  return results;
};

export const validateParsedItem = (item, index) => {
  const errors = [];
  const parsed = { ...item };

  // Map fields
  parsed.title = item.title || '';
  parsed.description = item.description || '';
  parsed.image_url = item.image_url || '';
  parsed.video_url = item.video_url || '';
  
  // Handle tags (string to array if needed)
  if (typeof item.tags === 'string') {
    parsed.tags = item.tags.split(',').map(t => t.trim()).filter(t => t);
  } else if (Array.isArray(item.tags)) {
    parsed.tags = item.tags;
  } else {
    parsed.tags = [];
  }

  // Handle boolean
  if (typeof item.is_published === 'string') {
    parsed.is_published = item.is_published.toLowerCase() === 'true';
  } else {
    parsed.is_published = !!item.is_published;
  }

  // Validate Required
  if (!parsed.image_url && !parsed.video_url) errors.push('Either Image URL or Video URL is required.');

  // Normalize for DB
  parsed.featured_image_url = parsed.video_url || parsed.image_url;
  parsed.media_type = parsed.video_url ? 'video' : 'photo';

  return {
    id: `temp-${index}-${Date.now()}`,
    data: parsed,
    isValid: errors.length === 0,
    errors
  };
};

export const parseBulkFile = async (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const content = e.target.result;
        let rawData = [];

        if (file.name.endsWith('.csv')) {
          rawData = parseCSV(content);
        } else if (file.name.endsWith('.json')) {
          rawData = JSON.parse(content);
          if (!Array.isArray(rawData)) {
            throw new Error('JSON file must contain an array of objects.');
          }
        } else {
          throw new Error('Unsupported file format. Please upload CSV or JSON.');
        }

        const validatedData = rawData.map((item, index) => validateParsedItem(item, index));
        resolve(validatedData);
      } catch (err) {
        reject(new Error(`Failed to parse file: ${err.message}`));
      }
    };

    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsText(file);
  });
};