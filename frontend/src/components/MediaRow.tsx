'use client';

import React, { useRef } from 'react';
import { MediaItem } from '../lib/types';
import { MediaCard } from './MediaCard';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface MediaRowProps {
  title: string;
  items: MediaItem[];
  onSelect: (item: MediaItem) => void;
  progressMap?: Record<string, number>;
}

export const MediaRow: React.FC<MediaRowProps> = ({ title, items, onSelect, progressMap = {} }) => {
  const rowRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollAmount = direction === 'left' ? -clientWidth * 0.75 : clientWidth * 0.75;
      rowRef.current.scrollTo({ left: scrollLeft + scrollAmount, behavior: 'smooth' });
    }
  };

  if (!items || items.length === 0) return null;

  return (
    <div className="my-8 px-6 max-w-7xl mx-auto relative group/row">
      <h2 className="text-xl sm:text-2xl font-bold text-white mb-4 tracking-tight flex items-center space-x-2">
        <span>{title}</span>
      </h2>

      {/* Navigation Buttons */}
      <button
        onClick={() => scroll('left')}
        className="absolute left-2 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-black/70 text-white flex items-center justify-center opacity-0 group-hover/row:opacity-100 hover:bg-primary transition-all duration-200"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>

      <button
        onClick={() => scroll('right')}
        className="absolute right-2 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-black/70 text-white flex items-center justify-center opacity-0 group-hover/row:opacity-100 hover:bg-primary transition-all duration-200"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* Cards Scroll Container */}
      <div
        ref={rowRef}
        className="flex space-x-4 overflow-x-auto scrollbar-hide py-3 px-1 scroll-smooth"
      >
        {items.map((item) => (
          <MediaCard
            key={item.id}
            item={item}
            onSelect={onSelect}
            progressPercent={progressMap[item.id]}
          />
        ))}
      </div>
    </div>
  );
};
