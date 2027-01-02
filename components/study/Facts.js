import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import Cards from './Cards';
import { Only } from './Chapter';
import { Learnt } from './Shell';
import { Fold, Icon, Progress, useUi } from './ui';

// Studying a topic of Static GK: the table of facts, 'fact/12' to land on one of them, and 'cards'.
export function useFacts({ ch, view, arg, save, mut, file, go }) {
  const { S, t, name, num } = useUi(), [q, setQ] = useState('');
  if (ch.whole) return {};
  const cards = view === 'cards', section = S.sections.find((s) => s.id === ch.sec);
  return {
    pageKey: cards ? 'cards' : 'facts',
    panel: (
      <>
        <div className="start">
          <button type="button" className="btn" onClick={() => go(cards ? '' : 'cards')}>{cards ? t('All Facts', 'সব তথ্য') : t('Flashcards', 'ফ্ল্যাশকার্ড')}</button>
          <Progress p={S.progress(save, ch.items)} />
        </div>
        {!cards && <label className="find"><Icon as={Search} /><input type="search" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Find a fact', 'তথ্য খোঁজো')} aria-label={t('Find a fact', 'তথ্য খোঁজো')} /></label>}
        <Fold title={name(section)} count={section.chapters.length}>
          {section.chapters.map((c) => <a key={c.id} className={`row${c.id === ch.id ? ' on' : ''}`} aria-current={c.id === ch.id ? 'page' : undefined} href={`#/${c.id}`}><span>{name(c)}</span>{S.progress(save, c.items).done ? <Learnt /> : <small>{num(c.items.length)}</small>}</a>)}
        </Fold>
      </>
    ),
    page: file && (cards
      ? <Cards title={name(ch)} cards={file.facts.map((f) => ({ key: f.id, front: f.a, back: f.b, note: f.note }))} known={(k) => (save.fc[k] === 1 ? 1 : 0)} mark={(k, ok) => mut((d) => { d.fc[k] = ok ? 1 : 0; })} />
      : <Table ch={ch} file={file} q={q.trim().toLowerCase()} at={view === 'fact' ? Number(arg) - 1 : -1} save={save} />),
  };
}

function Table({ ch, file, q, at, save }) {
  const { S, t, name } = useUi();
  const rows = file.facts.map((f, i) => [f, i]).filter(([f]) => !q || `${f.a} ${f.b} ${f.note}`.toLowerCase().includes(q));
  useEffect(() => { document.querySelector('.ftable .at')?.scrollIntoView({ block: 'center' }); }, [at]);
  return (
    <>
      <h2>{name(ch)}</h2>
      <Only />
      {rows.length > 0 ? (
        <table className="ftable facts">
          <thead><tr>{ch.head.map((h, i) => <th key={i} scope="col">{name(h)}</th>)}</tr></thead>
          <tbody>{rows.map(([f, i]) => <tr key={f.id} className={i === at ? 'at' : undefined}><th scope="row">{f.a}</th><td><span>{f.b}{f.note && <small>{f.note}</small>}</span>{S.learnt(save, ch.items[i]) && <Learnt />}</td></tr>)}</tbody>
        </table>
      ) : <p className="empty">{t('Nothing found.', 'কিছু পাওয়া গেল না।')}</p>}
    </>
  );
}
