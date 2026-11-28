'use client';

import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/authContext';
import { Shield, Film, Activity, RefreshCw, Upload, FileText, CheckCircle2 } from 'lucide-react';

export default function AdminPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [jobs, setJobs] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // New Media Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [releaseYear, setReleaseYear] = useState(2025);
  const [tier, setTier] = useState('STANDARD');
  const [genre, setGenre] = useState('Sci-Fi');
  const [statusMsg, setStatusMsg] = useState('');

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const [s, j, logs] = await Promise.all([
        api.getAdminStats().catch(() => null),
        api.getAdminJobs().catch(() => []),
        api.getAuditLogs().catch(() => [])
      ]);
      setStats(s);
      setJobs(j);
      setAuditLogs(logs);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleCreateMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createMediaItem({
        title,
        description,
        releaseYear: Number(releaseYear),
        contentTier: tier,
        genres: [genre],
        status: 'PUBLISHED'
      });
      setStatusMsg(`Media title '${title}' published successfully!`);
      setTitle('');
      setDescription('');
      loadDashboard();
    } catch (err: any) {
      setStatusMsg(`Failed: ${err.message}`);
    }
  };

  const handleRetryJob = async (jobId: string) => {
    await api.retryJob(jobId);
    loadDashboard();
  };

  return (
    <div className="pt-24 px-6 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-white/5">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center space-x-2">
            <Shield className="w-8 h-8 text-primary" />
            <span>Media Operations & Admin Portal</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Logged in as: <strong className="text-white">{user?.name}</strong> ({user?.role})
          </p>
        </div>

        <button
          onClick={loadDashboard}
          className="px-4 py-2 rounded-lg bg-surface border border-white/10 hover:bg-white/5 text-xs text-gray-300 flex items-center space-x-2 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Metrics</span>
        </button>
      </div>

      {statusMsg && (
        <div className="p-4 rounded-xl bg-primary/20 border border-primary/40 text-sm text-gray-200">
          {statusMsg}
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-surface border border-white/5">
          <div className="text-xs text-gray-400 font-semibold uppercase">Total Users</div>
          <div className="text-2xl font-black text-white mt-1">{stats?.totalUsers || 6}</div>
        </div>
        <div className="p-5 rounded-2xl bg-surface border border-white/5">
          <div className="text-xs text-gray-400 font-semibold uppercase">Published Catalog</div>
          <div className="text-2xl font-black text-white mt-1">{stats?.totalMediaItems || 5}</div>
        </div>
        <div className="p-5 rounded-2xl bg-surface border border-white/5">
          <div className="text-xs text-gray-400 font-semibold uppercase">Active Streams</div>
          <div className="text-2xl font-black text-cyan-400 mt-1">{stats?.activeStreams || 0}</div>
        </div>
        <div className="p-5 rounded-2xl bg-surface border border-white/5">
          <div className="text-xs text-gray-400 font-semibold uppercase">Processing Queue</div>
          <div className="text-2xl font-black text-amber-400 mt-1">{stats?.queuedJobs || 0}</div>
        </div>
      </div>

      {/* Main 2-Column: Upload/Publish Form + Transcoding Jobs Monitor */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Publish New Media Item */}
        <div className="p-6 rounded-2xl bg-surface border border-white/5 space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center space-x-2">
            <Upload className="w-5 h-5 text-primary" />
            <span>Publish Content Metadata</span>
          </h3>

          <form onSubmit={handleCreateMedia} className="space-y-4">
            <div>
              <label className="text-xs text-gray-400 block mb-1">Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Chronicles of Mars"
                className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/10 text-white text-sm focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="text-xs text-gray-400 block mb-1">Synopsis / Description</label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detailed plot synopsis..."
                className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/10 text-white text-sm focus:outline-none focus:border-primary"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs text-gray-400 block mb-1">Release Year</label>
                <input
                  type="number"
                  value={releaseYear}
                  onChange={(e) => setReleaseYear(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/10 text-white text-sm"
                />
              </div>

              <div>
                <label className="text-xs text-gray-400 block mb-1">Tier</label>
                <select
                  value={tier}
                  onChange={(e) => setTier(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/10 text-white text-sm"
                >
                  <option value="FREE">FREE</option>
                  <option value="BASIC">BASIC</option>
                  <option value="STANDARD">STANDARD</option>
                  <option value="PREMIUM">PREMIUM</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-gray-400 block mb-1">Primary Genre</label>
                <select
                  value={genre}
                  onChange={(e) => setGenre(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/10 text-white text-sm"
                >
                  <option value="Sci-Fi">Sci-Fi</option>
                  <option value="Action">Action</option>
                  <option value="Documentary">Documentary</option>
                  <option value="Drama">Drama</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-primary text-white font-bold text-sm hover:bg-primary-hover shadow-lg shadow-primary/20 transition-all"
            >
              Publish to Catalog
            </button>
          </form>
        </div>

        {/* Transcoding & Processing Jobs Monitor */}
        <div className="p-6 rounded-2xl bg-surface border border-white/5 space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center space-x-2">
            <Activity className="w-5 h-5 text-cyan-400" />
            <span>Transcoding Jobs Monitor</span>
          </h3>

          <div className="space-y-3 max-h-96 overflow-y-auto">
            {jobs.length === 0 ? (
              <p className="text-xs text-gray-500 italic">No media transcoding jobs in progress.</p>
            ) : (
              jobs.map((job) => (
                <div
                  key={job.id}
                  className="p-3.5 rounded-xl bg-surface-hover border border-white/5 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-semibold text-white">{job.jobType}</div>
                    <div className="text-gray-400 font-mono text-[10px]">
                      ID: {job.id.substring(0, 16)}... • Attempts: {job.attemptCount}/{job.maxAttempts}
                    </div>
                    {job.errorMessage && (
                      <div className="text-red-400 text-[11px] mt-1">{job.errorMessage}</div>
                    )}
                  </div>

                  <div className="flex items-center space-x-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      job.status === 'COMPLETED' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                      job.status === 'FAILED' ? 'bg-red-950 text-red-400 border border-red-800' :
                      'bg-amber-950 text-amber-400 border border-amber-800 animate-pulse'
                    }`}>
                      {job.status} ({job.progressPercent}%)
                    </span>

                    {job.status === 'FAILED' && (
                      <button
                        onClick={() => handleRetryJob(job.id)}
                        className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white font-semibold"
                      >
                        Retry
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Audit Logs Table */}
      <div className="p-6 rounded-2xl bg-surface border border-white/5 space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center space-x-2">
          <FileText className="w-5 h-5 text-purple-400" />
          <span>Security & Playback Audit Logs</span>
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-gray-400 border-b border-white/10">
              <tr>
                <th className="py-2">Timestamp</th>
                <th className="py-2">Action</th>
                <th className="py-2">Resource</th>
                <th className="py-2">User ID</th>
                <th className="py-2">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-gray-300">
              {auditLogs.slice(0, 10).map((log) => (
                <tr key={log.id} className="hover:bg-white/5">
                  <td className="py-2 font-mono text-[10px]">{new Date(log.createdAt).toLocaleTimeString()}</td>
                  <td className="py-2 font-semibold text-white">{log.action}</td>
                  <td className="py-2 font-mono text-cyan-400">{log.resourceType}</td>
                  <td className="py-2 font-mono">{log.userId || 'system'}</td>
                  <td className="py-2 font-mono text-gray-400">{log.ipAddress || '127.0.0.1'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
