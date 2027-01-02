import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, Target } from 'lucide-react';
import Chapter from './Chapter';
import Dots from './Dots';
import { Drawer, Find, Hits, Learnt, Me, Side } from './Shell';
import { useLang, useSave, useSound } from './subject';
import { Icon, Ui, makeUi, useUi } from './ui';

// '' home, '/ages' a chapter, '/ages/quiz', '/ages/lesson/2' a page of it (each subject has its own), '/sec-1/quiz' a whole section
const readHash = () => decodeURIComponent(location.hash).replace(/^#\/?/, '').split('/');

export default function StudyApp({ subject: S }) {
  const [lang, setLang] = useLang(), [sound, flipSound] = useSound(), { save, mut, ready, reset } = useSave(S);
  const [path, setPath] = useState(['']), [menu, setMenu] = useState(false), [hot, setHot] = useState(null), [sheet, setSheet] = useState('half');
  const ui = useMemo(() => ({ ...makeUi(lang), S }), [lang, S]);
  useEffect(() => {
    const read = () => { setPath(readHash()); setHot(null); };
    read();
    addEventListener('hashchange', read);
    // A link tapped before the page was ready: the framework puts the first address back, so go there again.
    removeEventListener('hashchange', window.onEarlyHash);
    const early = window.earlyHash;
    if (early) { delete window.earlyHash; setTimeout(() => { if (location.hash !== early) location.hash = early; }); }
    return () => removeEventListener('hashchange', read);
  }, []);
  const [id, view = '', arg] = path, sec = S.sections.find((s) => s.id === id);
  const ch = useMemo(() => S.chapter(id) || (sec && { ...sec, whole: true, sec: sec.id, items: sec.chapters.flatMap((c) => c.items) }), [S, id]);
  useEffect(() => { document.body.classList.toggle('home', !ch); }, [!ch]);
  useEffect(() => { document.body.classList.toggle('nav', menu); }, [menu]);
  useEffect(() => { document.body.dataset.sheet = sheet; }, [sheet]);
  useEffect(() => {
    const key = (e) => { if (e.key === 'Escape') setMenu(false); };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, []);
  useEffect(() => { if (ready && ch && !ch.whole && save.last !== ch.id) mut((d) => { d.last = ch.id; }); }, [ready, ch?.id]);

  const go = (to) => { location.hash = to ? `#/${id}/${to}` : `#/${id}`; };
  const side = { onMenu: () => setMenu(true), sheet, setSheet, go };
  return (
    <Ui.Provider value={ui}>
      {ch
        ? <Chapter key={ch.id} ch={ch} view={ch.whole ? 'quiz' : view} arg={arg} save={save} mut={mut} sound={sound} flipSound={flipSound} side={side} />
        : <Home save={save} side={side} hot={hot} setHot={setHot} />}
      <Drawer open={menu} close={() => setMenu(false)} here={ch} save={save} reset={reset} lang={lang} setLang={setLang} sound={sound} flipSound={flipSound} row={(c, s) => <Row key={c.id} c={c} save={s} />} />
    </Ui.Provider>
  );
}

function Row({ c, save, setHot }) {
  const { S, t, num, name } = useUi(), p = S.progress(save, c.items);
  return (
    <li onPointerEnter={setHot && (() => setHot(c.id))} onPointerLeave={setHot && (() => setHot(null))}>
      <a href={`#/${c.id}`}><span>{name(c)}</span>{p.done ? <Learnt /> : <small>{p.n ? `${num(p.n)}/` : ''}{num(p.total)}</small>}</a>
      <a className="icb" href={`#/${c.id}/quiz`} aria-label={`${t('Quiz: ', 'কুইজ: ')}${name(c)}`}><Icon as={Target} /></a>
    </li>
  );
}

function Home({ save, side, hot, setHot }) {
  const { S, t, num, name } = useUi();
  const [q, setQ] = useState(''), [unit, setUnit] = useState(S.units[0].id), [open, setOpen] = useState({});
  const s = S.totals(save), last = S.chapter(save.last), left = (c) => !S.progress(save, c.items).done;
  const next = last && left(last) ? last : S.nextChapter(left);
  const secs = S.units.find((u) => u.id === unit).secs.map((i) => S.sections[i]), up = open[unit] ?? secs[0].id;
  const finding = q.trim().length > 1;
  return (
    <>
      <Side home {...side}>
        <main id="home" className={finding ? 'searching' : undefined}>
          <section className="hello">
            <h1 className="vh">{name(S.h1)}</h1>
            <Find value={q} onChange={setQ} label={t('Find a topic or chapter', 'বিষয় বা অধ্যায় খোঁজো')} />
            <div className="hgo"><a className="btn" href={`#/${next.id}`}><span>{s.n || last ? t('Continue: ', 'চালিয়ে যাও: ') : t('Start: ', 'শুরু: ')}{name(next)}</span></a></div>
            <Me save={save} />
          </section>
          <div className="tabs" role="group" aria-label={t('Parts', 'ভাগ')}>{S.units.map((u) => <button key={u.id} type="button" aria-pressed={unit === u.id} onClick={() => setUnit(u.id)}>{name(u)}</button>)}</div>
          <div id="hlist">
            {finding ? <Hits q={q} save={save} row={(c, v) => <Row key={c.id} c={c} save={v} />} /> : secs.map((x) => (
              <section key={x.id} className={`hsec${x.id === up ? '' : ' shut'}`}>
                <h2><button type="button" aria-expanded={x.id === up} onClick={() => setOpen({ ...open, [unit]: x.id === up ? '' : x.id })}><span>{name(x)}</span><small>{num(x.chapters.length)}</small><Icon as={ChevronDown} size={16} /></button></h2>
                <div className="hbody">
                  <ul className="idx">{x.chapters.map((c) => <Row key={c.id} c={c} save={save} setHot={setHot} />)}</ul>
                  {x.chapters.length > 1 && <a className="link" href={`#/${x.id}/quiz`}>{t('Quiz on This Section', 'এই বিভাগের কুইজ')}</a>}
                </div>
              </section>
            ))}
          </div>
        </main>
      </Side>
      <div id="stage">
        <div id="dotmap"><Dots save={save} hot={hot} /><div id="dotcap"><p className="dc-n">{num(s.n)}</p><p>{t(`of ${num(s.total)} ${S.noun.en} learned`, `${num(s.total)}টি ${S.noun.of} মধ্যে শেখা`)}</p></div></div>
      </div>
    </>
  );
}
