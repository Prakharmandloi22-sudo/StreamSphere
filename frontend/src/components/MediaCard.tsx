'use client';

import React from 'react';
import { MediaItem, ContentTier } from '../lib/types';
import { Play, Plus, Check } from 'lucide-react';
import Link from 'next/link';

interface MediaCardProps {
  item: MediaItem;
  onSelect: (item: MediaItem) => void;
  progressPercent?: number;
}

export const MediaCard: React.FC<MediaCardProps> = ({ item, onSelect, progressPercent }) => {
  const getTierBadge = (tier: ContentTier) => {
    switch (tier) {
      case 'FREE':
        return <span className="px-1.5 py-0.5 rounded bg-emerald-500/80 text-black font-black text-[10px] tracking-wider uppercase">FREE</span>;
      case 'PREMIUM':
        return <span className="px-1.5 py-0.5 rounded bg-amber-400 text-black font-black text-[10px] tracking-wider uppercase">4K ULTRA</span>;
      default:
        return <span className="px-1.5 py-0.5 rounded bg-primary text-white font-bold text-[10px] tracking-wider uppercase">HD</span>;
    }
  };

  const posterImage = item.posterUrl || 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&q=80';

  return (
    <div
      onClick={() => onSelect(item)}
      className="group relative flex-none w-44 sm:w-56 rounded-lg overflow-hidden cursor-pointer transition-all duration-300 transform hover:scale-105 hover:z-20 bg-surface shadow-lg hover:shadow-2xl hover:shadow-black/80"
    >
      {/* Thumbnail Aspect Ratio 2:3 */}
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-surface-hover">
        <img
          src={posterImage}
          alt={item.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          loading="lazy"
        />

        {/* Top Badges */}
        <div className="absolute top-2 left-2 flex items-center space-x-1.5">
          {getTierBadge(item.contentTier)}
        </div>

        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3">
          <div className="flex items-center space-x-2 mb-2">
            <Link
              href={`/watch/${item.id}`}
              onClick={(e) => e.stopPropagation()}
              className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center hover:bg-primary hover:text-white transition-colors"
            >
              <Play className="w-4 h-4 fill-current ml-0.5" />
            </Link>
          </div>
          <p className="text-xs text-gray-300 line-clamp-2">{item.description}</p>
        </div>

        {/* Viewing Progress Bar (if watched) */}
        {progressPercent !== undefined && progressPercent > 0 && (
          <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-gray-800">
            <div
              className="h-full bg-primary"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        )}
      </div>

      {/* Meta Footer */}
      <div className="p-2.5">
        <h4 className="font-semibold text-sm text-white truncate">{item.title}</h4>
        <div className="flex items-center space-x-2 text-[11px] text-gray-400 mt-1">
          <span>{item.releaseYear}</span>
          <span>•</span>
          <span className="border border-gray-700 px-1 rounded">{item.ageRating}</span>
          <span>•</span>
          <span>{item.genres[0]}</span>
        </div>
      </div>
    </div>
  );
};
