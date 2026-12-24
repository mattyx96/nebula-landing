import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import 'nebula-ds-react-library/style';
import './globals.css';
import { NebulaProviders } from './components/NebulaProviders';

export const metadata: Metadata = {
  title: 'Nebula Design System 2.0',
  description:
    'Retro-futuristic React 19 UI library inspired by 1970s space-age industrial design, Bauhaus geometry, and LCARS consoles.',
  icons: {
    icon: [
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon.ico', sizes: 'any' },
    ],
    shortcut: '/favicon.ico',
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
};

const THEME_INIT_SCRIPT =
  "(function(){try{var d=window.matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.setAttribute('data-nb-theme',d?'dark':'light');}catch(e){}})();";

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Exo+2:wght@500;600;700&family=Fragment+Mono:ital@0;1&family=IBM+Plex+Mono:wght@400;500&family=Instrument+Sans:wght@400;500;600;700&family=Michroma&family=Orbitron:wght@400..900&family=Roboto+Mono:ital,wght@0,400..700;1,400..700&family=Space+Grotesk:wght@500;600;700&family=Space+Mono:wght@400;700&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <NebulaProviders>{children}</NebulaProviders>
      </body>
    </html>
  );
}
