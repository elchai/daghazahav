import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  LayoutDashboard, Users, Building2, CheckSquare, CalendarDays, Bot, Zap, FolderKanban, Search, Clock,
} from 'lucide-react';
import { STROKE, WhatsAppIcon } from './ui.jsx';
import PhoneMock, { PhoneChip } from './PhoneMock.jsx';

// ───────── חלון CRAZY CRM מוקטן: אותו תפריט ואותם מסכים של המערכת האמיתית (נתוני הדגמה) ─────────
const SIDE = [[LayoutDashboard, 'דשבורד'], [Users, 'לידים'], [Building2, 'לקוחות'], [CheckSquare, 'משימות'], [CalendarDays, 'יומן'], [FolderKanban, 'פרויקטים'], [Bot, 'הגדרות בוט'], [Zap, 'אינטגרציות']];
const SIDE_ACTIVE = { leads: 1, bot: 6, tasks: 3 };
const TABS = [
  { key: 'leads', label: 'לידים', icon: Users },
  { key: 'bot', label: 'בוט וואצאפ', icon: WhatsAppIcon },
  { key: 'tasks', label: 'משימות', icon: CheckSquare },
];
const STATUS = {
  new: ['ליד חדש', 'bg-sky-100 text-sky-700'],
  talk: ['בשיחה', 'bg-violet-100 text-violet-700'],
  meet: ['נקבעה פגישה', 'bg-amber-100 text-amber-800'],
  won: ['נסגר', 'bg-emerald-100 text-emerald-700'],
};

function Frame({ tab, data }) {
  if (tab === 'leads') return (
    <div className="grid gap-2">
      {data.leads.map(([name, biz, src, st, ago]) => (
        <div key={name} className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-violet-100 text-sm font-black text-violet-700">{name.slice(0, 1)}</span>
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold text-ink">{name}</p><p className="truncate text-xs text-slate-500">{biz} · {src}</p></div>
          <span className="hidden text-[11px] text-slate-400 sm:inline">{ago}</span>
          <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold ${STATUS[st][1]}`}>{STATUS[st][0]}</span>
        </div>
      ))}
    </div>
  );
  if (tab === 'bot') return (
    <div className="rounded-2xl bg-[#efeae2] p-3 shadow-sm">
      <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-600"><WhatsAppIcon size={14} className="text-[#25d366]" />{data.bot.who}</p>
      <div className="grid gap-1.5 text-[12.5px] leading-snug text-[#111b21]">
        {data.bot.msgs.map(([me, t]) => <p key={t} className={`max-w-[85%] whitespace-pre-line rounded-xl px-3 py-2 shadow-sm ${me ? 'me-auto bg-white' : 'ms-auto bg-[#d9fdd3]'}`}>{t}</p>)}
      </div>
      <p className="mt-2 rounded-xl bg-white/80 px-3 py-1.5 text-center text-[11px] font-bold text-violet-700">{data.bot.note}</p>
    </div>
  );
  return (
    <div className="grid gap-2">
      {data.tasks.map(([t, who, when, done]) => (
        <div key={t} className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm">
          <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border-2 ${done ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-300'}`}>{done && <CheckSquare size={12} strokeWidth={3} />}</span>
          <div className="min-w-0 flex-1"><p className={`truncate text-sm font-bold ${done ? 'text-slate-400 line-through' : 'text-ink'}`}>{t}</p><p className="truncate text-xs text-slate-500">{who}</p></div>
          <span className="flex items-center gap-1 whitespace-nowrap text-[11px] font-bold text-slate-500"><Clock size={12} strokeWidth={STROKE} />{when}</span>
        </div>
      ))}
    </div>
  );
}

export function CrmWindow({ data }) {
  const [tab, setTab] = useState('leads');
  const reduce = useReducedMotion();
  return (
    <div className="relative mx-auto w-full max-w-[560px]" dir="rtl">
      <div className="absolute -inset-6 -z-10 rounded-[3rem] bg-gradient-to-br from-brand-500/30 via-transparent to-aqua/20 blur-2xl" />
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 40, rotateX: 10 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="overflow-hidden rounded-[1.75rem] border border-white/20 bg-white shadow-lift"
      >
        <div className="flex items-center gap-1.5 border-b border-slate-100 bg-slate-50 px-4 py-2.5" dir="ltr">
          <i className="h-2.5 w-2.5 rounded-full bg-red-300" /><i className="h-2.5 w-2.5 rounded-full bg-amber-300" /><i className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
          <span className="ms-3 rounded-lg bg-white px-3 py-0.5 text-[11px] text-slate-400">crazycrm.app</span>
        </div>
        <div className="flex">
          <div className="hidden w-14 shrink-0 flex-col items-center gap-3 bg-[#1e1b4b] py-4 sm:flex" aria-hidden="true">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-violet-500 text-[11px] font-black text-white">CC</span>
            {SIDE.map(([I, l], i) => <span key={l} title={l} className={`grid h-8 w-8 place-items-center rounded-lg ${i === SIDE_ACTIVE[tab] ? 'bg-violet-600 text-white' : 'text-violet-200/60'}`}><I size={16} strokeWidth={STROKE} /></span>)}
          </div>
          <div className="min-h-[392px] min-w-0 flex-1 bg-gradient-to-b from-violet-50/80 to-white p-4">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <p className="text-[15px] font-black text-ink">{data.title}</p>
              <span className="flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] text-slate-400 shadow-sm"><Search size={12} strokeWidth={STROKE} />חיפוש</span>
            </div>
            <div className="mb-3 flex flex-wrap gap-1.5" role="tablist" aria-label="מסכי המערכת">
              {TABS.map(({ key, label, icon: I }) => (
                <button key={key} role="tab" aria-selected={tab === key} type="button" onClick={() => setTab(key)}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-bold transition ${tab === key ? 'bg-violet-600 text-white shadow-md' : 'bg-white text-slate-600 hover:bg-violet-50'}`}>
                  <I size={14} strokeWidth={STROKE} />{label}
                </button>
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={tab} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -8 }} transition={{ duration: 0.22 }}><Frame tab={tab} data={data} /></motion.div>
            </AnimatePresence>
            <p className="mt-3 text-center text-[11px] text-slate-400">נתוני הדגמה</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// חלון המערכת מאחור, הנייד עם שרגא מלפנים ושני כרטיסים צפים, כמו בפתיחה של נהגון
export function HeroVisual({ crm, chat, chips }) {
  const reduce = useReducedMotion();
  return (
    <motion.div initial={reduce ? false : { opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.2, ease: [0.22, 1, 0.36, 1] }} className="relative mx-auto w-full max-w-[620px] lg:h-[640px]">
      <div className="hidden lg:absolute lg:start-0 lg:top-4 lg:block lg:w-[90%]"><CrmWindow data={crm} /></div>
      <div className="relative z-10 flex justify-center lg:absolute lg:-bottom-2 lg:end-[-3%] lg:block">
        <PhoneMock chat={chat.head} scenarios={chat.scenarios} history={chat.history} label={chat.label} className="w-[236px] sm:w-[250px] lg:w-[215px]" />
      </div>
      <PhoneChip {...chips[0]} className="start-[-2%] bottom-[12%] animate-floaty" />
      <PhoneChip {...chips[1]} className="end-[30%] top-[-3%] animate-floaty [animation-delay:1.2s]" delay={0.3} />
    </motion.div>
  );
}

