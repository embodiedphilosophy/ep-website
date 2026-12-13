import './globals.css';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import Tracking from '@/components/Tracking';
import RoleTag from '@/components/RoleTag';
import AnnouncementBar from '@/components/AnnouncementBar';
import { getAnnouncements } from '@/lib/announcements';
import Script from 'next/script';

export const metadata = {
  title: 'Embodied Philosophy — An online school for the contemplative life',
  description: 'Yoga philosophy, meditation, and the world’s contemplative traditions, for thinking practitioners.',
  metadataBase: new URL('https://www.embodiedphilosophy.com'),
  openGraph: {
    siteName: 'Embodied Philosophy',
    type: 'website',
    title: 'Embodied Philosophy — An online school for the contemplative life',
    description: 'Yoga philosophy, meditation, and the world’s contemplative traditions, for thinking practitioners.',
  },
  twitter: { card: 'summary_large_image' },
};
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#FAF5EB' };

export default async function RootLayout({ children }) {
  const announcements = await getAnnouncements().catch(() => []);
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <AnnouncementBar items={announcements} />
        <Nav />
        <main>{children}</main>
        <Footer />
        <Tracking />
        <RoleTag />
        {/* Ether, the EP support chat (separate Vercel project: ep-support-agent) */}
        <Script src="https://ep-support-agent.vercel.app/widget.js" strategy="lazyOnload" />
      </body>
    </html>
  );
}
