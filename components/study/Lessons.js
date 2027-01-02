import { useEffect, useRef, useState } from 'react';
import { BookOpenCheck, Calculator, ChevronDown, FileText, Search, Sigma } from 'lucide-react';
import { Only } from './Chapter';
import { Learnt } from './Shell';
import { Solved, Steps } from './Quiz';
import { Fig, Fold, Icon, Progress, useUi } from './ui';

const LEVEL = { 1: ['Easy', 'সহজ'], 2: ['Medium', 'মাঝারি'], 3: ['Hard', 'কঠিন'] };

// Studying a chapter of Math or Reasoning: 'lesson/2', 'type/sum', 'notes', 'formulas' and 'calc'.
export function useLessons({ ch, view, arg, save, mut, file, go, practise }) {
  const { t } = useUi(), lessons = ch.lessons || [];
  const read = save.read[ch.id] || [], next = Math.max(0, lessons.findIndex((_, i) => !read.includes(i)));
  const first = useRef(next);   // the open lesson stays while it is being marked as read
  const at = view === 'lesson' ? Math.min(lessons.length - 1, Math.max(0, (Number(arg) || 1) - 1)) : view ? -1 : first.current;
  const type = view === 'type' && ch.items.find((x) => x.id === arg);
  if (ch.whole) return {};
  const hasFormulas = file?.lessons.some((l) => l.formula || l.table);
  return {
    tools: [['notes', FileText, t('Summary', 'সারাংশ')], hasFormulas && ['formulas', Sigma, t('Formulas', 'সূত্র')], file?.calcs?.length > 0 && ['calc', Calculator, t('Calculators', 'ক্যালকুলেটর')]].filter(Boolean),
    panel: <Study ch={ch} save={save} at={at} type={type} read={read} next={next} go={go} />,
    page: file && (type ? <TypePage type={type} file={file} practise={() => practise([type])} />
      : view === 'notes' ? <Summary file={file} ch={ch} />
        : view === 'formulas' && hasFormulas ? <Formulas file={file} ch={ch} />
          : view === 'calc' && file.calcs?.length ? <Calculators file={file} />
            : <Lesson key={at} ch={ch} file={file} i={Math.max(0, at)} go={go} practise={practise} onRead={() => { if (!read.includes(at)) mut((d) => { (d.read[ch.id] ??= []).push(at); d.xp += 20; }); }} />),
  };
}

