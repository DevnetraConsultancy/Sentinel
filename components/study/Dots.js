import { useEffect, useMemo, useRef, useState } from 'react';
import { useUi } from './ui';

// Every item to learn is one dot, laid out like the seeds of a sunflower. A dot lights up once it is learned.
const TURN = Math.PI * (3 - Math.sqrt(5));

export default function Dots({ save, hot, items }) {
  const { S, name } = useUi();
  const list = useMemo(() => (items || S.items).map((t) => ({ t, c: S.chapter(t.cid) })), [S, items]);
  const cv = useRef(null);
  const [pick, setPick] = useState(null);
  const at = (i, W, H) => {
    const phone = W < 720 && H < 460, R = Math.min(W * (phone ? 0.3 : 0.42), H * (phone ? 0.75 : 0.43), Math.sqrt(list.length) * (phone ? 15 : 28)), r = R * Math.sqrt((i + 0.5) / list.length);
    return [W * (phone ? 0.64 : 0.52) + r * Math.cos(i * TURN), H * (phone ? 0.5 : 0.47) + r * Math.sin(i * TURN), R / Math.sqrt(list.length)];
  };
  useEffect(() => {
    const el = cv.current, x = el.getContext('2d');
    const draw = () => {
      const W = el.clientWidth, H = el.clientHeight, d = Math.min(2, devicePixelRatio || 1);
      if (!W) return;
      const css = getComputedStyle(document.documentElement), rest = css.getPropertyValue('--dot') || '168,222,207';
      el.width = W * d; el.height = H * d; x.scale(d, d);
      list.forEach((o, i) => {
        const [X, Y, gap] = at(i, W, H), lit = S.learnt(save, o.t), on = hot === o.c.id, me = pick?.i === i;
        x.beginPath(); x.arc(X, Y, gap * (me ? 0.62 : on ? 0.52 : 0.4), 0, 7);
        x.fillStyle = me || on ? '#fff' : lit ? '#ffda8c' : hot ? `rgba(${rest},.22)` : `rgba(${rest},.5)`;
        x.fill();
      });
    };
    draw();
    const ro = new ResizeObserver(draw); ro.observe(el);
    return () => ro.disconnect();
  });
  const near = (e) => {
    const b = cv.current.getBoundingClientRect(); let best = null, far = 18 ** 2;
    list.forEach((o, i) => { const [X, Y] = at(i, b.width, b.height), q = (X - e.clientX + b.left) ** 2 + (Y - e.clientY + b.top) ** 2; if (q < far) { far = q; best = { ...o, i, X, Y, right: X > b.width / 2 }; } });
    return best;
  };
  return (
    <>
      <canvas ref={cv} className="dots" aria-hidden="true" onPointerMove={(e) => { const n = near(e); if (n?.i !== pick?.i) setPick(n); }} onPointerLeave={() => setPick(null)} onClick={(e) => { const n = near(e); if (n && (!items || S.itemTo)) location.hash = items ? `#/${n.c.id}/${S.itemTo(n.t)}` : `#/${n.c.id}`; }} />
      {pick && (pick.t.bn || !items) && <div className="dottip" style={{ top: pick.Y + 12, ...(pick.right ? { right: `calc(100% - ${pick.X}px + 10px)` } : { left: pick.X + 10 }) }}><b>{name(pick.t.bn ? pick.t : pick.c)}</b>{pick.t.bn && <small>{name(pick.c)}</small>}</div>}
    </>
  );
}
