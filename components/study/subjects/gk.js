'use client';
import { Globe2, Landmark, Palette, Trophy } from 'lucide-react';
import list from '../../../lib/sgk/index.json';
import { TOPIC_EN } from '../../../lib/sgk/names-en';
import StudyApp from '../StudyApp';
import { makeSubject } from '../subject';
import { useFacts } from '../Facts';

const bank = () => import('../../../lib/sgk/index.js');
const BENGALI = /[\u0980-\u09ff]/;

const S = makeSubject({
  key: 'sgk-v1', name: 'Static GK Master', logo: '/sentinel/icons/sgk.svg',
  h1: { en: 'Static GK for WBCS, SSC, railway and other exams', bn: 'WBCS, SSC, রেল ও অন্য পরীক্ষার স্ট্যাটিক জিকে' },
  reset: { en: 'Reset all your Static GK progress? This cannot be undone.', bn: 'স্ট্যাটিক জিকের সব অগ্রগতি মুছে ফেলবে? আর ফেরানো যাবে না।' },
  sections: list.map((s) => ({
    ...s,
    chapters: s.chapters.map(({ n, head, ...c }) => ({
      ...c, sec: s.id, head: head.map(([bn, en]) => ({ bn, en })),
      items: Array.from({ length: n }, (_, i) => ({ id: String(i), lvl: 1, cid: c.id })),
    })),
  })),
  units: [
    { id: 'ind', bn: 'ভারত', en: 'India', icon: Landmark, secs: [9, 10, 3] },
    { id: 'cul', bn: 'সংস্কৃতি', en: 'Culture', icon: Palette, secs: [8, 7, 0] },
    { id: 'awd', bn: 'পুরস্কার', en: 'Awards', icon: Trophy, secs: [1, 2, 4, 5] },
    { id: 'sciw', bn: 'বিশ্ব', en: 'World', icon: Globe2, secs: [6, 11, 12] },
  ],
  ranks: [0, 75, 300, 750, 1400, 2100, 2851], champion: ['Static GK Master', 'স্ট্যাটিক জিকে মাস্টার'],
  noun: { en: 'facts', one: 'fact', bn: 'তথ্য', of: 'তথ্যের' },
  kinds: ['rem', 'weak', 'all', 'truth', 'attack'],
  all: ['All Facts', 'সব তথ্য', 'Pick one of four answers', 'চারটে উত্তর থেকে বাছো'],
  inBengali: ['Some facts are in Bengali for now.'],

  blank: { s: {}, fc: {}, bm: [], quizzes: 0, best: {}, streak: { day: '', n: 0 }, daily: { day: '', n: 0 }, last: '' },
  state: (save, x) => save.s[`${x.cid}:${x.id}`]?.[2],
  write: (d, x, ok, learn) => {
    if (!learn) return;   // the games do not change what is learned
    const s = (d.s[`${x.cid}:${x.id}`] ??= [0, 0, 0]);
    s[ok ? 0 : 1] += 1;
    s[2] = ok ? 1 : 0;
  },
  run: (d) => (d.streak ??= { day: '', n: 0 }),
  days: 'n',
  best: (save) => save.best,
  forget: (d, ch) => { for (const k of ['s', 'fc']) for (const id of Object.keys(d[k])) if (id.startsWith(`${ch.id}:`)) delete d[k][id]; },

  load: (id) => bank().then((m) => ({ id, facts: m.TOPIC[id].facts, makeQ: m.makeQ })),
  question: (data, x) => {
    const f = data[x.cid].facts[x.id], q = data[x.cid].makeQ(f), en = TOPIC_EN[x.cid], given = q.dir === 'f' ? f.a : f.b, ask = q.dir === 'f' ? en[3] : en[4];
    return { bn: q.text, en: ask && !BENGALI.test(given) ? ask.replace(q.dir === 'f' ? '{a}' : '{b}', () => given) : q.text, opts: q.opts, ans: q.answer, why: q.note };
  },
  itemTo: (x) => `fact/${Number(x.id) + 1}`,
  finds: [],
  lines: { en: 'Facts', bn: 'তথ্য', load: () => bank().then((m) => m.FACTS.map((f) => [f.tp, `fact/${Number(f.id.split(':')[1]) + 1}`, `${f.a}: ${f.b}`])) },
  useStudy: useFacts,
});

export default function StaticGKApp() { return <StudyApp subject={S} />; }
