'use client';

import React, { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { MediaItem } from '../lib/types';
import { HeroBanner } from '../components/HeroBanner';
import { MediaRow } from '../components/MediaRow';
import { DetailModal } from '../components/DetailModal';
import { PlaylistModal } from '../components/PlaylistModal';

export default function HomePage() {
  const [featuredItem, setFeaturedItem] = useState<MediaItem | null>(null);
  const [trending, setTrending] = useState<MediaItem[]>([]);
  const [featuredSeries, setFeaturedSeries] = useState<MediaItem[]>([]);
  const [freeToWatch, setFreeToWatch] = useState<MediaItem[]>([]);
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
        if (feat.featuredSeries) setFeaturedSeries(feat.featuredSeries);
        if (feat.freeToWatch) setFreeToWatch(feat.freeToWatch);

        const cont = await api.getContinueWatching().catch(() => []);
        setContinueWatching(cont);
      } catch (err) {
        console.error('Failed to load homepage data', err);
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
