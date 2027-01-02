'use client';
import { Calculator, ChartPie, Triangle } from 'lucide-react';
import list from '../../../lib/chapters/index.json';
import StudyApp from '../StudyApp';
import { makeSubject } from '../subject';
import { taught } from './taught';

const S = makeSubject({
  ...taught(list),
  key: 'onko-champion-v1', name: 'Math Champion', logo: '/sentinel/icons/math.svg',
  h1: { en: 'Maths for SSC and other exams', bn: 'SSC ও অন্য পরীক্ষার অঙ্ক' },
  reset: { en: 'Reset all your Math progress? This cannot be undone.', bn: 'অঙ্কের সব অগ্রগতি মুছে ফেলবে? আর ফেরানো যাবে না।' },
  units: [
    { id: 'arith', bn: 'পাটিগণিত', en: 'Arithmetic', icon: Calculator, secs: [0, 1, 2, 3] },
    { id: 'adv', bn: 'বীজগণিত', en: 'Algebra', icon: Triangle, secs: [4, 5] },
    { id: 'data', bn: 'ডেটা', en: 'Data', icon: ChartPie, secs: [6, 7] },
  ],
  ranks: [0, 25, 100, 250, 500, 800, 1104], champion: ['Math Champion', 'অঙ্ক চ্যাম্পিয়ন'],
  load: (id) => import(`../../../lib/chapters/${id}.js`).then((m) => m.default),
});

export default function MathApp() { return <StudyApp subject={S} />; }
