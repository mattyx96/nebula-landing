import type { Metadata } from 'next';
import { LandingPageClient } from './components/LandingPageClient';

export const metadata: Metadata = {
  title: 'Nebula Design System 2.0',
  description:
    'Retro-futuristic UI. Engineered like flight hardware. Sculpted SVG hulls, tactile detent controls, and four instant style presets for React 19.',
};

export default function HomePage() {
  return <LandingPageClient />;
}
