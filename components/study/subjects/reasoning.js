'use client';
import { MessagesSquare, Shapes } from 'lucide-react';
import list from '../../../lib/reasoning/index.json';
import StudyApp from '../StudyApp';
import { makeSubject } from '../subject';
import { taught } from './taught';

const WITH_MATH = ['series', 'clock', 'calendar'];   // the same chapters as in Math

const base = taught(list);
// The bank describes each drawing in words at the end of the question; beside the drawing itself that is not needed.
const bare = (text) => text.replace(/\s*\[[^\]]*\]\s*$/, '');
const S = makeSubject({
  ...base,
  all: ['All Types', 'সব ধরন', 'Work it out, then pick one of four answers', 'ভেবে চারটে উত্তর থেকে বাছো'],
  key: 'reasoning-master-v1', name: 'Reasoning Master', logo: '/sentinel/icons/reasoning.svg',
  h1: { en: 'Reasoning for SSC, railway, bank and other exams', bn: 'SSC, রেল, ব্যাংক ও অন্য পরীক্ষার রিজনিং' },
  reset: { en: 'Reset all your Reasoning progress? This cannot be undone.', bn: 'রিজনিং-এর সব অগ্রগতি মুছে ফেলবে? আর ফেরানো যাবে না।' },
  units: [
    { id: 'verbal', bn: 'ভার্বাল', en: 'Verbal', icon: MessagesSquare, secs: [0, 1, 2, 3, 4, 5, 6] },
    { id: 'nonverbal', bn: 'নন-ভার্বাল', en: 'Non-Verbal', icon: Shapes, secs: [7, 8] },
  ],
  ranks: [0, 15, 60, 150, 300, 450, 590], champion: ['Reasoning Master', 'রিজনিং মাস্টার'],
  bare,
  question: (data, x) => {
    const q = base.question(data, x);
    return q.fig ? { ...q, en: bare(q.en), bn: bare(q.bn) } : q;
  },
  load: (id) => (WITH_MATH.includes(id) ? import(`../../../lib/chapters/${id}.js`) : import(`../../../lib/reasoning/ch/${id}.js`)).then((m) => m.default),
});

export default function ReasoningApp() { return <StudyApp subject={S} />; }
