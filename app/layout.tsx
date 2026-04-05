import type { Metadata, Viewport } from 'next';
import './globals.css';

export const viewport: Viewport = {
  themeColor: '#4f46e5', // indigo-600
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export const metadata: Metadata = {
  title: {
    default: 'Balti Dictionary | English to Balti Translation & AI Search',
    template: '%s | Balti Dictionary',
  },
  description: 'Comprehensive Balti to English and English to Balti dictionary. Search words in Roman, Arabic script, or English. Features AI-powered fallback translations and audio pronunciation.',
  keywords: ['Balti', 'Dictionary', 'Balti language', 'Gilgit-Baltistan', 'Kargil', 'Tibetic language', 'Balti translation', 'English to Balti', 'Balti to English', 'Learn Balti'],
  authors: [{ name: 'Balti Dictionary Contributors' }],
  creator: 'Balti Dictionary',
  publisher: 'Balti Dictionary',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    title: 'Balti Dictionary | English to Balti Translation',
    description: 'Comprehensive Balti to English dictionary with AI-powered search and audio pronunciation. Learn the language of Gilgit-Baltistan and Kargil.',
    url: 'https://baltidictionary.com',
    siteName: 'Balti Dictionary',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Balti Dictionary | English to Balti Translation',
    description: 'Comprehensive Balti to English dictionary with AI-powered search and audio pronunciation.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
