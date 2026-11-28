'use client';

import React, { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { MediaItem } from '../lib/types';
import { HeroBanner } from '../components/HeroBanner';
import { MediaRow } from '../components/MediaRow';
import { DetailModal } from '../components/DetailModal';
import { PlaylistModal } from '../components/PlaylistModal';

// Initial preloaded catalog titles to ensure immediate zero-latency presentation
const DEFAULT_FEATURED: MediaItem = {
  id: 'med-interstellar-odyssey',
  title: 'Interstellar Odyssey',
  slug: 'interstellar-odyssey',
  description: 'A deep-space voyage to the outer rim of the galaxy tests human endurance and temporal physics.',
  type: 'MOVIE',
  contentTier: 'STANDARD',
  releaseYear: 2024,
  durationSeconds: 7420,
  ageRating: 'PG-13',
  genres: ['Sci-Fi', 'Adventure', 'Drama'],
  tags: ['Space', 'Black Hole', 'Cinematic'],
  posterUrl: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=800&q=80',
  backdropUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1920&q=80',
  availableQualities: ['480p', '720p', '1080p', '4k']
};

const DEFAULT_TRENDING: MediaItem[] = [
  DEFAULT_FEATURED,
  {
    id: 'med-neon-pulse',
    title: 'Neon Pulse: Neo-Tokyo 2099',
    slug: 'neon-pulse-neo-tokyo',
    description: 'A cyberpunk crime syndicate thriller featuring synthetically enhanced vigilantes.',
    type: 'MOVIE',
    contentTier: 'PREMIUM',
    releaseYear: 2025,
    durationSeconds: 6180,
    ageRating: 'R',
    genres: ['Action', 'Cyberpunk', 'Thriller'],
    tags: ['Cyberpunk', 'Futuristic'],
    posterUrl: 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=800&q=80',
    availableQualities: ['1080p', '4k']
  },
  {
    id: 'med-free-nature-wonders',
    title: 'Planet Frontiers: Ocean Depths',
    slug: 'planet-frontiers-ocean-depths',
    description: 'Spectacular wildlife photography showcasing the darkest depths of the Mariana Trench.',
    type: 'MOVIE',
    contentTier: 'FREE',
    releaseYear: 2023,
    durationSeconds: 3200,
    ageRating: 'G',
    genres: ['Documentary', 'Nature'],
    tags: ['Wildlife', 'Underwater'],
    posterUrl: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&q=80',
    availableQualities: ['720p', '1080p']
  }
];

const DEFAULT_SERIES: MediaItem[] = [
  {
    id: 'med-series-quantum-heist',
    title: 'Quantum Heist',
    slug: 'quantum-heist',
    description: 'A rogue team of engineers build an experimental chronal device to reverse an international corporate heist.',
    type: 'SERIES',
    contentTier: 'STANDARD',
    releaseYear: 2024,
    durationSeconds: 0,
    ageRating: 'TV-MA',
    genres: ['Mystery', 'Sci-Fi', 'Crime'],
    tags: ['Time Travel', 'Heist'],
    posterUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80',
    availableQualities: ['1080p']
  }
];

export default function HomePage() {
  const [featuredItem, setFeaturedItem] = useState<MediaItem>(DEFAULT_FEATURED);
  const [trending, setTrending] = useState<MediaItem[]>(DEFAULT_TRENDING);
  const [featuredSeries, setFeaturedSeries] = useState<MediaItem[]>(DEFAULT_SERIES);
  const [freeToWatch, setFreeToWatch] = useState<MediaItem[]>([DEFAULT_TRENDING[2]]);
  const [continueWatching, setContinueWatching] = useState<any[]>([]);

  const [selectedDetail, setSelectedDetail] = useState<MediaItem | null>(null);
  const [playlistTarget, setPlaylistTarget] = useState<MediaItem | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const feat = await api.getFeatured();
        if (feat.trending && feat.trending.length > 0) {
          setFeaturedItem(feat.trending[0]);
          setTrending(feat.trending);
        }
        if (feat.featuredSeries && feat.featuredSeries.length > 0) {
          setFeaturedSeries(feat.featuredSeries);
        }
        if (feat.freeToWatch && feat.freeToWatch.length > 0) {
          setFreeToWatch(feat.freeToWatch);
        }

        const cont = await api.getContinueWatching().catch(() => []);
        setContinueWatching(cont);
      } catch (err) {
        console.warn('API sync warning: using preloaded catalog', err);
      }
    }
    loadData();
  }, []);

  const continueItems = continueWatching.map((c) => c.media).filter(Boolean);
  const progressMap = continueWatching.reduce((acc, c) => {
    if (c.media?.id) acc[c.media.id] = c.completionPercentage;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="space-y-4">
      {/* Hero Banner */}
      {featuredItem && (
        <HeroBanner
          item={featuredItem}
          onInfoClick={(item) => setSelectedDetail(item)}
        />
      )}

      {/* Continue Watching Row (if user has watch progress) */}
      {continueItems.length > 0 && (
        <MediaRow
          title="Continue Watching"
          items={continueItems}
          onSelect={(item) => setSelectedDetail(item)}
          progressMap={progressMap}
        />
      )}

      {/* Trending Blockbusters */}
      <MediaRow
        title="Trending Sci-Fi & Action Blockbusters"
        items={trending}
        onSelect={(item) => setSelectedDetail(item)}
      />

      {/* Featured Series & Originals */}
      <MediaRow
        title="Binge-Worthy Originals & Series"
        items={featuredSeries}
        onSelect={(item) => setSelectedDetail(item)}
      />

      {/* Free to Stream */}
      <MediaRow
        title="Free to Stream (No Subscription Required)"
        items={freeToWatch}
        onSelect={(item) => setSelectedDetail(item)}
      />

      {/* Content Detail Modal */}
      <DetailModal
        item={selectedDetail}
        onClose={() => setSelectedDetail(null)}
        onAddToPlaylist={(item) => setPlaylistTarget(item)}
      />

      {/* Add To Playlist Modal */}
      <PlaylistModal
        item={playlistTarget}
        onClose={() => setPlaylistTarget(null)}
      />
    </div>
  );
}
