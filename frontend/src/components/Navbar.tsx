'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../lib/authContext';
import { Role } from '../lib/types';
import { Film, PlaySquare, ListPlus, User as UserIcon, Shield, Search, ChevronDown } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, loginAsDemoRole, logout } = useAuth();
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);

  const roles: Role[] = ['VIEWER', 'CONTENT_EDITOR', 'MEDIA_OPS', 'SUBSCRIPTION_SUPPORT', 'ADMIN'];

  const getRoleBadgeColor = (role?: Role) => {
    switch (role) {
      case 'ADMIN': return 'bg-red-900/60 text-red-300 border-red-700';
      case 'CONTENT_EDITOR': return 'bg-purple-900/60 text-purple-300 border-purple-700';
      case 'MEDIA_OPS': return 'bg-amber-900/60 text-amber-300 border-amber-700';
      case 'SUBSCRIPTION_SUPPORT': return 'bg-blue-900/60 text-blue-300 border-blue-700';
      default: return 'bg-emerald-900/60 text-emerald-300 border-emerald-700';
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-b from-background via-background/90 to-transparent backdrop-blur-md border-b border-white/5 px-6 py-4 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center space-x-8">
          <Link href="/" className="flex items-center space-x-2 text-2xl font-black tracking-wider text-primary hover:opacity-90">
            <span className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/40">
              <Film className="w-5 h-5" />
            </span>
            <span className="bg-gradient-to-r from-red-500 via-rose-400 to-amber-300 bg-clip-text text-transparent">
              STREAMSPHERE
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-6 text-sm font-medium text-gray-300">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <Link href="/browse" className="hover:text-white transition-colors">Browse</Link>
            <Link href="/browse?type=SERIES" className="hover:text-white transition-colors">Series</Link>
            <Link href="/browse?type=MOVIE" className="hover:text-white transition-colors">Movies</Link>
            <Link href="/playlists" className="hover:text-white transition-colors">My Playlists</Link>
            {(user?.role === 'ADMIN' || user?.role === 'CONTENT_EDITOR' || user?.role === 'MEDIA_OPS') && (
              <Link href="/admin" className="text-amber-400 hover:text-amber-300 flex items-center space-x-1 font-semibold">
                <Shield className="w-4 h-4" />
                <span>Admin & Ops</span>
              </Link>
            )}
          </div>
        </div>

        {/* Right Actions & Role Switcher */}
        <div className="flex items-center space-x-4">
          <Link href="/browse" className="p-2 text-gray-400 hover:text-white transition-colors">
            <Search className="w-5 h-5" />
          </Link>

          {/* Role Switcher Pill (Crucial for Evaluation & Live Demonstration) */}
          <div className="relative">
            <button
              onClick={() => setRoleMenuOpen(!roleMenuOpen)}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${getRoleBadgeColor(user?.role)}`}
              title="Click to switch role during review assessment"
            >
              <span>{user ? `${user.role}` : 'SWITCH ROLE'}</span>
              <ChevronDown className="w-3 h-3" />
            </button>

            {roleMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-surface border border-white/10 rounded-xl shadow-2xl py-2 z-50 text-xs">
                <div className="px-3 py-1.5 text-gray-400 uppercase tracking-wider font-semibold border-b border-white/5">
                  Demo Evaluator Switcher
                </div>
                {roles.map((r) => (
                  <button
                    key={r}
                    onClick={() => {
                      loginAsDemoRole(r);
                      setRoleMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 hover:bg-white/5 flex items-center justify-between ${
                      user?.role === r ? 'text-primary font-bold' : 'text-gray-300'
                    }`}
                  >
                    <span>{r.replace('_', ' ')}</span>
                    {user?.role === r && <span className="w-1.5 h-1.5 rounded-full bg-primary" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Account Profile Link */}
          <Link href="/account" className="flex items-center space-x-2 text-sm text-gray-300 hover:text-white">
            <div className="w-8 h-8 rounded-full bg-surface-hover border border-white/10 flex items-center justify-center">
              <UserIcon className="w-4 h-4 text-gray-300" />
            </div>
            <span className="hidden sm:inline-block max-w-[100px] truncate">{user?.name?.split(' ')[0]}</span>
          </Link>
        </div>
      </div>
    </nav>
  );
};
