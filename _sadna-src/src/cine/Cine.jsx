import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { Reveal, STROKE } from '../components/ui.jsx';
import heroStill from './hero-still.webp';
import storyStill from './story-still.webp';

// תלת ממד רק כשיש WebGL והגולש לא ביקש הפחתת תנועה. אחרת: תמונה סטטית של אותה סצנה
export const canCine = () => {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) return false;
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch { return false; }
};

export function CineBackdrop({ on, paused, onFail }) {
  const canvas = useRef(null);
  const side = useRef(null);
  const flat = useRef(null);
  const api = useRef(null);
  const pausedRef = useRef(paused);
  useEffect(() => { pausedRef.current = paused; api.current?.setPaused(paused); }, [paused]);
  useEffect(() => {
    if (!on) return undefined;
    let off = false;
    const go = async () => {
      try {
        const { start } = await import('./world.js'); // three.js נטען רק אחרי שהדף עצמו מוצג
        if (off) return;
        const $ = (id) => document.getElementById(id);
        const a = await start({ canvas: canvas.current, side: side.current, flat: flat.current, top: $('top'), story: $('story'), contact: $('contact') }, { onFail });
        if (off) { a.stop(); return; }
        api.current = a;
        window.__cine = a;
        a.setPaused(pausedRef.current);
      } catch { if (!off) onFail(); }
    };
    const idle = () => (window.requestIdleCallback ? requestIdleCallback(go, { timeout: 1500 }) : setTimeout(go, 300));
    if (document.readyState === 'complete') idle(); else window.addEventListener('load', idle, { once: true });
    return () => { off = true; window.removeEventListener('load', idle); api.current?.stop(); api.current = null; };
  }, [on, onFail]);
  if (!on) return null;
  return (
    <div className="cine-bg" aria-hidden="true">
      <canvas ref={canvas} />
      <div ref={side} className="cine-side" />
      <div ref={flat} className="cine-flat" style={{ opacity: 0 }} />
    </div>
  );
}

export const HeroStill = () => (
  <div className="cine-still" aria-hidden="true"><img src={heroStill} alt="" /><div className="cine-side" /></div>
);

export function PauseButton({ paused, onToggle }) {
  const I = paused ? Play : Pause;
  return (
    <button type="button" onClick={onToggle} className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-night/50 px-4 py-2 text-sm font-medium text-white/75 transition hover:text-white">
      <I size={15} strokeWidth={STROKE} aria-hidden="true" />{paused ? 'הפעלת התנועה ברקע' : 'עצירת התנועה ברקע'}
    </button>
  );
}

// נטייה עדינה של מסך המערכת לפי העכבר והגלילה. הנייד יושב שכבה קדימה
export function Tilt({ on, children }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!on || !window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches) return undefined;
    const el = ref.current;
    let id = 0; let x = 0; let y = 0;
    const draw = () => {
      id = 0;
      const s = Math.min(1, window.scrollY / 700);
      el.style.transform = `rotateY(${(7 + x * 9).toFixed(2)}deg) rotateX(${(2 - y * 7 + s * 14).toFixed(2)}deg) translateZ(${(-s * 120).toFixed(0)}px)`;
    };
    const ask = () => { if (!id && window.scrollY < 900) id = requestAnimationFrame(draw); };
    const move = (e) => { x = e.clientX / window.innerWidth - 0.5; y = e.clientY / window.innerHeight - 0.5; ask(); };
    draw();
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('scroll', ask, { passive: true });
    return () => { cancelAnimationFrame(id); window.removeEventListener('pointermove', move); window.removeEventListener('scroll', ask); el.style.transform = ''; };
  }, [on]);
  return <div className="cine-stage"><div ref={ref} className="cine-tilt">{children}</div></div>;
}

const CHAPTERS = [
  ['בוקר רגיל בארגון', 'עשרות משימות', 'מחכות לצוות', ['מיילים, הצעות מחיר, סיכומים ופניות.', 'כל אחת לוקחת כמה דקות.']],
  ['מכניסים AI', 'הסוכן אוסף', 'וממיין הכל', ['הוא קורא, מסכם ומכין טיוטה.', 'הצוות בודק ומאשר.']],
  ['הארגון עובד', 'כל מחלקה מקבלת', 'עבודה מוכנה', ['מכירות, שירות, כספים ותפעול.', 'השעות חוזרות לצוות.']],
];

function ChapterText({ c: [eye, a, b, lines], big }) {
  return (
    <>
      <span className="eyebrow">{eye}</span>
      <h2 className={`mt-4 font-black leading-[1.1] ${big ? 'text-[2.1rem] sm:text-5xl xl:text-[3.15rem]' : 'text-2xl xl:text-3xl'}`}>
        <span className="block whitespace-nowrap">{a}</span>
        <span className="block whitespace-nowrap text-aqua">{b}</span>
      </h2>
      <div className="mt-4 grid gap-1 text-lg leading-relaxed text-white/80">{lines.map((l) => <p key={l}>{l}</p>)}</div>
    </>
  );
}

export function Story({ on }) {
  if (!on) return (
    <section id="story" aria-label="איך AI נכנס לארגון" className="relative px-5 py-20">
      <div className="mx-auto max-w-6xl">
        <img src={storyStill} alt="" aria-hidden="true" loading="lazy" width="1366" height="640" className="w-full rounded-3xl border border-white/10" />
        <div className="mt-6 grid gap-5 lg:grid-cols-3">{CHAPTERS.map((c) => <div key={c[0]} className="card-glass p-6"><ChapterText c={c} /></div>)}</div>
      </div>
    </section>
  );
  return (
    <section id="story" aria-label="איך AI נכנס לארגון" className="relative px-5">
      {CHAPTERS.map((c) => (
        <div key={c[0]} className="h-[140vh]">
          <div className="sticky top-0 mx-auto flex h-[100svh] max-w-6xl flex-col justify-end pb-28 lg:justify-center lg:pb-0 lg:pt-16">
            <Reveal className="max-w-md"><ChapterText c={c} big /></Reveal>
          </div>
        </div>
      ))}
    </section>
  );
}
