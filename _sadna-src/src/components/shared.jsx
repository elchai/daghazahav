import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Menu, X, Plus, Minus, Accessibility, ZoomIn, ZoomOut, Contrast, RotateCcw,
} from 'lucide-react';
import { Counter, Heading, Reveal, Section, STROKE, WhatsAppIcon } from './ui.jsx';

export const NAME = 'תותח AI';
export const SLOGAN = 'סדנה של דג הזהב עם אלחי פיין';
export const PHONE = '054-2012000';
export const wa = (text) => `https://wa.me/972542012000?text=${encodeURIComponent(text)}`;
export const WA = wa('היי אלחי, אני רוצה לשמוע על סדנת תותח AI');
export const LOGO = '/favicon-512.png?v=8';

// הלוגו בסרגל: הסמל של דג הזהב ושם הסדנה, כמו נהגון ושרגא
export function Logo({ name = NAME, slogan = SLOGAN }) {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <img src={LOGO} width="42" height="42" alt="" className="h-[42px] w-[42px] shrink-0 rounded-xl" />
      <span className="flex min-w-0 flex-col leading-tight">
        <span className="text-xl font-black text-white sm:text-2xl">{name}</span>
        <span className="truncate text-[10.5px] font-medium text-white/60 sm:text-xs">{slogan}</span>
      </span>
    </span>
  );
}

