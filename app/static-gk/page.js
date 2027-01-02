import StudyPage, { studyMeta } from '../study/StudyPage';
import StaticGKApp from '../../components/study/subjects/gk';
import './static-gk.css';

export const metadata = studyMeta({
  path: 'static-gk', icon: 'sgk', title: 'Static GK Master: Static GK for WBCS, SSC and Railway Exams',
  description: 'Static GK for WBCS, SSC, railway and other exams: books, awards, important days, states, science and more, with flashcards and quizzes. In English and Bengali.',
});
export const viewport = { themeColor: '#4d2489' };

export default function Page() { return <StudyPage><StaticGKApp /></StudyPage>; }
