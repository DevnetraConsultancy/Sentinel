import { Hind_Siliguri } from 'next/font/google';

// Self-hosted by next/font: unified Hind Siliguri for clean Bengali + Latin metrics with zero baseline breaks.
const body = Hind_Siliguri({ subsets: ['bengali', 'latin'], weight: ['400', '500', '600', '700'], display: 'swap', preload: false, variable: '--f-body' });

export const metadata = {
  metadataBase: new URL('https://devnetra.in'),
  title: 'Sentinel',
  description: 'Geography, polity, maths, reasoning and static GK for UPSC, WBCS and SSC.',
  icons: { icon: '/sentinel/icons/sentinel.svg', apple: '/sentinel/icons/sentinel-128.png' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="bn" className={body.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "try{if(localStorage.getItem('dn-side')==='hide')document.documentElement.classList.add('side-hide')}catch(e){}" }} />
        <script async src="/sentinel/account.js" />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