function Study({ ch, save, at, type, read, next, go }) {
  const { S, t, name } = useUi();
  const [q, setQ] = useState(''), [lvl, setLvl] = useState(0), p = S.progress(save, ch.items);
  const types = ch.items.filter((x) => (!lvl || x.lvl === lvl) && `${x.en} ${x.bn}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <>
      <div className="start">
        <button type="button" className="btn" onClick={() => go(`lesson/${next + 1}`)}>{read.length ? t('Continue', 'চালিয়ে যাও') : t('Start', 'শুরু করো')}</button>
        <Progress p={p} />
      </div>
      <Fold title={t('Lessons', 'পাঠ')} count={ch.lessons.length}>
        {ch.lessons.map((l, i) => <button key={i} type="button" className={`row${!type && at === i ? ' on' : ''}`} aria-current={!type && at === i ? 'page' : undefined} onClick={() => go(`lesson/${i + 1}`)}><span>{name(l)}</span>{read.includes(i) && <span className="ck"><Icon as={BookOpenCheck} size={16} /><span className="vh">{t('Read', 'পড়া হয়েছে')}</span></span>}</button>)}
      </Fold>
      <Fold title={t('Question Types', 'প্রশ্নের ধরন')} count={ch.items.length}>
        <div className="findbar">
          <label className="find"><Icon as={Search} /><input type="search" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Find', 'খোঁজো')} aria-label={t('Find a question type', 'প্রশ্নের ধরন খোঁজো')} /></label>
          <label className="scope"><select value={lvl} aria-label={t('Level', 'স্তর')} onChange={(e) => setLvl(Number(e.target.value))}><option value={0}>{t('All Levels', 'সব স্তর')}</option>{[1, 2, 3].map((l) => <option key={l} value={l}>{t(...LEVEL[l])}</option>)}</select><Icon as={ChevronDown} size={16} /></label>
        </div>
        {types.map((x) => <button key={x.id} type="button" className={`row${type === x ? ' on' : ''}`} aria-current={type === x ? 'page' : undefined} onClick={() => go(`type/${x.id}`)}><span>{name(x)}</span>{S.learnt(save, x) && <Learnt />}</button>)}
        {!types.length && <p className="empty">{t('Nothing found.', 'কিছু পাওয়া গেল না।')}</p>}
      </Fold>
    </>
  );
}

const Table = ({ rows }) => <table className="ftable"><tbody>{rows.map(([a, b]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td></tr>)}</tbody></table>;
const Rules = ({ list }) => <div className="rules">{list.map((x, i) => <p key={i}>{x}</p>)}</div>;

function Lesson({ ch, file, i, go, practise, onRead }) {
  const { t, name } = useUi(), L = file.lessons[i], exs = L.exs || (L.ex ? [L.ex] : []), done = useRef(new Set());
  const drill = ch.items.filter((x) => L.drill?.includes(x.id)), types = drill.length ? drill : ch.items.filter((x) => x.lvl === (L.lvl || 1));
  return (
    <>
      <h2>{name(ch.lessons[i])}</h2>
      <Only />
      <ul className="points">{L.points.map((p, k) => <li key={k}>{p}</li>)}</ul>
      <Fig svg={L.fig} />
      {L.formula && <><h3>{t('Formulas', 'সূত্র')}</h3><Rules list={L.formula} /></>}
      {L.table && <Table rows={L.table} />}
      {L.explain && <><h3>{t('Explanation', 'ব্যাখ্যা')}</h3><div className="text">{L.explain.map((p, k) => <p key={k}>{p}</p>)}</div></>}
      {exs.length > 0 && <h3>{t('Examples', 'উদাহরণ')}</h3>}
      {exs.map((ex, k) => <Example key={k} ex={ex} onDone={() => { done.current.add(k); if (done.current.size === exs.length) onRead(); }} />)}
      <div className="pager">
        <button type="button" className="btn" onClick={() => practise(types)}>{t('Practise This Lesson', 'এই পাঠ অনুশীলন করো')}</button>
        {i > 0 && <button type="button" className="btn ghost" onClick={() => go(`lesson/${i}`)}>{t('Previous Lesson', 'আগের পাঠ')}</button>}
        {i < ch.lessons.length - 1 && <button type="button" className="btn ghost" onClick={() => go(`lesson/${i + 2}`)}>{t('Next Lesson', 'পরের পাঠ')}</button>}
      </div>
    </>
  );
}

// A worked example: try it first, then open the steps one at a time or all together.
function Example({ ex, onDone }) {
  const { S, t } = useUi(), [n, set] = useState(0), all = ex.steps.length;
  const show = (k) => { set(k); if (k >= all && n < all) onDone?.(); };
  return (
    <div className="example">
      <p className="exq">{ex.fig && S.bare ? S.bare(ex.q) : ex.q}</p>
      <Fig svg={ex.fig} />
      {n > 0 && <Steps list={ex.steps.slice(0, n)} />}
      {n < all && <div className="paper"><Steps list={ex.steps} /></div>}
      {n < all && <p className="exb"><button type="button" className="link" onClick={() => show(n + 1)}>{n ? t('Next Step', 'পরের ধাপ') : t('First Step', 'প্রথম ধাপ')}</button>{n < all - 1 && <button type="button" className="link" onClick={() => show(all)}>{t('Full Solution', 'পুরো সমাধান')}</button>}</p>}
    </div>
  );
}

function TypePage({ type, file, practise }) {
  const { S, t, name } = useUi(), pats = file.notes.patterns.filter((p) => p.types?.includes(type.id));
  const [q, setQ] = useState(null), again = () => setQ({ ...S.question({ [type.cid]: file }, type), at: Date.now() });
  useEffect(again, []);
  return (
    <>
      <h2>{name(type)}</h2>
      <p className="meta">{t(...LEVEL[type.lvl])}</p>
      <Only />
      {pats.map((p) => <Pattern key={p.name} p={p} plain={pats.length === 1} />)}
      {q && <><h3>{t('A Question of This Type', 'এই ধরনের একটা প্রশ্ন')}</h3><Solved key={q.at} q={q} closed /></>}
      <div className="pager"><button type="button" className="btn" onClick={practise}>{t('Practise This Type', 'এই ধরন অনুশীলন করো')}</button><button type="button" className="btn ghost" onClick={again}>{t('Another Question', 'আরেকটা প্রশ্ন')}</button></div>
    </>
  );
}

function Pattern({ p, plain }) {
  const { t } = useUi();
  return (
    <section className="pattern">
      {!plain && <h3>{p.name}</h3>}
      <p>{p.identify}</p>
      <h3>{t('Method', 'পদ্ধতি')}</h3>
      <Steps list={p.method} />
      {p.shortcut && <><h3>{t('Shortcut', 'শর্টকাট')}</h3><Rules list={[p.shortcut]} /></>}
      {p.trap && <><h3>{t('Common Mistake', 'সাধারণ ভুল')}</h3><p>{p.trap}</p></>}
      <h3>{t('Example', 'উদাহরণ')}</h3>
      <Example ex={p.ex} />
    </section>
  );
}

function Summary({ file, ch }) {
  const { t, name } = useUi(), N = file.notes, rest = N.patterns.filter((p) => !p.types?.length);
  const list = (title, rows) => <><h3>{title}</h3><ul className="points">{rows.map((x, i) => <li key={i}>{x}</li>)}</ul></>;
  return (
    <>
      <h2>{t(`Summary: ${name(ch)}`, `সারাংশ: ${name(ch)}`)}</h2>
      <Only />
      {list(t('Main Ideas', 'মূল ধারণা'), N.concept)}
      {list(t('Common Mistakes', 'সাধারণ ভুল'), N.mistakes)}
      {list(t('Quick Revision', 'দ্রুত ঝালিয়ে নাও'), N.revise)}
      {rest.map((p) => <Pattern key={p.name} p={p} />)}
    </>
  );
}

function Formulas({ file, ch }) {
  const { t, name } = useUi();
  return (
    <>
      <h2>{t(`Formulas: ${name(ch)}`, `সূত্র: ${name(ch)}`)}</h2>
      {file.lessons.map((L, i) => (L.formula || L.table) && <section key={i}><h3>{name(ch.lessons[i])}</h3>{L.formula && <Rules list={L.formula} />}{L.table && <Table rows={L.table} />}</section>)}
    </>
  );
}

function Calculators({ file }) {
  const { t } = useUi(), [i, set] = useState(0);
  return (
    <>
      <h2>{t('Calculators', 'ক্যালকুলেটর')}</h2>
      <Only />
      {file.calcs.length > 1 && <div className="calcs" role="group" aria-label={t('Calculators', 'ক্যালকুলেটর')}>{file.calcs.map((c, k) => <button key={c.id} type="button" aria-pressed={k === i} onClick={() => set(k)}>{c.name}</button>)}</div>}
      <Calc key={file.calcs[i].id} c={file.calcs[i]} />
    </>
  );
}
function Calc({ c }) {
  const { t } = useUi(), [v, set] = useState(() => Object.fromEntries(c.fields.map((f) => [f.k, String(f.d)])));
  const given = Object.fromEntries(c.fields.map((f) => [f.k, f.text ? v[f.k] : parseFloat(v[f.k])]));
  const r = c.fields.every((f) => f.text || Number.isFinite(given[f.k])) ? c.run(given) : null;
  return (
    <>
      <div className="fields">{c.fields.map((f) => <label key={f.k}>{f.l}<input value={v[f.k]} inputMode={f.text ? 'text' : 'decimal'} onChange={(e) => set({ ...v, [f.k]: e.target.value })} /></label>)}</div>
      <div aria-live="polite">{r ? <><h3>{t('Answer', 'উত্তর')}</h3><p className="ans">{r.ans}</p><Steps list={r.steps} /></> : <p className="empty">{t('Check the numbers you typed.', 'লেখা সংখ্যাগুলো ঠিক আছে কিনা দেখো।')}</p>}</div>
    </>
  );
}
