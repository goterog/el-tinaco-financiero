import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://el-tinaco-financiero.guillermo-a-otero.chatgpt.site'),
  title: 'El Tinaco Financiero',
  description: 'Un simulador educativo para visualizar cómo fluye tu dinero y construir libertad financiera.',
  openGraph: {
    title: 'El Tinaco Financiero',
    description: 'Visualiza tu dinero. Construye libertad.',
    type: 'website',
    locale: 'es_MX',
    images: [{ url: 'https://el-tinaco-financiero.guillermo-a-otero.chatgpt.site/og.png', width: 1200, height: 630, alt: 'El Tinaco Financiero' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'El Tinaco Financiero',
    description: 'Visualiza tu dinero. Construye libertad.',
    images: ['https://el-tinaco-financiero.guillermo-a-otero.chatgpt.site/og.png'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es-MX">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
