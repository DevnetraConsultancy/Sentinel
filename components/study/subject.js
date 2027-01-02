import { useEffect, useState } from 'react';
import { keep, onProgress } from '../../lib/keep';
import { exactPct } from '../../lib/progress';

// What Math, Reasoning, Polity and Static GK share. Each subject's own file says what is different: see subjects/.
// An item is what a reader learns one at a time: a question type, a question or a fact. It is { id, cid, lvl, … }.
export const DAILY = 15;
const RANK_NAMES = [['Beginner', 'নতুন'], ['Learner', 'শিক্ষার্থী'], ['Problem Solver', 'সমাধানী'], ['Quick Thinker', 'চটপটে'], ['Exam Ready', 'পরীক্ষার জন্য তৈরি'], ['Expert', 'বিশেষজ্ঞ']];

const day = (ago = 0) => new Date(Date.now() - ago * 864e5).toLocaleDateString('en-CA');

// The way Math and Reasoning keep progress; Polity and Static GK bring their own.
const asStudy = {
  blank: { xp: 0, day: '', streak: 0, stats: {}, best: {}, qclear: {}, read: {}, flags: {}, games: {}, daily: { day: '', n: 0 }, last: '' },
  state: (save, x) => save.qclear?.[x.cid]?.[x.id],
  write: (d, x, ok, learn, xp) => {
    const s = ((d.stats[x.cid] ??= {})[x.id] ??= { c: 0, w: 0 });
    if (ok) s.c += 1; else s.w += 1;
    d.xp += xp;
    if (learn) (d.qclear[x.cid] ??= {})[x.id] = ok ? 1 : 0;
  },
  run: (d) => d,   // where the days in a row are kept
  days: 'streak',
  best: (save) => save.games,
  forget: (d, ch) => { for (const k of ['qclear', 'stats', 'read']) delete d[k][ch.id]; },
};

export function makeSubject(own) {
  const S = { ...asStudy, ...own };
  S.chapters = S.sections.flatMap((s) => s.chapters);
  S.items = S.chapters.flatMap((c) => c.items);
  const inOrder = S.units.flatMap((u) => u.secs.flatMap((i) => S.sections[i].chapters));   // as the home page lists them
  S.nextChapter = (left) => inOrder.find(left) || inOrder[0];
  const byId = Object.fromEntries(S.chapters.map((c) => [c.id, c]));
  S.chapter = (id) => (Object.hasOwn(byId, id) ? byId[id] : undefined);
  const ranks = S.ranks.map((n, i) => [n, ...(RANK_NAMES[i] || S.champion)]);
  S.learnt = (save, x) => S.state(save, x) === 1;
  S.progress = (save, items) => {
    const n = items.filter((x) => S.learnt(save, x)).length;
    return { n, total: items.length, done: items.length > 0 && n === items.length, pct: exactPct(n, items.length) };
  };
  S.totals = (save) => {
    const all = S.progress(save, S.items), at = ranks.findLastIndex(([n]) => all.n >= n), run = S.run(save) || {};
    return {
      ...all, rank: ranks[at], nextRank: ranks[at + 1],
      streak: run.day === day() || run.day === day(1) ? run[S.days] : 0,
      today: save.daily?.day === day() ? save.daily.n : 0,
    };
  };
  // One answered question. learn: a right answer marks the item as learned, a wrong one opens it again.
  S.record = (d, x, ok, xp, learn) => {
    S.write(d, x, ok, learn, xp);
    if (!ok) return;
    const run = S.run(d);
    if (run.day !== day()) { run[S.days] = run.day === day(1) ? run[S.days] + 1 : 1; run.day = day(); }
    d.daily = { day: day(), n: (d.daily?.day === day() ? d.daily.n : 0) + 1 };
  };
  const files = {}, load = S.load;
  S.load = (id) => (files[id] ??= load(id).catch((e) => { delete files[id]; throw e; }));
  return S;
}

export function useSave(S) {
  const [save, setSave] = useState(S.blank);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const read = () => {
      try {
        const s = JSON.parse(localStorage.getItem(S.key));
        if (s) setSave({ ...S.blank, ...Object.fromEntries(Object.entries(s).filter(([, v]) => v !== null && v !== undefined)) });
      } catch {}
    };
    read();
    setReady(true);
    return onProgress(read);
  }, []);
  useEffect(() => { if (ready) keep(S.key, save); }, [save, ready]);
  const mut = (fn) => setSave((s) => { const n = structuredClone(s); fn(n); return n; });
  return { save, mut, ready, reset: () => setSave({ ...S.blank, last: save.last }) };
}

// One language and one sound setting for all of Sentinel.
export function useLang() {
  const [lang, set] = useState('en');
  useEffect(() => {
    let l = new URLSearchParams(location.search).get('lang');
    try { l ||= localStorage.getItem('sentinel-lang'); } catch {}
    if (l === 'bn') set('bn');
  }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  return [lang, (l) => { set(l); try { localStorage.setItem('sentinel-lang', l); } catch {} }];
}
export function useSound() {
  const [on, set] = useState(true);
  useEffect(() => { try { set(localStorage.getItem('geo.sfx') !== 'false'); } catch {} }, []);
  return [on, () => { set(!on); try { localStorage.setItem('geo.sfx', String(!on)); } catch {} if (!on) tone('ok', 1); }];
}
let audio;
export function tone(kind, streak = 1) {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
    const note = (freq, start, dur, type, vol) => {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + start;
      o.type = type; o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(audio.destination); o.start(t); o.stop(t + dur + 0.02);
    };
    if (kind === 'ok') { const up = Math.min(8, streak - 1) * 28; note(523.25 + up, 0, 0.14, 'triangle', 0.08); note(659.25 + up, 0.07, 0.18, 'triangle', 0.08); } else note(196, 0, 0.2, 'triangle', 0.07);
  } catch {}
}
