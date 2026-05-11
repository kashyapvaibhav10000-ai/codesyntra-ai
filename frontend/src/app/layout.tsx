import type { Metadata } from 'next';
import { Providers } from '@/components/Providers';
import '../styles/globals.css';

export const metadata: Metadata = {
  title: {
    default: 'CodeSyntra AI',
    template: '%s | CodeSyntra AI',
  },
  description: 'AI-powered repository recommendations, architecture analysis, and developer intelligence.',
  keywords: ['AI', 'developer tools', 'repository search', 'code analysis', 'architecture'],
  metadataBase: new URL(process.env['NEXT_PUBLIC_APP_URL'] ?? 'http://localhost:3000'),
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>): React.ReactElement {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
