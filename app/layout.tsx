import 'maplibre-gl/dist/maplibre-gl.css';
import './globals.css';
import { Metadata, Viewport } from 'next';
import BottomNav from '@/components/BottomNav';
import CloudSync from '@/components/CloudSync';
import AuthProvider from '@/components/AuthProvider';
import VoiceTripPlanner from '@/components/VoiceTripPlanner';

export const metadata: Metadata = {
  title: 'Roamly — Travel smarter',
  description: 'Hackathon travel planning MVP',
  icons: { icon: '/logo.jpg', apple: '/logo.jpg' },
};
export const viewport: Viewport = { width:'device-width', initialScale:1, viewportFit:'cover', themeColor:'#163d30' };
export default function RootLayout({children}:{children:React.ReactNode}){
 return <html lang="en"><body><AuthProvider><CloudSync/><main className="mobile-shell"><div className="safe-top">{children}</div><VoiceTripPlanner/><BottomNav/></main></AuthProvider></body></html>
}
