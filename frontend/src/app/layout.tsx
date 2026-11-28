import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '../lib/authContext';
import { Navbar } from '../components/Navbar';

export const metadata: Metadata = {
  title: 'StreamSphere - Video Content & Subscription Platform',
  description: 'Enterprise OTT streaming platform with robust playback entitlements, dynamic concurrency limits, and transcoded HLS multi-bitrate delivery.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-background text-gray-100 min-h-screen flex flex-col">
        <AuthProvider>
          <Navbar />
          <main className="flex-1 pb-16">{children}</main>
          <footer className="border-t border-white/5 py-8 text-center text-xs text-gray-500">
            <p>StreamSphere OTT Platform • Technical Skills Evaluation Cohort</p>
            <p className="mt-1">All media assets and subscription plans simulated in sandbox environment.</p>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
