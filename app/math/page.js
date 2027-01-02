import StudyPage, { studyMeta } from '../study/StudyPage';
import MathApp from '../../components/study/subjects/math';

export const metadata = studyMeta({
  path: 'math', icon: 'math', title: 'Math Champion: Maths for SSC and Other Exams',
  description: 'Maths for SSC CGL, CHSL and other exams: lessons, solved examples, endless practice, quizzes and calculators. In English and Bengali.',
});
export const viewport = { themeColor: '#0b4f4a' };

export default function Page() { return <StudyPage><MathApp /></StudyPage>; }
