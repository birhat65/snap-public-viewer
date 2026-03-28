const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const app = express();
const PORT = process.env.PORT || 3000;
const MOCK_MODE = String(process.env.MOCK_MODE || 'true').toLowerCase() === 'true';
const SNAP_ACCESS_TOKEN = process.env.SNAP_ACCESS_TOKEN || '';
const SNAP_API_BASE = 'https://businessapi.snapchat.com/public/v1';

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

function requireToken() {
  if (MOCK_MODE) return;
  if (!SNAP_ACCESS_TOKEN) {
    const err = new Error('SNAP_ACCESS_TOKEN eksik. .env dosyasında token ekleyin ya da MOCK_MODE=true kullanın.');
    err.status = 400;
    throw err;
  }
}

async function snapFetch(endpoint, params = {}) {
  requireToken();
  if (MOCK_MODE) return null;

  const url = new URL(`${SNAP_API_BASE}${endpoint}`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.append(key, String(value));
    }
  });

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${SNAP_ACCESS_TOKEN}`,
      'Content-Type': 'application/json'
    }
  });

  const text = await response.text();
  let data;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { raw: text };
  }

  if (!response.ok) {
    const error = new Error(data.display_message || data.debug_message || `Snap API hatası: ${response.status}`);
    error.status = response.status;
    error.details = data;
    throw error;
  }

  return data;
}

function mockProfile(query) {
  return {
    request_status: 'SUCCESS',
    public_profiles: [
      {
        sub_request_status: 'SUCCESS',
        public_profile: {
          id: 'demo-profile-id',
          display_name: query || 'Demo Creator',
          description: 'Bu demo veridir. Canlı veri için Snapchat allowlist + access token gerekir.',
          category: 'CATEGORY_V3_PEOPLE',
          subcategory: 'SUBCATEGORY_V3_ARTIST',
          website: 'https://www.snapchat.com',
          snap_user_name: (query || 'demo_creator').replace(/\s+/g, '_').toLowerCase(),
          profile_tier: 'TIER_PUBLIC_OFFICIAL',
          profile_type: 'PUBLIC_PROFILE',
          internal_profile_category: 'PERSON',
          subscriber_count: 12450,
          logo_urls: {
            original_logo_url: 'https://placehold.co/300x300?text=Snap+Demo'
          }
        }
      }
    ]
  };
}

function mockAssets(profileId) {
  return {
    profileId,
    saved_stories: [
      {
        id: 'story-1',
        title: 'Behind the scenes',
        thumbnail_url: 'https://placehold.co/800x450?text=Saved+Story+1',
        created_at: '2026-03-27T12:00:00Z'
      },
      {
        id: 'story-2',
        title: 'New update',
        thumbnail_url: 'https://placehold.co/800x450?text=Saved+Story+2',
        created_at: '2026-03-26T09:30:00Z'
      }
    ],
    spotlights: [
      {
        id: 'spotlight-1',
        title: 'Funny clip',
        thumbnail_url: 'https://placehold.co/800x450?text=Spotlight+1',
        created_at: '2026-03-25T18:00:00Z'
      },
      {
        id: 'spotlight-2',
        title: 'Travel moment',
        thumbnail_url: 'https://placehold.co/800x450?text=Spotlight+2',
        created_at: '2026-03-24T15:10:00Z'
      }
    ]
  };
}

app.get('/api/health', (req, res) => {
  res.json({ ok: true, mockMode: MOCK_MODE });
});

app.get('/api/profile/search', async (req, res) => {
  try {
    const query = String(req.query.query || '').trim();
    if (!query) {
      return res.status(400).json({ message: 'Lütfen kullanıcı adı veya profil adı girin.' });
    }

    if (MOCK_MODE) {
      return res.json(mockProfile(query));
    }

    const data = await snapFetch('/public_profiles/search', {
      query,
      includeStandard: 'true',
      limit: 10
    });

    res.json(data);
  } catch (error) {
    res.status(error.status || 500).json({
      message: error.message || 'Bilinmeyen hata oluştu.',
      details: error.details || null
    });
  }
});

app.get('/api/profile/:profileId/assets', async (req, res) => {
  try {
    const { profileId } = req.params;
    if (MOCK_MODE) {
      return res.json(mockAssets(profileId));
    }

    const [savedStories, spotlights] = await Promise.all([
      snapFetch(`/public_profiles/${profileId}/saved_stories`, { limit: 12 }),
      snapFetch(`/public_profiles/${profileId}/spotlights`, { limit: 12 })
    ]);

    res.json({
      profileId,
      saved_stories: savedStories.saved_stories || savedStories.stories || [],
      spotlights: spotlights.spotlights || []
    });
  } catch (error) {
    res.status(error.status || 500).json({
      message: error.message || 'İçerik alınamadı.',
      details: error.details || null
    });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Snap Public Viewer çalışıyor: http://localhost:${PORT}`);
  console.log(`MOCK_MODE=${MOCK_MODE}`);
});
