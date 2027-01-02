import StudyPage, { studyMeta } from '../study/StudyPage';
import ReasoningApp from '../../components/study/subjects/reasoning';
import './reasoning.css';

export const metadata = studyMeta({
  path: 'reasoning', icon: 'reasoning', title: 'Reasoning Master: Reasoning for SSC, Railway and Bank Exams',
  description: 'Verbal and non-verbal reasoning for SSC, railway, bank and CSAT: lessons, solved examples, endless practice and quizzes. In English and Bengali.',
});
export const viewport = { themeColor: '#7a3b12' };

export default function Page() { return <StudyPage><ReasoningApp /></StudyPage>; }
