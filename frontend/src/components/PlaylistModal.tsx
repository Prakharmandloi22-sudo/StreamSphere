'use client';

import React, { useState, useEffect } from 'react';
import { api } from '../lib/api';
import { MediaItem, Playlist } from '../lib/types';
import { X, Plus, Check } from 'lucide-react';

interface PlaylistModalProps {
  item: MediaItem | null;
  onClose: () => void;
}

export const PlaylistModal: React.FC<PlaylistModalProps> = ({ item, onClose }) => {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [newTitle, setNewTitle] = useState('');
  const [creating, setCreating] = useState(false);
  const [addedMap, setAddedMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (item) {
      api.getPlaylists().then(setPlaylists).catch(() => {});
    }
  }, [item]);

  if (!item) return null;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setCreating(true);
    try {
      const pl = await api.createPlaylist({ title: newTitle.trim() });
      await api.addToPlaylist(pl.id, item.id);
      setAddedMap((prev) => ({ ...prev, [pl.id]: true }));
      setNewTitle('');
      const updated = await api.getPlaylists();
      setPlaylists(updated);
    } finally {
      setCreating(false);
    }
  };

  const handleToggle = async (playlistId: string) => {
    if (addedMap[playlistId]) {
      await api.removeFromPlaylist(playlistId, item.id);
      setAddedMap((prev) => ({ ...prev, [playlistId]: false }));
    } else {
      await api.addToPlaylist(playlistId, item.id);
      setAddedMap((prev) => ({ ...prev, [playlistId]: true }));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-surface border border-white/10 rounded-2xl p-6 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-lg font-bold text-white mb-1">Add to Playlist</h3>
        <p className="text-xs text-gray-400 mb-4">{item.title}</p>

        {/* Existing Playlists List */}
        <div className="space-y-2 max-h-52 overflow-y-auto mb-4">
          {playlists.map((pl) => {
            const isAdded = addedMap[pl.id] || pl.items?.some((i: any) => i.media?.id === item.id);
            return (
              <button
                key={pl.id}
                onClick={() => handleToggle(pl.id)}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-surface-hover hover:bg-white/10 border border-white/5 text-left text-sm text-white transition-colors"
              >
                <span>{pl.title}</span>
                <span className={`w-6 h-6 rounded-full flex items-center justify-center ${isAdded ? 'bg-primary text-white' : 'border border-white/20'}`}>
                  {isAdded && <Check className="w-3.5 h-3.5" />}
                </span>
              </button>
            );
          })}
        </div>

        {/* Create New Playlist Form */}
        <form onSubmit={handleCreate} className="space-y-3 pt-3 border-t border-white/10">
          <input
            type="text"
            placeholder="New playlist title..."
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/10 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-primary"
          />
          <button
            type="submit"
            disabled={creating || !newTitle.trim()}
            className="w-full py-2 rounded-lg bg-primary text-white font-semibold text-sm hover:bg-primary-hover disabled:opacity-50 transition-colors"
          >
            Create & Add
          </button>
        </form>
      </div>
    </div>
  );
};
