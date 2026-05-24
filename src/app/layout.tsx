import type { Metadata } from 'next';
import { Inter, Merriweather } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const merriweather = Merriweather({
  subsets: ['latin'],
  weight: ['400', '700', '900'],
  variable: '--font-merriweather',
  display: 'swap',
});

const siteName = process.env.NEXT_PUBLIC_SITE_NAME ?? 'TV Sul Capixaba';
const siteDesc = process.env.NEXT_PUBLIC_SITE_DESCRIPTION ?? 'Portal de notícias regionais do Sul do Espírito Santo';
const siteUrl  = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://tvmarataizes.digital/tvsulcapixaba';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: siteName, template: `%s | ${siteName}` },
  description: siteDesc,
  openGraph: {
    type: 'website',
    siteName,
    locale: 'pt_BR',
    url: siteUrl,
  },
  twitter: { card: 'summary_large_image' },
  robots: { index: true, follow: true },
  alternates: { canonical: siteUrl },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${merriweather.variable}`}>
      <body className="bg-portal-bg text-portal-text antialiased">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: { fontFamily: 'var(--font-inter)', fontSize: '14px' },
          }}
        />
      </body>
    </html>
  );
}
