import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'BigSale',
    template: '%s · BigSale',
  },
  description: 'BigSale – nebrangių prekių išparduotuvė su AI administravimu.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#faf9f6',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="lt">
      <body>{children}</body>
    </html>
  );
}
