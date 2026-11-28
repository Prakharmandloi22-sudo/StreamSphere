'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { VideoPlayer } from '../../../components/VideoPlayer';

export default function WatchPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  return (
    <div className="w-full h-screen bg-black">
      <VideoPlayer mediaId={id} onBack={() => router.back()} />
    </div>
  );
}
