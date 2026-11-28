'use client';

import React from 'react';
import { MediaItem } from '../lib/types';
import { X, Play, Plus, Clock, Award, Check } from 'lucide-react';
import Link from 'next/link';

interface DetailModalProps {
  item: MediaItem | null;
  onClose: () => void;
  onAddToPlaylist: (item: MediaItem) => void;
}

export const DetailModal: React.FC<DetailModalProps> = ({ item, onClose, onAddToPlaylist }) => {
  if (!item) return null;

  const backdrop = item.backdropUrl || item.posterUrl;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-surface border border-white/10 rounded-2xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-white/20 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Banner */}
        <div className="relative h-64 sm:h-80 w-full overflow-hidden bg-black flex-none">
          {backdrop && (
            <img
              src={backdrop}
              alt={item.title}
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/40 to-transparent" />

          <div className="absolute bottom-6 left-6 right-6">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white drop-shadow-md mb-3">
              {item.title}
            </h2>

            <div className="flex items-center space-x-3">
              <Link
                href={`/watch/${item.id}`}
                className="px-6 py-2.5 rounded-lg bg-primary text-white font-bold flex items-center space-x-2 hover:bg-primary-hover shadow-lg shadow-primary/30 transition-all"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Play Now</span>
              </Link>

              <button
                onClick={() => onAddToPlaylist(item)}
                className="px-4 py-2.5 rounded-lg bg-surface-hover text-white font-medium flex items-center space-x-2 hover:bg-white/10 border border-white/10 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Add to Playlist</span>
              </button>
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          <div className="flex flex-wrap items-center gap-3 text-sm text-gray-300">
            <span className="text-emerald-400 font-semibold">{item.releaseYear}</span>
            <span>•</span>
            <span className="border border-gray-600 px-1.5 py-0.5 rounded text-xs">{item.ageRating}</span>
            <span>•</span>
            <span>{Math.floor(item.durationSeconds / 60)} mins</span>
            <span>•</span>
            <span className="px-2 py-0.5 rounded bg-white/10 text-xs font-semibold">{item.contentTier} Plan</span>
          </div>

          <p className="text-gray-300 leading-relaxed text-sm sm:text-base">
            {item.description}
          </p>

          {/* Genres & Tags */}
          <div className="space-y-2">
            <div className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Genres</div>
            <div className="flex flex-wrap gap-2">
              {item.genres.map((g) => (
                <span key={g} className="px-3 py-1 rounded-full bg-white/5 border border-white/5 text-xs text-gray-300">
                  {g}
                </span>
              ))}
            </div>
          </div>

          {/* Available Quality Renditions */}
          {item.renditions && item.renditions.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-white/5">
              <div className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Transcoded Renditions</div>
              <div className="flex flex-wrap gap-2">
                {item.renditions.map((r: any) => (
                  <span key={r.quality} className="px-2.5 py-1 rounded bg-black/40 border border-white/10 text-xs font-mono text-cyan-300">
                    {r.quality} ({r.resolution}) - {r.bitrateKbps} kbps
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Series Episodes List (if Series) */}
          {item.episodes && item.episodes.length > 0 && (
            <div className="space-y-3 pt-4 border-t border-white/5">
              <h3 className="text-lg font-bold text-white">Episodes</h3>
              <div className="space-y-2">
                {item.episodes.map((ep: any) => (
                  <Link
                    key={ep.id}
                    href={`/watch/${ep.id}`}
                    className="flex items-center justify-between p-3 rounded-xl bg-surface-hover hover:bg-white/10 transition-colors border border-white/5"
                  >
                    <div>
                      <div className="text-sm font-semibold text-white">
                        E{ep.episodeNumber}: {ep.title}
                      </div>
                      <div className="text-xs text-gray-400">{Math.floor(ep.durationSeconds / 60)}m</div>
                    </div>
                    <Play className="w-4 h-4 text-primary" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
