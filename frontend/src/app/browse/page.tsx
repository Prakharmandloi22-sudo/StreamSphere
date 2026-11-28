'use client';

import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { MediaItem, ContentTier, ContentType } from '../../lib/types';
import { MediaCard } from '../../components/MediaCard';
import { DetailModal } from '../../components/DetailModal';
import { PlaylistModal } from '../../components/PlaylistModal';
import { Search, Filter } from 'lucide-react';

export default function BrowsePage() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [search, setSearch] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [selectedTier, setSelectedTier] = useState<ContentTier | ''>('');
  const [selectedType, setSelectedType] = useState<ContentType | ''>('');

  const [selectedDetail, setSelectedDetail] = useState<MediaItem | null>(null);
  const [playlistTarget, setPlaylistTarget] = useState<MediaItem | null>(null);
  const [loading, setLoading] = useState(false);

  const genres = ['Sci-Fi', 'Action', 'Adventure', 'Drama', 'Documentary', 'Mystery', 'Crime', 'Nature'];
  const tiers: ContentTier[] = ['FREE', 'BASIC', 'STANDARD', 'PREMIUM'];

  useEffect(() => {
    async function loadCatalog() {
      setLoading(true);
      try {
        const query: Record<string, string> = {};
        if (search) query.search = search;
        if (selectedGenre) query.genre = selectedGenre;
        if (selectedTier) query.tier = selectedTier;
        if (selectedType) query.type = selectedType;

        const res = await api.getCatalog(query);
        setItems(res);
      } catch (err) {
        console.error('Failed to load catalog', err);
      } finally {
        setLoading(false);
      }
    }

    const timer = setTimeout(loadCatalog, 250);
    return () => clearTimeout(timer);
  }, [search, selectedGenre, selectedTier, selectedType]);

  return (
    <div className="pt-24 px-6 max-w-7xl mx-auto space-y-6">
      {/* Page Title & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Explore StreamSphere</h1>
        <div className="relative w-full sm:w-80">
          <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search titles, tags, actors..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-surface border border-white/10 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-primary transition-all"
          />
        </div>
      </div>

      {/* Filter Chips */}
      <div className="space-y-3 pb-2 border-b border-white/5">
        {/* Tier Filter */}
        <div className="flex items-center space-x-2 overflow-x-auto scrollbar-hide py-1">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider mr-2">Plan Tier:</span>
          <button
            onClick={() => setSelectedTier('')}
            className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
              selectedTier === '' ? 'bg-white text-black border-white' : 'bg-surface text-gray-300 border-white/10 hover:bg-white/5'
            }`}
          >
            All Tiers
          </button>
          {tiers.map((t) => (
            <button
              key={t}
              onClick={() => setSelectedTier(t)}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                selectedTier === t ? 'bg-primary text-white border-primary' : 'bg-surface text-gray-300 border-white/10 hover:bg-white/5'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Genre Filter */}
        <div className="flex items-center space-x-2 overflow-x-auto scrollbar-hide py-1">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider mr-2">Genre:</span>
          <button
            onClick={() => setSelectedGenre('')}
            className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
              selectedGenre === '' ? 'bg-white text-black border-white' : 'bg-surface text-gray-300 border-white/10 hover:bg-white/5'
            }`}
          >
            All Genres
          </button>
          {genres.map((g) => (
            <button
              key={g}
              onClick={() => setSelectedGenre(g)}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                selectedGenre === g ? 'bg-primary text-white border-primary' : 'bg-surface text-gray-300 border-white/10 hover:bg-white/5'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Media Grid */}
      {loading ? (
        <div className="py-20 text-center text-gray-500 font-mono text-sm">Filtering titles...</div>
      ) : items.length === 0 ? (
        <div className="py-20 text-center text-gray-500">
          <p className="text-lg font-semibold text-gray-400 mb-1">No media items found</p>
          <p className="text-xs">Try adjusting your search or tier filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {items.map((item) => (
            <MediaCard
              key={item.id}
              item={item}
              onSelect={(m) => setSelectedDetail(m)}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      <DetailModal
        item={selectedDetail}
        onClose={() => setSelectedDetail(null)}
        onAddToPlaylist={(item) => setPlaylistTarget(item)}
      />

      <PlaylistModal
        item={playlistTarget}
        onClose={() => setPlaylistTarget(null)}
      />
    </div>
  );
}