// סרגל עליון צף בצורת גלולת זכוכית
export function Header({ nav, cta, brand = {}, waText }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const reduce = useReducedMotion();
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const { href, label, icon: CtaIcon, attrs = {} } = cta;
  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3">
      <div className={`mx-auto max-w-6xl overflow-hidden rounded-[1.75rem] border backdrop-blur-xl transition duration-300 ${scrolled || open ? 'border-white/15 bg-night/85 shadow-[0_16px_44px_-18px_rgba(0,0,0,.85)]' : 'border-white/10 bg-night/55'}`}>
        <div className="flex h-16 items-center justify-between gap-3 px-3 sm:ps-4">
          <a href="/" aria-label="דג הזהב, לדף הבית"><Logo {...brand} /></a>
          <nav aria-label="ראשי" className="hidden items-center gap-6 lg:flex">
            {nav.map(([h, l]) => <a key={h} href={h} className="whitespace-nowrap font-medium text-white/70 transition hover:text-aqua">{l}</a>)}
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            <a href={href} {...attrs} className="btn-cta hidden !gap-1.5 !px-4 !py-2 text-sm sm:inline-flex"><CtaIcon size={17} strokeWidth={STROKE} />{label}</a>
            <button type="button" className="grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-white/10 text-white lg:hidden" aria-label={open ? 'סגירת תפריט' : 'פתיחת תפריט'} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
              {open ? <X size={22} strokeWidth={STROKE} /> : <Menu size={22} strokeWidth={STROKE} />}
            </button>
          </div>
        </div>
        <AnimatePresence>
          {open && (
            <motion.nav initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={reduce ? undefined : { height: 0, opacity: 0 }} className="overflow-hidden border-t border-white/10 lg:hidden" aria-label="תפריט נייד">
              <div className="grid gap-1 px-4 py-4">
                {nav.map(([h, l]) => <a key={h} href={h} onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 font-medium text-white/80 hover:bg-white/10">{l}</a>)}
                <a href={href} {...attrs} onClick={() => setOpen(false)} className="btn-cta mt-2 !py-3"><CtaIcon size={18} strokeWidth={STROKE} />{label}</a>
                <a href={waText ? wa(waText) : WA} target="_blank" rel="noopener" onClick={() => setOpen(false)} className="btn mt-1 bg-[#25d366] !py-3 text-white hover:bg-[#1fb957]"><WhatsAppIcon size={19} />שאלה קצרה בוואצאפ</a>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}

// פס רץ אינסופי: שני חצאים זהים, האנימציה זזה בדיוק חצי, כך שהלולאה חלקה
const SPEED = 65;
function MarqueeHalf({ words }) {
  const set = [...words, ...words];
  return (
    <div className="flex shrink-0 items-center whitespace-nowrap text-xl font-black sm:text-2xl" dir="rtl" aria-hidden="true">
      {set.map((w, i) => <span key={i} className="flex items-center">{w}<span className="mx-6 text-night/45 sm:mx-7">✦</span></span>)}
    </div>
  );
}
export function Marquee({ words }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let last = 0;
    const set = () => {
      const half = el.scrollWidth / 2;
      if (!half || Math.abs(half - last) < 2) return;
      last = half;
      el.style.animationDuration = `${(half / SPEED).toFixed(1)}s`;
    };
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div className="relative overflow-hidden border-y border-aqua/30 bg-aqua py-4 text-night" aria-hidden="true" dir="ltr">
      <div ref={ref} className="flex w-max animate-marquee will-change-transform [backface-visibility:hidden]" dir="ltr">
        <MarqueeHalf words={words} /><MarqueeHalf words={words} />
      </div>
    </div>
  );
}

// מספרים גדולים ברצועה אחת
export function BigStats({ label, items }) {
  return (
    <section aria-label={label} className="px-5 py-16">
      <div className="mx-auto grid max-w-6xl gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((it, i) => (
          <Reveal key={it.label} delay={i * 0.08} className="bg-night-2/85 p-7 text-center sm:p-9">
            <p dir="ltr" className="whitespace-nowrap font-sans text-5xl font-black tabular-nums tracking-tight text-aqua sm:text-6xl"><Counter to={it.to} suffix={it.suffix || ''} /></p>
            <p className="mt-3 text-lg font-bold">{it.label}</p>
            <p className="mt-1 text-sm leading-relaxed text-white/55">{it.note}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

// "איך זה עובד": שלבים ממוספרים
export function Steps({ id = 'how', eyebrow, title, lead, steps, cols = 3 }) {
  const grid = { 3: 'md:grid-cols-3', 6: 'sm:grid-cols-2 lg:grid-cols-3' }[cols];
  return (
    <Section id={id}>
      <Heading eyebrow={eyebrow} title={title} lead={lead} />
      <ol className={`grid gap-5 ${grid}`}>
        {steps.map(([t, d], k) => (
          <Reveal key={t} as="li" delay={k * 0.07} className="card-glass relative p-6 sm:p-7">
            <span className="mono-tag grid h-11 w-11 place-items-center rounded-xl bg-aqua/15 text-base tabular-nums" aria-hidden="true">0{k + 1}</span>
            <h3 className="mt-4 text-lg font-black text-white">{t}</h3>
            <p className="mt-2 leading-relaxed text-white/65">{d}</p>
          </Reveal>
        ))}
      </ol>
    </Section>
  );
}

// מי מנחה: אלחי עם הצילום שלו
export function Host({ eyebrow = 'מי מנחה', lines, extra = [], facts }) {
  return (
    <Section id="host">
      <div className="grid items-center gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <Reveal className="relative mx-auto w-full max-w-[380px]">
          <div className="absolute -inset-6 -z-10 rounded-[3rem] bg-gradient-to-br from-brand-500/30 via-transparent to-aqua/20 blur-2xl" />
          <img src="/elchai-fine.png" alt="אלחי פיין, מייסד דג הזהב" loading="lazy" width="520" height="620" className="w-full rounded-[2rem] border border-white/10 bg-night-2 object-cover shadow-lift" />
        </Reveal>
        <Reveal delay={0.1}>
          <span className="eyebrow">{eyebrow}</span>
          <h2 className="mt-4 text-3xl font-black leading-tight text-white sm:text-5xl">אלחי פיין</h2>
          <div className="mt-5 grid gap-1 text-lg leading-relaxed text-white/70">{lines.map((l) => <p key={l}>{l}</p>)}</div>
          {extra.length > 0 && <div className="mt-4 grid gap-1 text-lg leading-relaxed text-white/70">{extra.map((l) => <p key={l}>{l}</p>)}</div>}
          {facts && (
            <div className="mt-8 grid grid-cols-3 gap-3">
              {facts.map(([n, l]) => <div key={l} className="chip-glass p-4 text-center"><p dir="ltr" className="text-3xl font-black text-aqua">{n}</p><p className="mt-1 text-sm text-white/60">{l}</p></div>)}
            </div>
          )}
        </Reveal>
      </div>
    </Section>
  );
}

export function Faq({ title, items }) {
  const [open, setOpen] = useState(0);
  const reduce = useReducedMotion();
  return (
    <Section id="faq">
      <Heading eyebrow="שאלות נפוצות" title={title} />
      <div className="mx-auto grid max-w-3xl gap-3">
        {items.map(([q, a], k) => {
          const on = open === k;
          return (
            <Reveal key={q} delay={k * 0.04}>
              <div className={`card-glass overflow-hidden transition ${on ? 'ring-1 ring-brand-400/60' : ''}`}>
                <h3>
                  <button type="button" aria-expanded={on} aria-controls={`faq-${k}`} onClick={() => setOpen(on ? -1 : k)} className="flex w-full items-center justify-between gap-4 p-5 text-start text-lg font-bold text-white">
                    <span>{q}</span>
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-brand-400/15 text-brand-300">{on ? <Minus size={18} strokeWidth={STROKE} /> : <Plus size={18} strokeWidth={STROKE} />}</span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {on && <motion.div id={`faq-${k}`} initial={reduce ? false : { height: 0 }} animate={{ height: 'auto' }} exit={reduce ? undefined : { height: 0 }} className="overflow-hidden"><p className="px-5 pb-5 leading-relaxed text-white/70">{a}</p></motion.div>}
                </AnimatePresence>
              </div>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}

// בלוק הסגירה הכחול עם תוכן משני הצדדים (טקסט מימין, טופס או כפתורים משמאל)
export function JoinBlock({ id, children, side }) {
  return (
    <section id={id} className="px-5 pb-24 pt-10">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2.5rem] border border-brand-400/25 bg-gradient-to-br from-brand-700 via-brand-800 to-brand-900 p-7 text-white shadow-lift sm:p-14">
        <div className="pointer-events-none absolute -top-24 start-0 h-72 w-72 rounded-full bg-brand-400/30 blur-[90px]" />
        <div className="pointer-events-none absolute -bottom-24 end-0 h-72 w-72 rounded-full bg-aqua/20 blur-[90px]" />
        <div className="relative grid items-center gap-12 lg:grid-cols-2">
          <Reveal>{children}</Reveal>
          <Reveal delay={0.1}>{side}</Reveal>
        </div>
      </div>
    </section>
  );
}

// כיתוב ענק בסוף העמוד, כמו חתימה
export function Wordmark({ name = NAME }) {
  return (
    <div className="overflow-hidden px-5 pb-6 pt-14" aria-hidden="true">
      <p className="select-none whitespace-nowrap text-center text-[17vw] font-black leading-[0.9] text-transparent [-webkit-text-stroke:1.5px_rgba(255,201,51,.38)] sm:text-[13vw]">{name}</p>
    </div>
  );
}

export function Footer({ links, brand = {} }) {
  return (
    <footer className="border-t border-white/10 bg-night/80 px-5 pb-28 pt-10 text-white/70 sm:pb-20">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 text-center sm:flex-row sm:flex-wrap sm:justify-between sm:text-start">
        <div className="flex items-center gap-3">
          <img src={LOGO} alt="" className="h-11 w-11 rounded-xl" width="44" height="44" />
          <div className="text-start"><p className="font-black text-white">{brand.name || NAME}</p><p className="text-sm">{brand.slogan || SLOGAN}</p></div>
        </div>
        <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm">
          {links.map(([h, l]) => <a key={h} className="hover:text-white" href={h}>{l}</a>)}
          <a className="hover:text-white" href="/accessibility.html">הצהרת נגישות</a>
          <a className="hover:text-white" href="/privacy.html">מדיניות פרטיות</a>
          <a className="hover:text-white" href="tel:0542012000" dir="ltr">{PHONE}</a>
        </div>
      </div>
      <div className="mx-auto mt-8 flex max-w-6xl flex-col items-center gap-3 border-t border-white/10 pt-6 text-center text-sm sm:flex-row sm:flex-wrap sm:justify-between">
        <p>© <a href="/" className="font-bold text-white hover:text-aqua">דג הזהב</a> · אלחי פיין · בית תוכנה</p>
        <p className="font-medium text-white/60">ספק משרד הביטחון</p>
      </div>
    </footer>
  );
}

// כפתור וואצאפ צף וכפתור נגישות, כמו בכל אתרי המוצר
export function Floating({ waText }) {
  const [open, setOpen] = useState(false);
  const [size, setSize] = useState(100);
  const [hc, setHc] = useState(false);
  useEffect(() => {
    try { const s = +localStorage.getItem('fs') || 100; setSize(s); setHc(localStorage.getItem('hc') === '1'); } catch { /* ignore */ }
  }, []);
  useEffect(() => {
    document.documentElement.style.fontSize = `${size}%`;
    document.body.classList.toggle('hc', hc);
    try { localStorage.setItem('fs', size); localStorage.setItem('hc', hc ? '1' : '0'); } catch { /* ignore */ }
  }, [size, hc]);
  const btn = 'flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-100';
  return (
    <>
      <a href={waText ? wa(waText) : WA} target="_blank" rel="noopener" aria-label="וואצאפ" className="fixed bottom-3 end-3 z-50 grid h-14 w-14 place-items-center rounded-full bg-[#25d366] text-white shadow-lift transition hover:scale-110 sm:bottom-5 sm:end-5">
        <WhatsAppIcon size={30} />
      </a>
      <div className="fixed bottom-3 start-3 z-50 sm:bottom-5 sm:start-5">
        <button type="button" aria-label="אפשרויות נגישות" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="grid h-14 w-14 place-items-center rounded-full bg-[#1d4fa3] text-white shadow-lift ring-2 ring-white/70 transition hover:scale-110 hover:bg-[#173f84]"><Accessibility size={28} strokeWidth={STROKE} /></button>
        {open && (
          <div role="group" aria-label="נגישות" className="absolute bottom-16 start-0 grid w-52 gap-2 rounded-2xl border border-slate-200 bg-white p-3 text-slate-800 shadow-lift">
            <button type="button" className={btn} onClick={() => setSize((s) => Math.min(150, s + 10))}><ZoomIn size={17} strokeWidth={STROKE} />הגדלת טקסט</button>
            <button type="button" className={btn} onClick={() => setSize((s) => Math.max(80, s - 10))}><ZoomOut size={17} strokeWidth={STROKE} />הקטנת טקסט</button>
            <button type="button" className={btn} aria-pressed={hc} onClick={() => setHc((v) => !v)}><Contrast size={17} strokeWidth={STROKE} />ניגודיות גבוהה</button>
            <button type="button" className={btn} onClick={() => { setSize(100); setHc(false); }}><RotateCcw size={17} strokeWidth={STROKE} />איפוס</button>
          </div>
        )}
      </div>
    </>
  );
}

// כותרת פתיחה: תגית עם נקודה פועמת, כותרת בגרדיאנט, משפט לכל שורה, כפתורים וסימוני וי
export function HeroText({ tag, l1, l2, lines, ctas, ticks, children, compact = false }) {
  const reduce = useReducedMotion();
  const up = (d) => ({ initial: reduce ? false : { opacity: 0, y: 28 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.75, delay: d, ease: [0.22, 1, 0.36, 1] } });
  return (
    <div>
      <motion.p {...up(0)} className="mono-tag inline-flex items-center gap-2 rounded-full border border-aqua/30 bg-aqua/10 px-4 py-1.5"><span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-pulseRing rounded-full bg-aqua" /><span className="relative h-2 w-2 rounded-full bg-aqua" /></span>{tag}</motion.p>
      <motion.h1 {...up(0.08)} className={`mt-6 text-[2.4rem] font-black leading-[1.08] tracking-tight sm:text-6xl ${compact ? "lg:text-[2.7rem] xl:text-[3rem]" : "lg:text-[3.6rem] xl:text-[4rem]"}`}>
        <span className="block bg-gradient-to-l from-aqua-soft to-aqua bg-clip-text pb-1 text-transparent">{l1}</span>
        <span className="block bg-gradient-to-b from-white to-brand-100 bg-clip-text text-transparent">{l2}</span>
      </motion.h1>
      <motion.div {...up(0.16)} className="mt-6 grid max-w-xl gap-1 text-lg leading-relaxed text-white/70 sm:text-xl">{lines.map((l) => <p key={l}>{l}</p>)}</motion.div>
      {children && <motion.div {...up(0.2)}>{children}</motion.div>}
      <motion.div {...up(0.24)} className="mt-9 grid gap-3 sm:flex sm:flex-wrap">{ctas}</motion.div>
      {ticks && <motion.ul {...up(0.32)} className="mt-9 grid gap-2 text-sm font-medium text-white/70 sm:flex sm:flex-wrap sm:gap-x-6">{ticks}</motion.ul>}
    </div>
  );
}
