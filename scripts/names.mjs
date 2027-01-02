// Writes the small files every subject opens with: the names of its chapters and of what is inside them.
// A chapter's own file is fetched only when the chapter is opened. The build stops if an English name is missing.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import * as math from '../lib/chapters/titles-en.js';
import { SECTIONS as MATH } from '../lib/chapters/index.js';
import * as rsn from '../lib/reasoning/titles-en.js';
import { SECTIONS as REASONING } from '../lib/reasoning/index.js';
import { PARTS } from '../lib/polity/chapters.js';
import { CATS } from '../lib/sgk/index.js';
import { CAT_EN, TOPIC_EN } from '../lib/sgk/names-en.js';

const file = (path) => new URL(`../lib/${path}`, import.meta.url);
const must = (x, what) => { if (!x) throw new Error(`Missing: ${what}`); return x; };
const write = (path, data, said) => { writeFileSync(file(path), `${JSON.stringify(data)}\n`); console.log(said); };
const size = (list) => list.reduce((n, s) => n + s.chapters.length, 0);

// Math and Reasoning: lessons and question types
const taught = (sections, names, shared) => sections.map((s, n) => ({
  id: `sec-${n}`, bn: s.bn.replace(/^(Non-verbal|Verbal) · /, ''), en: must(names.SECTION_EN[n], s.bn),
  chapters: s.chapters.map((c) => {
    const en = must(names.TITLES_EN[c.id] || shared?.TITLES_EN[c.id], c.id);
    for (const k of ['lessons', 'types']) if (en[k].length !== c[k].length) throw new Error(`${c.id}: ${c[k].length} ${k}, ${en[k].length} English names`);
    return {
      id: c.id, ...(c.id === 'start' ? { bn: 'পুরো সিলেবাস একসাথে', en: 'The Whole Syllabus Together' } : { bn: c.bn, en: c.en.replace(/ \((Non-Verbal|Reasoning)\)$/, '') }),
      lessons: c.lessons.map((l, i) => [l.lvl || 1, l.t, must(en.lessons[i], l.t)]),
      items: c.types.map((t, i) => [t.id, t.lvl, t.bn, must(en.types[i], t.bn)]),
    };
  }),
}));
const mathList = taught(MATH, math);
for (const s of mathList) for (const c of s.chapters) must(existsSync(file(`chapters/${c.id}.js`)), `${c.id}.js`); // the app opens a chapter by this name
write('chapters/index.json', mathList, `Math: ${size(mathList)} chapters listed.`);
const rsnList = taught(REASONING, rsn, math);
for (const s of rsnList) for (const c of s.chapters) must(existsSync(file(`reasoning/ch/${c.id}.js`)) || existsSync(file(`chapters/${c.id}.js`)), `${c.id}.js`);
write('reasoning/index.json', rsnList, `Reasoning: ${size(rsnList)} chapters listed.`);

// Polity: the headings of the notes, and the level of every question. search.json holds what the search looks through.
const found = [];
const polity = PARTS.map((p) => ({
  id: p.id, bn: p.bn, en: p.en,
  chapters: p.chapters.map(([id, bn, en]) => {
    const c = JSON.parse(readFileSync(file(`polity/data/${id}.json`), 'utf8'));
    c.articles.forEach(([no, text]) => found.push([id, 'articles', `${no}: ${text}`]));
    c.cases.forEach(([name, year, text]) => found.push([id, 'cases', `${name} (${year}): ${text}`]));
    c.facts.forEach((text) => found.push([id, 'facts', text]));
    c.mcqs.forEach((q, i) => must(q.q && q.qbn && q.ex && q.o.length === 4 && (!q.obn || q.obn.length === 4) && q.a >= 0 && q.a < 4, `part of question ${id} ${i}`));
    return {
      id, bn, en, notes: c.sections.map((s) => [s.h, must(s.en, s.h)]), levels: c.mcqs.map((q) => q.lvl).join(''), past: c.mcqs.flatMap((q, i) => (q.pyq ? [i] : [])),
      articles: c.articles.length, cases: c.cases.length, facts: c.facts.length + c.traps.length, cards: c.flash.length,
    };
  }),
}));
write('polity/index.json', polity, `Polity: ${size(polity)} chapters, ${polity.flatMap((s) => s.chapters).reduce((n, c) => n + c.levels.length, 0)} questions listed.`);
write('polity/search.json', found, `Polity: ${found.length} lines to search.`);

// Static GK: the topics and how many facts each holds
const gk = CATS.map((s, n) => ({
  id: `sec-${n}`, bn: s.t, en: must(CAT_EN[s.id], s.id),
  chapters: s.topics.map((c) => ({ id: c.id, bn: c.t, en: must(TOPIC_EN[c.id]?.[0], c.id), head: [[c.h[0], must(TOPIC_EN[c.id][1], c.id)], [c.h[1], must(TOPIC_EN[c.id][2], c.id)]], n: c.facts.length })),
}));
write('sgk/index.json', gk, `Static GK: ${size(gk)} topics, ${gk.flatMap((s) => s.chapters).reduce((n, c) => n + c.n, 0)} facts listed.`);
