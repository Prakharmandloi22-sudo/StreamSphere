'use client';

import React, { useState, useEffect, useRef } from 'react';
import { api } from '../lib/api';
import { PlaybackAuthResponse, MediaItem } from '../lib/types';
import { Play, Pause, Volume2, VolumeX, Maximize, RotateCcw, AlertCircle, ShieldAlert } from 'lucide-react';

interface VideoPlayerProps {
  mediaId: string;
  onBack: () => void;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ mediaId, onBack }) => {
  const [authData, setAuthData] = useState<PlaybackAuthResponse | null>(null);
  const [error, setError] = useState<{ code: string; message: string } | null>(null);
  const [revokedError, setRevokedError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [selectedQuality, setSelectedQuality] = useState<string>('Auto');

  const videoRef = useRef<HTMLVideoElement>(null);
  const heartbeatTimer = useRef<NodeJS.Timeout | null>(null);

  // 1. Authorize Playback with Server
  useEffect(() => {
    let isMounted = true;

    async function authorize() {
      try {
        setLoading(true);
        setError(null);
        setRevokedError(null);
        const res = await api.authorizePlayback(mediaId);
        if (isMounted) {
          setAuthData(res);
          setCurrentTime(res.resumePositionSeconds || 0);
        }
      } catch (err: any) {
        if (isMounted) {
          setError({
            code: err.code || 'AUTHORIZATION_FAILED',
            message: err.message || 'Unable to authorize playback'
          });
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    authorize();

    return () => {
      isMounted = false;
      if (heartbeatTimer.current) clearInterval(heartbeatTimer.current);
    };
  }, [mediaId]);

  // 2. Setup Heartbeat Progress Sync & Mid-Playback Entitlement Guard
  useEffect(() => {
    if (!authData) return;

    heartbeatTimer.current = setInterval(async () => {
      try {
        const hb = await api.sendHeartbeat({
          sessionToken: authData.playbackToken,
          positionSeconds: Math.floor(currentTime),
          durationSeconds: Math.floor(duration || 7200)
        });

        if (!hb.canContinue) {
          // Mid-stream revocation discovered!
          setRevokedError(hb.message || 'Subscription expired or stream revoked.');
          if (videoRef.current) videoRef.current.pause();
        }
      } catch (err: any) {
        if (err.statusCode === 403 || err.code === 'PLAYBACK_TERMINATED') {
          setRevokedError(err.message || 'Playback has been stopped server-side.');
          if (videoRef.current) videoRef.current.pause();
        }
      }
    }, 15000); // Heartbeat every 15s

    return () => {
      if (heartbeatTimer.current) clearInterval(heartbeatTimer.current);
    };
  }, [authData, currentTime, duration]);

  // Clean termination on unmount
  useEffect(() => {
    return () => {
      if (authData?.playbackToken) {
        api.terminateSession(authData.playbackToken).catch(() => {});
      }
    };
  }, [authData]);

  // Video Controls
  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
      setDuration(videoRef.current.duration || 7200);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
    if (videoRef.current) {
      videoRef.current.currentTime = time;
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const toggleFullscreen = () => {
    const el = document.getElementById('player-container');
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black flex flex-col items-center justify-center z-50">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-gray-300 font-mono text-sm tracking-wider">Verifying Entitlements & Cryptographic Token...</p>
      </div>
    );
  }

  // Error State: Expired subscription, upgrade needed, or concurrent screen limit
  if (error) {
    return (
      <div className="fixed inset-0 bg-black flex flex-col items-center justify-center p-6 z-50 text-center">
        <div className="w-16 h-16 rounded-full bg-red-950/80 border border-red-800 flex items-center justify-center text-red-400 mb-6 shadow-xl">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">{error.code.replace(/_/g, ' ')}</h2>
        <p className="text-gray-400 max-w-md mb-6">{error.message}</p>
        <button
          onClick={onBack}
          className="px-6 py-2.5 rounded-lg bg-primary text-white font-semibold hover:bg-primary-hover transition-colors"
        >
          Return to Catalog
        </button>
      </div>
    );
  }

  // Mid-Stream Revocation Cutoff Overlay (Capstone Challenge Demonstration)
  if (revokedError) {
    return (
      <div className="fixed inset-0 bg-black/95 backdrop-blur-md flex flex-col items-center justify-center p-6 z-50 text-center animate-in zoom-in-95">
        <div className="w-16 h-16 rounded-full bg-amber-950/80 border border-amber-800 flex items-center justify-center text-amber-400 mb-6 shadow-xl animate-bounce">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Playback Interrupted Server-Side</h2>
        <p className="text-gray-300 max-w-md mb-6 font-mono text-sm">{revokedError}</p>
        <button
          onClick={onBack}
          className="px-6 py-2.5 rounded-lg bg-surface-hover border border-white/20 text-white font-semibold hover:bg-white/10 transition-colors"
        >
          Close Player
        </button>
      </div>
    );
  }

  return (
    <div id="player-container" className="fixed inset-0 bg-black z-50 flex flex-col select-none group">
      {/* Video Element */}
      <div className="relative flex-1 flex items-center justify-center bg-black">
        <video
          ref={videoRef}
          src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
          className="w-full h-full object-contain"
          onTimeUpdate={handleTimeUpdate}
          onEnded={() => setIsPlaying(false)}
          onClick={togglePlay}
          autoPlay
        />

        {/* Top Overlay Controls */}
        <div className="absolute top-0 left-0 right-0 p-6 bg-gradient-to-b from-black/80 to-transparent flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <button
            onClick={onBack}
            className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm font-semibold backdrop-blur-md flex items-center space-x-2"
          >
            <span>&larr; Exit Player</span>
          </button>

          <div className="flex items-center space-x-3 text-xs font-mono text-gray-300">
            <span className="px-2 py-1 rounded bg-black/60 border border-white/10">
              Max Allowed: {authData?.maxResolution}
            </span>
            <span className="px-2 py-1 rounded bg-emerald-950/80 border border-emerald-800 text-emerald-300">
              Signed Token Active
            </span>
          </div>
        </div>

        {/* Bottom Overlay Controls */}
        <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/90 via-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 space-y-3">
          {/* Seek Bar */}
          <input
            type="range"
            min={0}
            max={duration || 100}
            value={currentTime}
            onChange={handleSeek}
            className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-primary"
          />

          <div className="flex items-center justify-between text-white">
            <div className="flex items-center space-x-4">
              <button onClick={togglePlay} className="hover:text-primary transition-colors">
                {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current" />}
              </button>

              <button onClick={toggleMute} className="hover:text-primary transition-colors">
                {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </button>

              <span className="text-xs text-gray-400 font-mono">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            <div className="flex items-center space-x-4">
              {/* Rendition Selector */}
              <div className="flex items-center space-x-1.5 text-xs font-mono">
                <span>Rendition:</span>
                <select
                  value={selectedQuality}
                  onChange={(e) => setSelectedQuality(e.target.value)}
                  className="bg-black/60 border border-white/20 rounded px-2 py-1 text-white focus:outline-none"
                >
                  <option value="Auto">Auto (Adaptive)</option>
                  {authData?.availableQualities.map((q) => (
                    <option key={q} value={q}>{q}</option>
                  ))}
                </select>
              </div>

              <button onClick={toggleFullscreen} className="hover:text-primary transition-colors">
                <Maximize className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
