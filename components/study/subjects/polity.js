'use client';
import { Building2, Landmark, ScrollText, Vote } from 'lucide-react';
import list from '../../../lib/polity/index.json';
import StudyApp from '../StudyApp';
import { makeSubject } from '../subject';
import { useNotes } from '../Notes';

const S = makeSubject({
  key: 'devnetra-polity-v1', name: 'Polity Master', logo: '/sentinel/icons/polity.svg',
  h1: { en: 'Indian Polity for UPSC, WBCS and other exams', bn: 'UPSC, WBCS ও অন্য পরীক্ষার ভারতীয় পলিটি' },
  reset: { en: 'Reset all your Polity progress? This cannot be undone.', bn: 'পলিটির সব অগ্রগতি মুছে ফেলবে? আর ফেরানো যাবে না।' },
  sections: list.map((s) => ({
    ...s,
    chapters: s.chapters.map((c) => ({
      ...c, sec: s.id,
      notes: c.notes.map(([bn, en]) => ({ bn, en })),
      items: [...c.levels].map((lvl, i) => ({ id: String(i), lvl: Number(lvl), cid: c.id, past: c.past.includes(i) })),
    })),
  })),
  units: [
    { id: 'const', bn: 'সংবিধান', en: 'Constitution', icon: ScrollText, secs: [0, 1] },
    { id: 'govt', bn: 'সরকার', en: 'Government', icon: Landmark, secs: [2, 3, 4, 5] },
    { id: 'bodies', bn: 'সংস্থা', en: 'Bodies', icon: Building2, secs: [6, 7, 8] },
    { id: 'dyn', bn: 'রাজনীতি', en: 'Politics', icon: Vote, secs: [9, 10] },
  ],
  ranks: [0, 50, 200, 500, 1000, 1500, 2064], champion: ['Polity Master', 'পলিটি মাস্টার'],
  noun: { en: 'questions', one: 'question', bn: 'প্রশ্ন', of: 'প্রশ্নের' },
  kinds: ['rem', 'weak', 'all', 'easy', 'medium', 'hard', 'past', 'exam'],
  all: ['All Questions', 'সব প্রশ্ন', 'The reason comes after each answer', 'প্রতিটা উত্তরের পরে কারণ'],
  inBengali: ['The notes are in Bengali for now.'],

  blank: { read: {}, ans: {}, book: {}, known: {}, tests: [], examBest: {}, day: '', streak: 0, last: '', daily: { day: '', n: 0 } },
  state: (save, x) => save.ans[`${x.cid}:${x.id}`]?.last,
  write: (d, x, ok, learn) => {
    const a = (d.ans[`${x.cid}:${x.id}`] ??= { c: 0, w: 0, last: 0 });
    if (ok) a.c += 1; else a.w += 1;
    if (learn) a.last = ok ? 1 : 0;
  },
  best: () => null,
  forget: (d, ch) => { delete d.read[ch.id]; for (const k of ['ans', 'known']) for (const id of Object.keys(d[k])) if (id.startsWith(`${ch.id}:`)) delete d[k][id]; },

  load: (id) => import(`../../../lib/polity/data/${id}.json`).then((m) => m.default),
  question: (data, x) => {
    const q = data[x.cid].mcqs[x.id];
    return { en: q.q, bn: q.qbn, opts: [0, 1, 2, 3], ans: q.a, text: (o, lang) => ((lang === 'bn' && q.obn) || q.o)[o], why: q.ex, past: q.pyq };
  },
  finds: [{ en: 'Notes', bn: 'নোটস', max: 20, of: (c) => c.notes.map((n, i) => [`notes/${i + 1}`, n]) }],
  lines: { en: 'Articles, Cases and Facts', bn: 'ধারা, রায় ও তথ্য', load: () => import('../../../lib/polity/search.json').then((m) => m.default) },
  useStudy: useNotes,
});

export default function PolityApp() { return <StudyApp subject={S} />; }
