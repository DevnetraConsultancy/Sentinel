import StudyPage, { studyMeta } from '../study/StudyPage';
import PolityApp from '../../components/study/subjects/polity';
import './polity.css';

export const metadata = studyMeta({
  path: 'polity', icon: 'polity', title: 'Polity Master: Indian Polity for UPSC and State PSC',
  description: 'Indian Polity for UPSC, WBCS and other exams: notes, Articles, landmark cases, flashcards and questions with reasons. In English and Bengali.',
});
export const viewport = { themeColor: '#1c3a78' };

export default function Page() { return <StudyPage><PolityApp /></StudyPage>; }
