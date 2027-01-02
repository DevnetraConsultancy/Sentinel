import { useEffect, useRef, useState } from 'react';
import { Printer } from 'lucide-react';
import Dots from './Dots';
import { PanelButton, Side } from './Shell';
import { QuizPanel, QuizStage, useQuiz } from './Quiz';
import { Icon, useUi } from './ui';

// What is inside a chapter, or inside every chapter of a section.
function useData(S, ch) {
  const [data, setData] = useState(null), [failed, setFailed] = useState(false), [go, setGo] = useState(0);
  useEffect(() => {
    let on = true;
    setFailed(false);
    const ids = (ch.whole ? ch.chapters : [ch]).map((c) => c.id);
    Promise.all(ids.map(S.load)).then((all) => { if (on) setData(Object.fromEntries(all.map((c, i) => [ids[i], c]))); }, () => { if (on) setFailed(true); });
    return () => { on = false; };
  }, [ch.id, go]);
  return { data, failed, retry: () => setGo(go + 1) };
}

// One honest line in English mode where the text itself is still Bengali.
export const Only = () => { const { S, lang } = useUi(); return lang === 'en' && <p className="src">{S.inBengali[0]}</p>; };

// The white column and the stage of a chapter. What is studied there comes from the subject (S.useStudy); the quiz is the same for all.
export default function Chapter({ ch, view, arg, save, mut, sound, flipSound, side }) {
  const { S, t, name, num } = useUi();
  const { data, failed, retry } = useData(S, ch);
  const quiz = useQuiz({ ch, data, save, mut, sound }), mode = view === 'quiz' ? 'quiz' : 'study';
  const page = useRef(null), live = mode === 'quiz' && !!quiz.run;
  const go = (to) => side.go(to), practise = (items) => { side.go('quiz'); quiz.start('drill', items); };
  const study = S.useStudy({ ch, view, arg, save, mut, file: data?.[ch.id], go, practise });

  useEffect(() => { page.current?.scrollTo(0, 0); }, [view, arg, quiz.run?.i, quiz.done]);
  useEffect(() => { side.setSheet(view === '' || mode === 'quiz' ? 'half' : 'peek'); }, [view, arg]);
  useEffect(() => { if (mode !== 'quiz') quiz.stop(); }, [mode]);
  useEffect(() => { const c = document.body.classList; c.toggle('quiz-live', live); c.toggle('quiz-idle', mode === 'quiz' && !live && (quiz.done?.shown ?? null) === null); return () => c.remove('quiz-live', 'quiz-idle'); });

  return (
    <>
      <Side {...side} title={name(ch)} mode={ch.whole ? null : mode}>
        <section id="panel">
          {failed ? <div className="empty"><p>{t('This chapter could not be loaded. Check your internet connection.', 'অধ্যায়টা খোলা গেল না। ইন্টারনেট সংযোগ দেখো।')}</p><button type="button" className="btn" onClick={retry}>{t('Try Again', 'আবার চেষ্টা করো')}</button></div>
            : mode === 'quiz' ? <QuizPanel quiz={quiz} ch={ch} save={save} mut={mut} sound={sound} flipSound={flipSound} ready={!!data} /> : study.panel}
        </section>
      </Side>
      <div id="stage">
        <div id="dotmap">{mode === 'quiz' && <><Dots save={save} items={ch.items} /><div id="dotcap"><p className="dc-n">{num(S.progress(save, ch.items).n)}</p><p>{t(`of ${num(ch.items.length)} ${S.noun.en} learned`, `${num(ch.items.length)}টি ${S.noun.of} মধ্যে শেখা`)}</p></div></>}</div>
        <main id="page" ref={page} tabIndex={-1}>
          {data && (mode === 'quiz' ? <QuizStage quiz={quiz} /> : <article className="sheet" key={study.pageKey ?? `${view}/${arg}`}>{study.page}</article>)}
        </main>
        {!live && <PanelButton />}
        {mode === 'study' && (
          <div className="tools fl">
            {(study.tools || []).map(([id, I, label]) => <button key={id} type="button" aria-label={label} aria-expanded={view === id} onClick={() => go(view === id ? '' : id)}><Icon as={I} size={20} /></button>)}
            <button type="button" aria-label={t('Print', 'প্রিন্ট')} onClick={() => window.print()}><Icon as={Printer} size={20} /></button>
          </div>
        )}
      </div>
    </>
  );
}
