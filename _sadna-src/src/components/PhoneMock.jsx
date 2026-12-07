import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform, useReducedMotion } from 'framer-motion';
import { Wifi, BatteryFull, SignalHigh, Mic, Play, CheckCheck, ChevronRight, Users } from 'lucide-react';
import { STROKE } from './ui.jsx';
// תמונת הצ'אט: הלוגו של שרגא שכבר נמצא באתר
const AVATAR = '/shraga/img/logo.png';

// הדמיית נייד עם צ'אט וואצאפ. כל תרחיש מוצג הודעה אחר הודעה, ואז מתחלף לתרחיש הבא.
// הנתונים הם הדגמה בלבד, ולכל הדמיה בעמוד יש תרחישים משלה.

// הודעה: { me: true } = נשלחה מהטלפון של הבעלים; voice = הודעה קולית; who = שם השולח בקבוצה
function Bubble({ m }) {
  const base = 'relative max-w-[86%] rounded-xl px-2.5 py-1.5 text-[11.5px] leading-snug shadow-[0_1px_1px_rgba(0,0,0,.08)]';
  const side = m.me ? 'ms-auto rounded-se-sm bg-[#d9fdd3] text-[#111b21]' : 'me-auto rounded-ss-sm bg-white text-[#111b21]';
  return (
    <div className={`${base} ${side}`}>
      {m.who && <p className={`mb-0.5 text-[10px] font-bold ${m.whoTone || 'text-[#1f5aa8]'}`}>{m.who}</p>}
      {m.voice ? (
        <span className="flex items-center gap-2 py-0.5">
          <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${m.me ? 'bg-[#1f5aa8]' : 'bg-[#ffc933]'} text-white`}><Play size={13} fill="currentColor" strokeWidth={0} /></span>
          <span className="flex h-4 flex-1 items-center gap-[2px]" aria-hidden="true">
            {[5, 9, 13, 7, 11, 15, 8, 12, 6, 10, 14, 7, 9, 5, 11, 8].map((h, k) => <i key={k} className="w-[2px] rounded-full bg-slate-400" style={{ height: h }} />)}
          </span>
          <span className="text-[9.5px] text-slate-500" dir="ltr">{m.voice}</span>
        </span>
      ) : (
        <span className="whitespace-pre-line">{m.text}</span>
      )}
      <span className="mt-0.5 flex items-center justify-end gap-0.5 text-[8.5px] text-slate-500" dir="ltr">{m.t}{m.me && <CheckCheck size={11} className="text-[#53bdeb]" />}</span>
    </div>
  );
}

function Typing() {
  return (
    <div className="me-auto flex w-fit items-center gap-1 rounded-xl rounded-ss-sm bg-white px-3 py-2 shadow-[0_1px_1px_rgba(0,0,0,.08)]" aria-hidden="true">
      {[0, 1, 2].map((k) => <i key={k} className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: `${k * 0.15}s` }} />)}
    </div>
  );
}

export default function PhoneMock({ chat, scenarios, history = [], className = '', label = 'הדמיה של צ\'אט וואצאפ', step = 1500, hold = 3600, tilt = true }) {
  const reduce = useReducedMotion();
  const [s, setS] = useState(0);
  const [n, setN] = useState(reduce ? 99 : 1);
  const [hover, setHover] = useState(false);
  const ref = useRef(null);
  const mx = useMotionValue(0); const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 120, damping: 16 }); const sy = useSpring(my, { stiffness: 120, damping: 16 });
  const rotY = useTransform(sx, [-1, 1], [-8, 8]); const rotX = useTransform(sy, [-1, 1], [6, -6]);
  const msgs = scenarios[s];

  // הודעה אחר הודעה; אחרי האחרונה המתנה ואז התרחיש הבא
  useEffect(() => {
    if (reduce || hover) return undefined;
    const done = n >= msgs.length;
    const t = setTimeout(() => {
      if (done) { setS((x) => (x + 1) % scenarios.length); setN(1); } else setN((x) => x + 1);
    }, done ? hold : step);
    return () => clearTimeout(t);
  }, [n, s, reduce, hover, msgs.length, scenarios.length, step, hold]);

  const onMove = (e) => {
    if (!tilt || reduce || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width) * 2 - 1); my.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };
  const shown = msgs.slice(0, n);
  const typing = !reduce && n < msgs.length && !msgs[n].me;

  return (
    <motion.div
      ref={ref} role="img" aria-label={label}
      onMouseMove={onMove} onMouseEnter={() => setHover(true)} onMouseLeave={() => { setHover(false); mx.set(0); my.set(0); }}
      style={{ rotateY: rotY, rotateX: rotX, transformPerspective: 1100 }}
      className={`relative mx-auto aspect-[9/19] w-[250px] ${className}`}
    >
      <div className="absolute -inset-6 -z-10 rounded-[4rem] bg-aqua/25 blur-3xl" />
      <div className="absolute inset-0 rounded-[2.9rem] bg-gradient-to-br from-[#153c70] via-[#0e274a] to-[#12325e] p-[3px] shadow-[0_40px_80px_-20px_rgba(0,0,0,.7)]">
        <div className="relative h-full w-full overflow-hidden rounded-[2.75rem] bg-black p-[7px]">
          <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[2.25rem] bg-[#efeae2] [isolation:isolate] [transform:translateZ(0)]" aria-hidden="true">
            {/* סרגל סטטוס וחור מצלמה */}
            <div className="relative z-10 flex h-8 shrink-0 items-center justify-between bg-[#0e274a] px-5 pt-1 text-[10px] font-bold text-white">
              <span>9:41</span>
              <span className="absolute left-1/2 top-[7px] grid h-[13px] w-[13px] -translate-x-1/2 place-items-center rounded-full bg-black ring-1 ring-white/10"><span className="h-[5px] w-[5px] rounded-full bg-[#0e274a]" /></span>
              <span className="flex items-center gap-1"><SignalHigh size={11} /><Wifi size={11} /><BatteryFull size={13} /></span>
            </div>
            {/* כותרת הצ'אט */}
            <div className="flex shrink-0 items-center gap-2 bg-[#0e274a] px-2.5 pb-2.5 pt-1 text-white">
              <ChevronRight size={16} strokeWidth={STROKE} className="opacity-80" />
              {chat.group
                ? <span className="grid h-8 w-8 place-items-center rounded-full bg-white/15"><Users size={16} strokeWidth={STROKE} /></span>
                : <img src={chat.avatar || AVATAR} alt="" className="h-8 w-8 rounded-full bg-white/10" />}
              <span className="min-w-0 leading-tight"><b className="block truncate text-[12.5px]">{chat.title}</b><span className="block truncate text-[9.5px] opacity-70">{typing ? 'מקליד...' : chat.sub}</span></span>
            </div>
            {/* ההודעות */}
            <div className="relative flex min-h-0 flex-1 flex-col justify-end gap-1.5 overflow-hidden px-2.5 pb-2 pt-3 [background-image:radial-gradient(rgba(14,39,74,.06)_1px,transparent_1px)] [background-size:14px_14px]">
              {/* היסטוריה קבועה מאתמול כדי שהמסך יתמלא מלמטה עד למעלה */}
              {history.length > 0 && <p className="mx-auto mb-1 shrink-0 rounded-md bg-white/80 px-2 py-0.5 text-[9px] font-bold text-slate-500">אתמול</p>}
              {history.map((m, k) => <div key={`h-${k}`} className="shrink-0"><Bubble m={m} /></div>)}
              <p className="mx-auto mb-1 shrink-0 rounded-md bg-white/80 px-2 py-0.5 text-[9px] font-bold text-slate-500">היום</p>
              <AnimatePresence initial={false}>
                {shown.map((m, k) => (
                  <motion.div key={`${s}-${k}`} layout={!reduce} initial={reduce ? false : { opacity: 0, y: 14, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.28 }}>
                    <Bubble m={m} />
                  </motion.div>
                ))}
                {typing && <motion.div key={`typing-${s}-${n}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><Typing /></motion.div>}
              </AnimatePresence>
            </div>
            {/* שורת הקלדה */}
            <div className="flex shrink-0 items-center gap-1.5 bg-[#f0f2f5] px-2 pb-4 pt-1.5">
              <span className="flex-1 rounded-full bg-white px-3 py-1.5 text-[10px] text-slate-400">{chat.placeholder || 'הודעה'}</span>
              <span className="grid h-7 w-7 place-items-center rounded-full bg-[#1f5aa8] text-white"><Mic size={13} strokeWidth={STROKE} /></span>
            </div>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-transparent opacity-50" />
          </div>
        </div>
      </div>
      <span className="absolute -start-[3px] top-24 h-10 w-[3px] rounded-s bg-[#194a8c]" />
      <span className="absolute -start-[3px] top-40 h-14 w-[3px] rounded-s bg-[#194a8c]" />
      <span className="absolute -end-[3px] top-32 h-16 w-[3px] rounded-e bg-[#194a8c]" />
    </motion.div>
  );
}

export function PhoneChip({ icon: Icon, text, sub, className = '', tone = 'bg-aqua text-night', delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.4 + delay, type: 'spring', stiffness: 160, damping: 14 }}
      className={`absolute z-20 hidden items-center gap-2.5 rounded-2xl border border-white/20 bg-white/90 px-3.5 py-2.5 shadow-[0_18px_40px_-12px_rgba(0,0,0,.45)] backdrop-blur-xl md:flex ${className}`}
    >
      <span className={`grid h-9 w-9 place-items-center rounded-xl ${tone}`}><Icon size={18} strokeWidth={STROKE} /></span>
      <span className="text-start"><b className="block text-[13px] leading-tight text-ink">{text}</b>{sub && <span className="text-[11px] text-slate-500">{sub}</span>}</span>
    </motion.div>
  );
}
