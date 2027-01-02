import { useEffect, useRef } from 'react';
import { BookOpenCheck } from 'lucide-react';
import Cards from './Cards';
import { Only } from './Chapter';
import { Fold, Icon, Progress, useUi } from './ui';

// Studying a chapter of Polity: 'notes/2', and for revision 'articles', 'cases', 'facts' and 'cards'.
export function useNotes({ ch, view, arg, save, mut, file, go }) {
  const { S, t, name, num } = useUi(), notes = ch.notes || [];
  const read = save.read[ch.id] || [], next = Math.max(0, notes.findIndex((_, i) => !read.includes(i)));
  const first = useRef(next);   // the open part stays while it is being marked as read
  const revise = [
    ['articles', t('Articles', 'ধারা'), ch.articles], ['cases', t('Landmark Cases', 'গুরুত্বপূর্ণ রায়'), ch.cases],
    ['facts', t('Key Facts and Traps', 'মূল তথ্য ও ফাঁদ'), ch.facts], ['cards', t('Flashcards', 'ফ্ল্যাশকার্ড'), ch.cards],
  ].filter(([, , n]) => n > 0);
  const other = revise.find(([id]) => id === view), at = other ? -1 : view === 'notes' ? Math.min(notes.length - 1, Math.max(0, (Number(arg) || 1) - 1)) : first.current;
  if (ch.whole) return {};
  const row = (on, to, text, end) => <button key={to} type="button" className={`row${on ? ' on' : ''}`} aria-current={on ? 'page' : undefined} onClick={() => go(to)}><span>{text}</span>{end}</button>;
  return {
    panel: (
      <>
        <div className="start">
          <button type="button" className="btn" onClick={() => go(`notes/${next + 1}`)}>{read.length ? t('Continue', 'চালিয়ে যাও') : t('Start', 'শুরু করো')}</button>
          <Progress p={S.progress(save, ch.items)} />
        </div>
        <Fold title={t('Notes', 'নোটস')} count={notes.length}>
          {notes.map((n, i) => row(at === i, `notes/${i + 1}`, name(n), read.includes(i) && <span className="ck"><Icon as={BookOpenCheck} size={16} /><span className="vh">{t('Read', 'পড়া হয়েছে')}</span></span>))}
        </Fold>
        <Fold title={t('Revise', 'ঝালিয়ে নাও')} count={revise.length}>{revise.map(([id, text, n]) => row(view === id, id, text, <small>{num(n)}</small>))}</Fold>
      </>
    ),
    page: file && (view === 'cards' ? <Cards title={other[1]} cards={file.flash.map(([front, back], i) => ({ key: `${ch.id}:${i}`, front, back }))} known={(k) => (save.known[k] ? 1 : 0)} mark={(k, ok) => mut((d) => { if (ok) d.known[k] = 1; else delete d.known[k]; })} />
      : other ? <List title={other[1]} view={view} file={file} />
        : <Note key={at} title={name(notes[at])} part={file.sections[at]} intro={at === 0 && file.intro} i={at} last={notes.length - 1} go={go} onRead={() => mut((d) => { const r = (d.read[ch.id] ??= []); if (!r.includes(at)) r.push(at); })} seen={read.includes(at)} />),
  };
}

const Points = ({ list }) => <ul className="points">{list.map((p, i) => <li key={i}>{p}</li>)}</ul>;
const Rows = ({ rows, head }) => (
  <div className="wide"><table className="ftable">{head && <thead><tr>{head.map((x, i) => <th key={i} scope="col">{x}</th>)}</tr></thead>}<tbody>{rows.map((r, i) => <tr key={i}>{r.map((x, k) => (k ? <td key={k}>{x}</td> : <th key={k} scope="row">{x}</th>))}</tr>)}</tbody></table></div>
);

function Note({ title, part, intro, i, last, go, onRead, seen }) {
  const { t } = useUi(), end = useRef(null);
  useEffect(() => {   // read once its end has been on the screen for a moment
    if (seen) return;
    let timer;
    const io = new IntersectionObserver(([e]) => { clearTimeout(timer); if (e.isIntersecting) timer = setTimeout(onRead, 3000); });
    io.observe(end.current);
    return () => { clearTimeout(timer); io.disconnect(); };
  }, [seen]);
  return (
    <>
      <h2>{title}</h2>
      <Only />
      {intro && <p className="intro">{intro}</p>}
      <Points list={part.points} />
      {part.table && <Rows head={part.table.head} rows={part.table.rows} />}
      {part.tip && <><h3>{t('Remember', 'মনে রাখো')}</h3><p>{part.tip}</p></>}
      <div className="pager" ref={end}>
        {i < last && <button type="button" className="btn" onClick={() => go(`notes/${i + 2}`)}>{t('Next Part', 'পরের অংশ')}</button>}
        {i > 0 && <button type="button" className="btn ghost" onClick={() => go(`notes/${i}`)}>{t('Previous Part', 'আগের অংশ')}</button>}
      </div>
    </>
  );
}

function List({ title, view, file }) {
  const { t } = useUi();
  return (
    <>
      <h2>{title}</h2>
      <Only />
      {view === 'articles' ? <Rows rows={file.articles} />
        : view === 'cases' ? <Rows rows={file.cases.map(([n, year, text]) => [`${n} (${year})`, text])} />
          : <><Points list={file.facts} />{file.traps.length > 0 && <><h3>{t('Common Traps', 'সাধারণ ফাঁদ')}</h3><Points list={file.traps} /></>}</>}
    </>
  );
}
