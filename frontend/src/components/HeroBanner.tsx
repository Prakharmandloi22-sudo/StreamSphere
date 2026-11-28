'use client';

import React from 'react';
import { MediaItem } from '../lib/types';
import { Play, Info, Volume2 } from 'lucide-react';
import Link from 'next/link';

interface HeroBannerProps {
  item: MediaItem;
  onInfoClick: (item: MediaItem) => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({ item, onInfoClick }) => {
  const backdropImage = item.backdropUrl || item.posterUrl || 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1920&q=80';

  return (
    <div className="relative w-full h-[65vh] sm:h-[80vh] overflow-hidden">
      {/* Background Image with Cinematic Gradients */}
      <div className="absolute inset-0">
        <img
          src={backdropImage}
          alt={item.title}
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/70 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
      </div>

      {/* Content Meta */}
      <div className="relative max-w-7xl mx-auto h-full flex flex-col justify-end px-6 pb-20 z-10">
        <div className="max-w-2xl space-y-4">
          {/* Badge */}
          <div className="flex items-center space-x-2">
            <span className="px-2 py-0.5 rounded bg-primary text-white text-xs font-black tracking-wider uppercase">
              {item.type}
            </span>
            <span className="px-2 py-0.5 rounded bg-white/10 text-gray-200 text-xs font-semibold backdrop-blur-md">
              {item.contentTier} TIER
            </span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-none drop-shadow-lg">
            {item.title}
          </h1>

          <p className="text-gray-300 text-sm sm:text-base line-clamp-3 leading-relaxed drop-shadow">
            {item.description}
          </p>

          <div className="flex items-center space-x-4 pt-2">
            <Link
              href={`/watch/${item.id}`}
              className="px-6 py-3 rounded-lg bg-white text-black font-bold flex items-center space-x-2 hover:bg-primary hover:text-white transition-all shadow-xl hover:shadow-primary/40 transform hover:-translate-y-0.5"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>Watch Now</span>
            </Link>

            <button
              onClick={() => onInfoClick(item)}
              className="px-6 py-3 rounded-lg bg-surface/80 text-white font-semibold flex items-center space-x-2 hover:bg-surface border border-white/10 backdrop-blur-md transition-all"
            >
              <Info className="w-5 h-5" />
              <span>Details & Episodes</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
