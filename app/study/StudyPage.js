import '../../public/geography/vendor/fonts/anek.css';
import '../../public/geography/css/style.css';
import './study.css';

// Before the app is ready: show the right one of its two layouts, and remember a link that is tapped too early.
const EARLY = "document.body.classList.toggle('home',!location.hash.replace(/^#\\/?/,''));addEventListener('hashchange',window.onEarlyHash=function(e){window.earlyHash=new URL(e.newURL).hash});";

export default function StudyPage({ children }) {
  return <><script dangerouslySetInnerHTML={{ __html: EARLY }} />{children}</>;
}

// The words search engines and shared links show.
export const studyMeta = ({ path, icon, title, description }) => ({
  alternates: { canonical: `/sentinel/${path}` }, title, description,
  openGraph: { title, description, images: ['/sentinel/home/og.jpg'], type: 'website', url: `/sentinel/${path}` },
  twitter: { card: 'summary_large_image' },
  icons: { icon: `/sentinel/icons/${icon}.svg` },
});
