import { useState } from 'react';
import { shuffle } from '../../lib/util';
import { useUi } from './ui';

// Flashcards on the stage: what is not known yet comes first. cards: [{ key, front, back, note }]
export default function Cards({ title, cards, known, mark }) {
  const { t, num } = useUi();
  const deal = () => shuffle(cards).sort((a, b) => known(a.key) - known(b.key));
  const [deck, setDeck] = useState(deal), [i, setI] = useState(0), [open, setOpen] = useState(false);
  const card = deck[i], sure = cards.filter((c) => known(c.key)).length;
  const say = (ok) => { mark(card.key, ok); setOpen(false); setI(i + 1); };
  return (
    <>
      <h2>{title}</h2>
      <p className="meta">{card ? `${num(i + 1)} / ${num(deck.length)}` : t(`You know ${num(sure)} of ${num(cards.length)}.`, `${num(cards.length)}টির মধ্যে ${num(sure)}টি জানা।`)}</p>
      {card && (
        <div className="card" aria-live="polite">
          <p className="front">{card.front}</p>
          {open && <><p className="ans">{card.back}</p>{card.note && <p>{card.note}</p>}</>}
        </div>
      )}
      <div className="pager">
        {!card ? <button type="button" className="btn" onClick={() => { setDeck(deal()); setI(0); }}>{t('Go Again', 'আবার দেখো')}</button>
          : !open ? <button type="button" className="btn" onClick={() => setOpen(true)}>{t('Show Answer', 'উত্তর দেখাও')}</button>
            : <><button type="button" className="btn" onClick={() => say(true)}>{t('I Know This', 'জানি')}</button><button type="button" className="btn ghost" onClick={() => say(false)}>{t('Not Yet', 'এখনও না')}</button></>}
      </div>
    </>
  );
}
