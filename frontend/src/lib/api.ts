export function getApiBaseUrl(): string {
  if (typeof window !== 'undefined') {
    if ((window as any).__STREAMSPHERE_API_URL__) {
      return (window as any).__STREAMSPHERE_API_URL__;
    }
    const host = window.location.hostname || 'localhost';
    return process.env.NEXT_PUBLIC_API_URL || `http://${host}:5050/api/v1`;
  }
  return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5050/api/v1';
}

export async function fetchApi<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('streamsphere_token') : null;
  const deviceId = typeof window !== 'undefined' ? (localStorage.getItem('streamsphere_device_id') || 'browser-client') : 'ssr-client';

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'x-device-id': deviceId,
    ...(options.headers as Record<string, string> || {})
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const apiBase = getApiBaseUrl();
  const url = `${apiBase}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
  const res = await fetch(url, { ...options, headers });
  const data = await res.json();

  if (!res.ok || data.success === false) {
    const error: any = new Error(data.error?.message || 'API request failed');
    error.code = data.error?.code || 'UNKNOWN_ERROR';
    error.statusCode = res.status;
    error.details = data.error?.details;
    throw error;
  }

  return data.data;
}

export const api = {
  // Auth
  login: (credentials: any) => fetchApi<{ user: any; accessToken: string; refreshToken: string }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials)
  }),
  getMe: () => fetchApi<{ user: any }>('/auth/me'),

  // Catalog
  getCatalog: (params: Record<string, string> = {}) => {
    const qs = new URLSearchParams(params).toString();
    return fetchApi<any[]>(`/catalog${qs ? `?${qs}` : ''}`);
  },
  getFeatured: () => fetchApi<{ trending: any[]; featuredSeries: any[]; freeToWatch: any[] }>('/catalog/featured'),
  getMediaDetail: (idOrSlug: string) => fetchApi<any>(`/catalog/${idOrSlug}`),
  createMediaItem: (data: any) => fetchApi<any>('/catalog', { method: 'POST', body: JSON.stringify(data) }),

  // Playback
  authorizePlayback: (mediaItemId: string, deviceName = 'Web Browser') =>
    fetchApi<any>('/playback/authorize', {
      method: 'POST',
      body: JSON.stringify({ mediaItemId, deviceName })
    }),
  sendHeartbeat: (payload: { sessionToken: string; positionSeconds: number; durationSeconds?: number }) =>
    fetchApi<any>('/playback/heartbeat', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  terminateSession: (sessionToken: string) =>
    fetchApi<any>('/playback/terminate', {
      method: 'POST',
      body: JSON.stringify({ sessionToken })
    }),

  // Subscriptions
  getPlans: () => fetchApi<any[]>('/subscriptions/plans'),
  getMySubscription: () => fetchApi<any>('/subscriptions/my-subscription'),
  upgradePlan: (planCode: string) => fetchApi<any>('/subscriptions/upgrade', {
    method: 'POST',
    body: JSON.stringify({ planCode })
  }),
  cancelSubscription: () => fetchApi<any>('/subscriptions/cancel', { method: 'POST' }),

  // Watch History & Progress
  getContinueWatching: () => fetchApi<any[]>('/progress/continue-watching'),
  recordProgress: (data: any) => fetchApi<any>('/progress/record', {
    method: 'POST',
    body: JSON.stringify(data)
  }),

  // Playlists
  getPlaylists: () => fetchApi<any[]>('/playlists'),
  createPlaylist: (data: { title: string; description?: string }) =>
    fetchApi<any>('/playlists', { method: 'POST', body: JSON.stringify(data) }),
  addToPlaylist: (playlistId: string, mediaItemId: string) =>
    fetchApi<any>(`/playlists/${playlistId}/items`, {
      method: 'POST',
      body: JSON.stringify({ mediaItemId })
    }),
  removeFromPlaylist: (playlistId: string, mediaItemId: string) =>
    fetchApi<any>(`/playlists/${playlistId}/items/${mediaItemId}`, { method: 'DELETE' }),

  // Admin & Ops
  getAdminStats: () => fetchApi<any>('/admin/stats'),
  getAdminJobs: () => fetchApi<any[]>('/admin/jobs'),
  retryJob: (jobId: string) => fetchApi<any>(`/media/jobs/${jobId}/retry`, { method: 'POST' }),
  getAuditLogs: () => fetchApi<any[]>('/admin/audit-logs')
};
