'use client';

import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { Playlist, MediaItem } from '../../lib/types';
import { DetailModal } from '../../components/DetailModal';
import { ListPlus, Play, Trash2, FolderPlus } from 'lucide-react';
import Link from 'next/link';

export default function PlaylistsPage() {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [newTitle, setNewTitle] = useState('');
  const [selectedDetail, setSelectedDetail] = useState<MediaItem | null>(null);

  const loadPlaylists = async () => {
    try {
      const res = await api.getPlaylists();
      setPlaylists(res);
    } catch (err) {
      console.error('Failed to load playlists', err);
    }
  };

  useEffect(() => {
    loadPlaylists();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    await api.createPlaylist({ title: newTitle.trim() });
    setNewTitle('');
    loadPlaylists();
  };

  const handleRemove = async (playlistId: string, mediaItemId: string) => {
    await api.removeFromPlaylist(playlistId, mediaItemId);
    loadPlaylists();
  };

  return (
    <div className="pt-24 px-6 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/5">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">My Playlists</h1>
          <p className="text-xs text-gray-400 mt-1">Organize your favorite movies and binge-worthy shows.</p>
        </div>

        {/* Create Playlist Form */}
        <form onSubmit={handleCreate} className="flex items-center space-x-2">
          <input
            type="text"
            placeholder="New playlist name..."
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="px-3 py-2 rounded-lg bg-surface border border-white/10 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-primary"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-primary text-white font-semibold text-sm hover:bg-primary-hover flex items-center space-x-1.5 transition-colors"
          >
            <FolderPlus className="w-4 h-4" />
            <span>Create</span>
          </button>
        </form>
      </div>

      {playlists.length === 0 ? (
        <div className="py-20 text-center text-gray-500">
          <ListPlus className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p className="text-base font-semibold text-gray-400">No playlists created yet</p>
          <p className="text-xs mt-1">Create a playlist above or add items from content detail screens.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {playlists.map((pl) => (
            <div key={pl.id} className="p-6 rounded-2xl bg-surface border border-white/5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold text-white">{pl.title}</h3>
                  {pl.description && <p className="text-xs text-gray-400">{pl.description}</p>}
                </div>
                <span className="text-xs font-mono text-gray-500">{pl.items?.length || 0} titles</span>
              </div>

              {/* Playlist Items */}
              {pl.items && pl.items.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {pl.items.map(({ id, media }) => (
                    <div
                      key={id}
                      className="flex items-center justify-between p-3 rounded-xl bg-surface-hover border border-white/5 group hover:border-white/20 transition-all"
                    >
                      <div className="flex items-center space-x-3 overflow-hidden">
                        <img
                          src={media?.posterUrl || 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&q=80'}
                          alt={media?.title}
                          className="w-12 h-16 rounded object-cover flex-none"
                        />
                        <div className="truncate">
                          <h4 className="text-sm font-semibold text-white truncate">{media?.title}</h4>
                          <span className="text-xs text-gray-400">{Math.floor((media?.durationSeconds || 0) / 60)} mins</span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Link
                          href={`/watch/${media?.id}`}
                          className="p-2 rounded-lg bg-primary text-white hover:bg-primary-hover transition-colors"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                        </Link>
                        <button
                          onClick={() => handleRemove(pl.id, media?.id)}
                          className="p-2 text-gray-500 hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-500 italic">No media items in this playlist.</p>
              )}
            </div>
          ))}
        </div>
      )}

      <DetailModal
        item={selectedDetail}
        onClose={() => setSelectedDetail(null)}
        onAddToPlaylist={() => {}}
      />
    </div>
  );
}
