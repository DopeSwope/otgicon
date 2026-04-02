
import { supabase } from '@/lib/customSupabaseClient';

const seedData = {
  'Events': {
    titles: ["Corporate Event Coverage", "Live Music Event", "Conference Keynote", "Gala Dinner Setup", "Networking Event"],
    description: "Professional event photography and videography capturing the essence of your gathering.",
    urls: [
      "https://images.unsplash.com/photo-1516351366423-cf5754ec4263",
      "https://images.unsplash.com/photo-1609793227762-4268e4c22d6b",
      "https://images.unsplash.com/photo-1680157203258-2eacc582262a",
      "https://images.unsplash.com/photo-1670411952195-fffeca152dd2",
      "https://images.unsplash.com/photo-1688713954972-207468442a6c"
    ]
  },
  'Weddings': {
    titles: ["The First Look", "Ceremony Highlights", "Wedding Reception", "Bridal Portrait", "Candid Moments"],
    description: "Beautiful, cinematic wedding documentation that tells your unique love story.",
    urls: [
      "https://images.unsplash.com/photo-1697953059052-37083c25a3bc",
      "https://images.unsplash.com/photo-1683849606065-83ce0417beca",
      "https://images.unsplash.com/photo-1612724094849-9ae3324cf216",
      "https://images.unsplash.com/photo-1654948225465-7bb3bb526a37",
      "https://images.unsplash.com/photo-1614725077723-139ccd57f7f8"
    ]
  },
  'Music Videos': {
    titles: ["Live Performance", "Studio Session", "Artist Close-up", "Dynamic Lighting Scene", "Band Performance"],
    description: "High-energy music video production with creative direction and stunning visuals.",
    urls: [
      "https://images.unsplash.com/photo-1621284517968-9aa4795a0562",
      "https://images.unsplash.com/photo-1563837168-6eef1595aed9",
      "https://images.unsplash.com/photo-1566735355839-2b5ac1ea498c",
      "https://images.unsplash.com/photo-1502158817207-08ef5c149b03",
      "https://images.unsplash.com/photo-1693642987959-2adc29fb8a8b"
    ]
  },
  'Brand/Commercial': {
    titles: ["Product Showcase", "Lifestyle Campaign", "Brand Story", "Commercial Production", "Corporate Identity"],
    description: "Compelling commercial content designed to elevate your brand presence and engage your audience.",
    urls: [
      "https://images.unsplash.com/photo-1544212408-c711b7c19b92",
      "https://images.unsplash.com/photo-1578308135597-c47fcf696d47",
      "https://images.unsplash.com/photo-1641236210747-48bc43e4517f",
      "https://images.unsplash.com/photo-1493882552576-fce827c6161e",
      "https://images.unsplash.com/photo-1578397825450-70b713d7570e"
    ]
  },
  'Portraits': {
    titles: ["Professional Headshot", "Creative Portrait", "Studio Lighting", "Outdoor Session", "Editorial Look"],
    description: "Striking portraits that capture personality, character, and professionalism.",
    urls: [
      "https://images.unsplash.com/photo-1536785533700-934dd2b2b6fc",
      "https://images.unsplash.com/photo-1665113361900-b9720957d41a",
      "https://images.unsplash.com/photo-1544212408-c711b7c19b92",
      "https://images.unsplash.com/photo-1586732711591-12c04655338f",
      "https://images.unsplash.com/photo-1674399369106-beaa4124e04f"
    ]
  },
  'Photography': {
    titles: ["Urban Landscape", "Nature Shot", "Architectural Detail", "Abstract Composition", "Street Photography"],
    description: "Diverse and captivating photography exploring various subjects and styles.",
    urls: [
      "https://images.unsplash.com/photo-1611842642932-fbec0d723eb2",
      "https://images.unsplash.com/photo-1555974908-7a966d1e1f6a",
      "https://images.unsplash.com/photo-1561295573-540214028fcf",
      "https://images.unsplash.com/photo-1616213423799-039e2d1ccdfa",
      "https://images.unsplash.com/photo-1684920333013-e43f9fb0e9eb"
    ]
  }
};

export async function seedPortfolioMedia() {
  console.log('Starting portfolio media seeding process...');
  const results = {
    success: [],
    failed: [],
    skipped: []
  };

  try {
    // 1. Fetch all portfolios
    const { data: portfolios, error: fetchError } = await supabase
      .from('portfolios')
      .select('id, name');

    if (fetchError) {
      throw new Error(`Failed to fetch portfolios: ${fetchError.message}`);
    }

    if (!portfolios || portfolios.length === 0) {
      throw new Error('No portfolios found in the database. Please ensure portfolios exist first.');
    }

    // 2. Iterate and Seed
    for (const [categoryName, categoryData] of Object.entries(seedData)) {
      // Find matching portfolio (case-insensitive to be safe)
      const portfolio = portfolios.find(p => p.name.toLowerCase() === categoryName.toLowerCase());

      if (!portfolio) {
        console.warn(`Portfolio not found for category: ${categoryName}`);
        results.skipped.push(categoryName);
        continue;
      }

      console.log(`Seeding media for portfolio: ${portfolio.name} (ID: ${portfolio.id})`);

      // Prepare insert payload
      const mediaToInsert = categoryData.urls.map((url, index) => ({
        portfolio_id: portfolio.id,
        media_url: url,
        media_type: 'image',
        title: categoryData.titles[index] || `${categoryName} Media ${index + 1}`,
        description: categoryData.description,
        display_order: index + 1
      }));

      // Insert data
      const { error: insertError } = await supabase
        .from('portfolio_media')
        .insert(mediaToInsert);

      if (insertError) {
        console.error(`Failed to insert media for ${categoryName}:`, insertError);
        results.failed.push({ category: categoryName, error: insertError.message });
      } else {
        console.log(`Successfully seeded ${mediaToInsert.length} images for ${categoryName}`);
        results.success.push({ category: categoryName, count: mediaToInsert.length });
      }
    }

    console.log('Seeding process complete.', results);
    return results;

  } catch (error) {
    console.error('Fatal error during seeding:', error);
    throw error;
  }
}
