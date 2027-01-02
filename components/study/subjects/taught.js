import { useLessons } from '../Lessons';

// Math and Reasoning are built alike: lessons, question types, and questions made fresh every time.
export const taught = (list) => ({
  sections: list.map((s) => ({
    ...s,
    chapters: s.chapters.map((c) => ({
      ...c, sec: s.id,
      lessons: c.lessons.map(([lvl, bn, en]) => ({ lvl, bn, en })),
      items: c.items.map(([id, lvl, bn, en]) => ({ id, lvl, bn, en, cid: c.id })),
    })),
  })),
  noun: { en: 'question types', one: 'question type', bn: 'প্রশ্নের ধরন', of: 'প্রশ্নের ধরনের' },
  kinds: ['rem', 'weak', 'all', 'easy', 'medium', 'hard', 'order', 'truth', 'attack', 'boss'],
  all: ['All Types', 'সব ধরন', 'Solve it, then pick one of four answers', 'অঙ্ক করে চারটে উত্তর থেকে বাছো'],
  inBengali: ['The explanations are in Bengali for now.'],
  question: (data, x) => data[x.cid].types.find((t) => t.id === x.id).gen(),
  itemTo: (x) => `type/${x.id}`,
  finds: [
    { en: 'Lessons', bn: 'পাঠ', max: 15, of: (c) => c.lessons.map((l, i) => [`lesson/${i + 1}`, l]) },
    { en: 'Question Types', bn: 'প্রশ্নের ধরন', max: 30, of: (c) => c.items.map((x) => [`type/${x.id}`, x]) },
  ],
  useStudy: useLessons,
});
