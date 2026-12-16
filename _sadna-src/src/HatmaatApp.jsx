import React, { useCallback, useEffect, useState } from 'react';
import {
  CalendarDays, CheckCircle2, ArrowLeft, PlayCircle, Play, ShieldCheck, Presentation, UserCheck, Bot, Plug, ListChecks,
  FileText, Phone, Send, Loader2, AlertCircle, Building2, Clock,
} from 'lucide-react';
import { HoverCard, IconBox, Heading, Section, Reveal, STROKE, WhatsAppIcon } from './components/ui.jsx';
import { Header, Marquee, BigStats, Steps, Host, Faq, JoinBlock, Wordmark, Footer, Floating, HeroText, wa } from './components/shared.jsx';
import { HeroVisual } from './components/HeroVisual.jsx';
import { bindPrepositions } from './lib/nb.js';
import { postLead, trackLead, validPhone, validEmail, ERR_MSG } from './lib/lead.js';
import FAQ from './hatmaat-faq.json';
import { canCine, CineBackdrop, HeroStill, PauseButton, Story, Tilt } from './cine/Cine.jsx';
import './cine/cine.css';

const BRAND = { name: 'דג הזהב', slogan: 'הטמעת AI בארגונים' };
const WA_TEXT = 'היי אלחי, אשמח לשמוע על הטמעת AI בארגון שלנו';

const NAV = [
  ['#results', 'מה מקבלים'],
  ['#tracks', 'מסלולים'],
  ['#proof', 'מערכות באוויר'],
  ['#how', 'איך זה עובד'],
  ['#faq', 'שאלות נפוצות'],
];

// ───────── הפתיחה: מערכת הפניות וצ'אט עם סוכן הארגון, כל אחד עם נתונים משלו ─────────
const CRM = {
  title: 'פניות · אופק מיזוג',
  leads: [
    ['דנה לביא', 'חוזה שירות שנתי', 'מייל', 'new', 'לפני 3 דק\''],
    ['גיא מזרחי', 'התקנה במשרדים', 'אתר', 'talk', 'לפני 25 דק\''],
    ['ענת פרץ', 'ביקור טכנאי', 'וואצאפ', 'meet', 'היום 08:40'],
    ['תומר אלון', 'מערכת ל-3 קומות', 'המלצה', 'won', 'אתמול'],
    ['ליאור דהן', 'הצעה למחסן', 'גוגל', 'new', 'אתמול'],
  ],
  bot: {
    who: 'סוכן השירות עונה ללקוחה · 21:15',
    msgs: [
      [true, 'שלום, המזגן בחדר הישיבות מטפטף'],
      [false, 'היי ענת, פתחתי קריאה.\nטכנאי פנוי מחר ב-08:40 או ב-11:30. מה נוח?'],
      [true, '08:40 מצוין'],
      [false, 'נקבע. הטכנאי יתקשר אלייך בדרך.'],
    ],
    note: 'הקריאה נפתחה והביקור נכנס ליומן הטכנאים',
  },
  tasks: [
    ['לאשר הצעה לליאור', 'הטיוטה מוכנה', '09:30', false],
    ['סיכום ישיבת תפעול', 'נשלח לצוות', '11:00', true],
    ['דוח קריאות שבועי', 'הוכן אוטומטית', '13:00', true],
    ['לחזור לדנה על החוזה', 'מחלקת שירות', 'מחר', false],
  ],
};

const CHAT = {
  head: { avatar: '/favicon-512.png?v=8', title: 'סוכן הארגון', sub: 'מחובר לנהלים ולמסמכים' },
  label: 'הדמיה של צ\'אט וואצאפ בין מנהלת לסוכן ה-AI של הארגון',
  history: [
    { me: true, text: 'תזכיר לצוות על ההדרכה ביום שני', t: '16:10' },
    { text: 'נשלחה תזכורת ל-14 עובדים. 11 כבר אישרו הגעה.', t: '16:10' },
    { me: true, text: 'תודה', t: '16:12' },
  ],
  scenarios: [
    [
      { me: true, text: 'כמה ימי חופשה אפשר להעביר לשנה הבאה?', t: '09:05' },
      { text: 'עד 10 ימים באישור מנהל.\nמקור: נוהל חופשות.', t: '09:05' },
      { me: true, text: 'תכין לי טופס בקשה', t: '09:06' },
      { text: 'הטופס מוכן לאישור שלך.', t: '09:06' },
    ],
    [
      { me: true, voice: '0:14', t: '12:20' },
      { text: 'סיכמתי את הישיבה עם הספק:\n2 החלטות ו-4 משימות עם תאריכים.', t: '12:21' },
      { me: true, text: 'תחלק את המשימות לצוות', t: '12:22' },
      { text: 'חולקו. תזכורת תצא יום לפני כל מועד.', t: '12:22' },
    ],
  ],
};

const CHIPS = [
  { icon: FileText, text: 'הצעת מחיר מוכנה', sub: 'הטיוטה מחכה לאישור', tone: 'bg-violet-100 text-violet-700' },
  { icon: Clock, text: 'הישיבה סוכמה', sub: '4 משימות חולקו לצוות', tone: 'bg-coral-light text-coral' },
];

const Check = ({ size = 18, className = '' }) => <CheckCircle2 size={size} strokeWidth={STROKE} className={`shrink-0 text-aqua ${className}`} />;

function Hero({ cine, paused, onPause }) {
  return (
    <section id="top" className="relative overflow-hidden px-5 pb-24 pt-28 text-white sm:pt-36">
      {!cine && <HeroStill />}
      <div className="grid-bg pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute -top-40 start-1/4 h-[560px] w-[560px] rounded-full bg-aqua/10 blur-[130px]" />
      <div className="pointer-events-none absolute -bottom-40 end-0 h-[460px] w-[460px] rounded-full bg-brand-500/25 blur-[130px]" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1fr_1.04fr]">
        <div>
        <HeroText
          tag="לחברות ולרשויות מ-5 עובדים"
          l1="הטמעת AI בארגון"
          l2="שעות שחוזרות לצוות כל שבוע"
          lines={['אני מלמד את הצוות לעבוד עם AI על המשימות שלו.', 'אחר כך בונה לכם סוכנים שמחוברים למערכות שלכם.']}
          ctas={<>
            <a href="#contact" className="btn-cta"><CalendarDays size={19} strokeWidth={STROKE} />לתיאום שיחת אבחון</a>
            <a href="#tracks" className="btn-line"><PlayCircle size={19} strokeWidth={STROKE} />לראות את המסלולים</a>
          </>}
          ticks={['ספק משרד הביטחון', 'מעל 400 מערכות ואתרים', 'במשרד שלכם או בזום'].map((t) => <li key={t} className="flex items-center gap-1.5"><Check size={17} />{t}</li>)}
        />
        {cine && <PauseButton paused={paused} onToggle={onPause} />}
        </div>
        <Tilt on={cine && !paused}><HeroVisual crm={CRM} chat={CHAT} chips={CHIPS} /></Tilt>
      </div>
    </section>
  );
}

const WORDS = ['סיכומי ישיבות', 'הצעות מחיר', 'מענה ללקוחות', 'דוחות שבועיים', 'נהלי מידע', 'סוכן בוואצאפ', 'חיבור ל-CRM', 'מיילים', 'ניתוח אקסל', 'מאגר ידע', 'סדנה לצוות', 'ליווי להנהלה'];

const STATS = [
  { to: 25, suffix: '+', label: 'שנים כעצמאי', note: 'אני מכיר ארגונים מהצד של מי שמנהל אותם' },
  { to: 16, label: 'שנות ניהול חברה', note: 'עובדים, משמרות, לקוחות ותקציב' },
  { to: 400, suffix: '+', label: 'מערכות ואתרים', note: 'לחברות, לרשויות ולמערכת הביטחון' },
  { to: 8, label: 'משתתפים בקבוצה', note: 'לכל היותר, כדי שכל אחד יתרגל איתי' },
];

// ───────── מה מקבלים ─────────
const RESULTS = [
  [ListChecks, 'עבודה שוטפת שנגמרת מהר', ['מתרגלים על המשימות האמיתיות של כל מחלקה.', 'כל עובד יוצא עם הנחיות מוכנות שישמשו אותו כבר למחרת.'], ['סיכומי ישיבות', 'הצעות מחיר', 'ניתוח אקסל', 'מענה ללקוחות']],
  [ShieldCheck, 'כללי מידע שכל עובד מכיר', ['קובעים עם ההנהלה איזה מידע נכנס לכלים ומי מאשר.', 'הצוות מקבל דף אחד ברור ועובד לפיו.'], ['חשבונות מאושרים', 'פרטי לקוחות', 'הרשאות']],
  [Plug, 'AI שמחובר למערכות שלכם', ['כשתהליך חוזר על עצמו אני בונה לו סוכן.', 'הוא עובד מתוך הוואצאפ, המייל וה-CRM שכבר יש לכם.'], ['וואצאפ', 'מייל', 'CRM', 'מסמכים']],
];

function Results() {
  return (
    <Section id="results">
      <Heading eyebrow="מה מקבלים" title={<>שלושה דברים <span className="text-aqua">שנשארים אצלכם</span></>} lead="ככה AI הופך לחלק מיום העבודה." />
      <div className="grid gap-5 lg:grid-cols-3">
        {RESULTS.map(([icon, t, lines, tags], k) => (
          <HoverCard key={t} delay={k * 0.07} className="flex flex-col p-6 sm:p-7">
            <IconBox icon={icon} tone={k % 2 ? 'coral' : 'brand'} />
            <h3 className="mt-5 text-xl font-black text-white">{t}</h3>
            <div className="mt-3 grid gap-1 leading-relaxed text-white/65">{lines.map((l) => <p key={l}>{l}</p>)}</div>
            <div className="mt-auto flex flex-wrap gap-2 pt-5">{tags.map((x) => <span key={x} className="rounded-full border border-white/10 bg-white/[0.07] px-3 py-1 text-xs font-bold text-white/85">{x}</span>)}</div>
          </HoverCard>
        ))}
      </div>
    </Section>
  );
}

// ───────── המסלולים. הכפתור בוחר את המסלול גם בטופס ─────────
const TRACKS = [
  { key: 'סדנה מעשית לצוות', icon: Presentation, sub: 'לעובדים ולמחלקות', lines: ['נפתחת בהרצאה קצרה על מה ש-AI עושה היום.', 'משם כל משתתף עובד על המחשב שלו.'], list: ['4 שעות במשרד או 3 מפגשים בזום', 'עד 8 משתתפים בקבוצה', 'תרגול לפי התפקיד של כל אחד', 'הנחיות מוכנות לשימוש'], cta: 'לקבלת הצעה לסדנה' },
  { key: 'הטמעה ופיתוח סוכני AI', icon: Bot, sub: 'לארגון שרוצה תהליך שרץ לבד', lines: ['ממפים תהליך, בונים סוכן ומחברים אותו למערכות שלכם.', 'שרגא, הסוכן שלי, בנוי באותה שיטה.'], list: ['סוכן שירות או מכירות בוואצאפ', 'צ\'אט פנימי על מסמכי הארגון', 'חיבור ל-CRM, למייל וליומן', 'הדרכת הצוות וליווי אחרי העלייה לאוויר'], cta: 'לאפיון סוכן לארגון', main: true },
  { key: 'ליווי אישי להנהלה', icon: UserCheck, sub: 'למנכ"לים ולמנהלי מחלקות', lines: ['יושבים אחד על אחד על השבוע שלכם.', 'מחליטים איפה AI נכנס קודם.'], list: ['2 מפגשים של שעה וחצי', 'עבודה על המשימות שלכם', 'סדר עדיפויות לארגון', 'כללי מידע לצוות'], cta: 'לתיאום ליווי אישי' },
];

function Tracks({ onPick }) {
  return (
    <Section id="tracks">
      <Heading eyebrow="מסלולים" title={<>בוחרים <span className="text-aqua">מאיפה להתחיל</span></>} lead="אפשר להתחיל בסדנה אחת ולהמשיך לפיתוח כשרואים מה עובד." />
      <div className="grid gap-5 lg:grid-cols-3">
        {TRACKS.map((t, k) => (
          <HoverCard key={t.key} dark={t.main} delay={k * 0.07} className={`flex flex-col p-6 sm:p-8 ${t.main ? '!border-aqua/50' : ''}`}>
            <IconBox icon={t.icon} tone={t.main ? 'coral' : 'brand'} />
            <h3 className="mt-5 text-2xl font-black text-white">{t.key}</h3>
            <p className="mt-1 text-sm font-bold text-brand-200">{t.sub}</p>
            <div className="mt-4 grid gap-1 leading-relaxed text-white/70">{t.lines.map((l) => <p key={l}>{l}</p>)}</div>
            <ul className="mb-7 mt-5 grid gap-2.5 border-t border-white/10 pt-5">{t.list.map((l) => <li key={l} className="flex items-start gap-2.5 text-white/85"><Check className="mt-1" />{l}</li>)}</ul>
            <a href="#contact" onClick={() => onPick(t.key)} className={`${t.main ? 'btn-cta' : 'btn-ghost'} mt-auto`}>{t.cta}<ArrowLeft size={18} strokeWidth={STROKE} /></a>
          </HoverCard>
        ))}
      </div>
    </Section>
  );
}

// ───────── מערכות אמיתיות באוויר ─────────
const PROOF = [
  { tab: 'שרגא', icon: Bot, tag: 'סוכן AI אישי', title: 'הסוכן שמנהל איתי את היום', text: ['אני כותב לו או מקליט לו בוואצאפ והוא מבצע.', 'הוא עובד אצלי כל יום.'], list: ['מכין הצעות, סיכומים ועדכונים', 'מזכיר פגישות ומשימות בזמן', 'מדווח לי כשהעבודה הסתיימה'], href: '/shraga/', link: 'להכיר את שרגא' },
  { tab: 'קהילה בבניין', icon: Building2, tag: 'מערכת לרשות', title: 'מערכת לאגף קהילות והורות באשקלון', text: ['נבנתה עבור רשת אשקלון לניהול הקשר עם הבניינים והתושבים.', 'הצוות מנהל בה את כל הפעילות במקום אחד.'], list: ['בניינים ותושבים', 'הצבעות על פעילויות', 'קטלוג, תקציב וחירום'], href: '/kehilot/', link: 'לראות את המערכת' },
  { tab: 'CRAZY CRM', icon: WhatsAppIcon, tag: 'בוט מכירות ושירות', title: 'בוט שעונה ללקוחות בוואצאפ', text: ['כל הפניות נכנסות למערכת אחת והבוט עונה לפי המידע של העסק.', 'שיחה שצריכה אדם עוברת לנציג.'], list: ['לידים מהאתר ומהרשתות', 'קביעת פגישות מתוך השיחה', 'מעקב עד שהעסקה נסגרת'], href: '/crazycrm/', link: 'להכיר את CRAZY CRM' },
];

const CLIPS = [
  ['duoNXAcwdqg', 'liraz-reuven', 'זה שווה כל שקל.', 'לירז ראובן', 'מועדון עצמאיות ביחד'],
  ['-XjWJYhjVts', 'uziel-shalom', 'מאגר הלקוחות שלי צמח משמעותית.', 'עוזיאל שלום', 'מנהל מכללת קורפוס'],
  ['K3YdSRkHjrA', 'amit-garon', 'היומן מלא מראש.', 'עמית גרון', 'מנהל קליניקת מלוגמא'],
];

function Clip({ id, img, quote, name, role, delay }) {
  const [on, setOn] = useState(false);
  return (
    <HoverCard delay={delay} className="flex flex-col">
      <div className="relative aspect-[4/5] bg-black">
        {on
          ? <iframe className="absolute inset-0 h-full w-full" src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`} title={`המלצה של ${name}`} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
          : (
            <button type="button" onClick={() => setOn(true)} aria-label={`לצפייה בהמלצה של ${name}`} className="absolute inset-0 h-full w-full">
              <img src={`/screenshots/stories/${img}.jpg`} alt="" loading="lazy" className="h-full w-full object-cover opacity-80 transition duration-300 group-hover:scale-105 group-hover:opacity-100" />
              <span className="absolute inset-0 m-auto grid h-16 w-16 place-items-center rounded-full bg-aqua text-night shadow-lift transition group-hover:scale-110"><Play size={26} fill="currentColor" strokeWidth={0} /></span>
            </button>
          )}
      </div>
      <div className="p-6">
        <p className="text-lg font-black">"{quote}"</p>
        <p className="mt-2 font-bold text-white/85">{name}</p>
        <p className="text-sm text-white/60">{role}</p>
      </div>
    </HoverCard>
  );
}

function Proof() {
  const [i, setI] = useState(0);
  const p = PROOF[i];
  return (
    <Section id="proof">
      <div className="grid items-center gap-10 lg:grid-cols-[0.85fr_1.15fr]">
        <Reveal>
          <span className="eyebrow">מערכות באוויר</span>
          <h2 className="mt-4 text-3xl font-black leading-tight sm:text-5xl">אני מלמד את מה <span className="text-aqua">שאני בונה</span></h2>
          <div className="mt-4 grid gap-1 text-lg leading-relaxed text-white/65"><p>המערכות האלה עובדות היום.</p><p>בשיחה אראה לכם אותן על המסך.</p></div>
          <div className="mt-7 flex flex-wrap gap-2.5" role="tablist" aria-label="דוגמאות למערכות">
            {PROOF.map((x, k) => <button key={x.tab} id={`proof-tab-${k}`} type="button" role="tab" aria-selected={i === k} aria-controls="proof-panel" onClick={() => setI(k)} className={`rounded-full px-5 py-2.5 font-bold transition ${i === k ? 'bg-aqua text-night' : 'border border-white/20 bg-white/10 text-white hover:bg-white/20'}`}>{x.tab}</button>)}
          </div>
        </Reveal>
        <HoverCard dark className="p-7 sm:p-9">
          <div id="proof-panel" role="tabpanel" aria-labelledby={`proof-tab-${i}`} className="lg:min-h-[330px]">
            <div className="flex items-center gap-3"><IconBox icon={p.icon} tone="coral" /><span className="mono-tag">{p.tag}</span></div>
            <h3 className="mt-5 text-2xl font-black sm:text-3xl">{p.title}</h3>
            <div className="mt-3 grid gap-1 text-lg leading-relaxed text-brand-100/80">{p.text.map((l) => <p key={l}>{l}</p>)}</div>
            <ul className="mt-5 grid gap-2.5">{p.list.map((l) => <li key={l} className="flex items-center gap-2.5 text-white/85"><Check />{l}</li>)}</ul>
            <a href={p.href} className="mt-6 inline-flex items-center gap-2 font-bold text-aqua hover:text-aqua-soft">{p.link}<ArrowLeft size={18} strokeWidth={STROKE} /></a>
          </div>
        </HoverCard>
      </div>
      <h3 className="mb-6 mt-20 text-center text-2xl font-black sm:text-3xl">לקוחות מספרים</h3>
      <div className="grid gap-5 md:grid-cols-3">{CLIPS.map(([id, img, quote, name, role], k) => <Clip key={id} id={id} img={img} quote={quote} name={name} role={role} delay={k * 0.07} />)}</div>
    </Section>
  );
}

// ───────── טופס שיחת האבחון ─────────
const SIZES = ['5 עד 10', '11 עד 30', '31 עד 100', 'מעל 100'];
const UNSURE = 'נבחר יחד בשיחה';

function ContactForm({ track, setTrack }) {
  const [f, setF] = useState({ name: '', phone: '', email: '', org: '', size: '', need: '', _hp: '' });
  const [state, setState] = useState({ busy: false, ok: false, err: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const fail = (err) => setState({ busy: false, ok: false, err });
  const submit = async (e) => {
    e.preventDefault();
    const miss = [!f.name.trim() && 'שם מלא', !f.org.trim() && 'שם הארגון', !f.size && 'גודל הצוות'].filter(Boolean);
    if (miss.length) return fail(`נא למלא: ${miss.join(', ')}`);
    if (!validPhone(f.phone)) return fail('נא להזין מספר נייד ישראלי');
    if (!validEmail(f.email)) return fail('נא להזין כתובת אימייל תקינה');
    setState({ busy: true, ok: false, err: '' });
    const need = f.need.trim();
    try {
      await postLead({
        name: f.name.trim(), phone: f.phone.trim(), email: f.email.trim(), source: 'hatmaat-ai',
        message: `שיחת אבחון: הטמעת AI בארגון\nארגון: ${f.org.trim()}\nגודל הצוות: ${f.size}\nמסלול: ${track}${need ? `\nמה הכי מעסיק: ${need}` : ''}`,
        _hp: f._hp,
      });
      trackLead('hatmaat-ai', [['Lead', { content_name: 'hatmaat-ai' }]]);
      setState({ busy: false, ok: true, err: '' });
    } catch { fail(ERR_MSG); }
    return undefined;
  };

  if (state.ok) return (
    <div role="status" className="grid justify-items-center gap-3 rounded-3xl border border-white/10 bg-night/70 p-8 text-center shadow-lift backdrop-blur-xl sm:p-10">
      <span className="grid h-16 w-16 place-items-center rounded-full bg-aqua text-night"><CheckCircle2 size={34} strokeWidth={2.2} /></span>
      <h3 className="text-2xl font-black">קיבלתי, תודה</h3>
      <p className="text-white/75">אחזור אליכם בוואצאפ ונקבע מועד לשיחה.</p>
    </div>
  );

  const label = 'grid gap-1.5 text-sm font-bold';
  const opt = 'bg-night text-white';
  return (
    <form id="form" onSubmit={submit} noValidate className="grid gap-3.5 rounded-3xl border border-white/10 bg-night/70 p-5 shadow-lift backdrop-blur-xl sm:p-8">
      <div className="grid gap-3.5 sm:grid-cols-2">
        <label className={label}>שם מלא<input className="field" name="name" autoComplete="name" maxLength={80} required value={f.name} onChange={set('name')} /></label>
        <label className={label}>שם הארגון<input className="field" name="org" autoComplete="organization" maxLength={100} required value={f.org} onChange={set('org')} /></label>
        <label className={label}>נייד<input className="field" name="phone" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" style={{ textAlign: 'right' }} maxLength={20} required placeholder="050-0000000" value={f.phone} onChange={set('phone')} /></label>
        <label className={label}>אימייל<input className="field" name="email" type="email" inputMode="email" autoComplete="email" dir="ltr" style={{ textAlign: 'right' }} maxLength={120} required placeholder="name@example.com" value={f.email} onChange={set('email')} /></label>
        <label className={label}>גודל הצוות<select className="field" name="size" required value={f.size} onChange={set('size')}><option value="" className={opt}>בחרו</option>{SIZES.map((x) => <option key={x} className={opt}>{x}</option>)}</select></label>
        <label className={label}>מסלול<select className="field" name="track" value={track} onChange={(e) => setTrack(e.target.value)}>{[UNSURE, ...TRACKS.map((t) => t.key)].map((x) => <option key={x} className={opt}>{x}</option>)}</select></label>
      </div>
      <label className={label}>מה הכי מעסיק אתכם היום?<textarea className="field min-h-[88px]" name="need" maxLength={600} placeholder="למשל: 20 עובדי שירות שעונים על אותן שאלות" value={f.need} onChange={set('need')} /></label>
      <input className="hidden" name="_hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f._hp} onChange={set('_hp')} />
      <button type="submit" disabled={state.busy} className="btn-cta mt-1 disabled:opacity-60">{state.busy ? <Loader2 className="animate-spin" size={19} /> : <Send size={19} strokeWidth={STROKE} />}לתיאום שיחת אבחון</button>
      <div role="status" aria-live="polite">
        {state.err && <p className="flex items-center gap-2 rounded-2xl bg-red-500/20 p-3 font-bold text-red-100"><AlertCircle size={19} strokeWidth={STROKE} className="shrink-0" />{state.err}</p>}
      </div>
      <p className="text-xs text-white/55">אחזור אליכם בוואצאפ ובמייל לגבי הפנייה. <a href="/privacy.html" className="underline hover:text-white">מדיניות פרטיות</a></p>
    </form>
  );
}

export default function HatmaatApp() {
  const [track, setTrack] = useState(UNSURE);
  const [cine, setCine] = useState(canCine);
  const [paused, setPaused] = useState(false);
  const fail = useCallback(() => setCine(false), []);
  useEffect(() => { document.documentElement.classList.toggle('cine-on', cine && !paused); }, [cine, paused]);
  useEffect(() => bindPrepositions(document.getElementById('root')), []);
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[100] focus:rounded-xl focus:bg-aqua focus:px-4 focus:py-2 focus:font-bold focus:text-night">דלגו לתוכן הראשי</a>
      <Header nav={NAV} brand={BRAND} waText={WA_TEXT} cta={{ href: '#contact', label: 'שיחת אבחון', icon: CalendarDays }} />
      <CineBackdrop on={cine} paused={paused} onFail={fail} />
      <div className="cine-page">
      <main id="main">
        <Hero cine={cine} paused={paused} onPause={() => setPaused((v) => !v)} />
        <Marquee words={WORDS} />
        <Story on={cine} />
        <BigStats label="דג הזהב במספרים" items={STATS} />
        <Results />
        <Tracks onPick={setTrack} />
        <Proof />
        <Steps eyebrow="איך זה עובד" title={<>מתחילים <span className="text-aqua">במשימה אחת</span></>} steps={[
          ['שיחת אבחון', 'עוברים על העבודה של הצוות ומוצאים איפה הולך הזמן.'],
          ['הצעה מסודרת', 'מקבלים מסלול, היקף ומחיר לפי מה שסיכמנו.'],
          ['עבודה עם הצוות', 'מתרגלים על משימות אמיתיות או בונים את הסוכן הראשון.'],
        ]} />
        <Host eyebrow="מי עובד איתכם" lines={['עצמאי יותר מ-25 שנה ומייסד בית התוכנה דג הזהב.', 'ניהלתי חברה 16 שנה ואני ספק משרד הביטחון.']} extra={['אני בונה מערכות וסוכני AI ועובד איתם בעצמי כל יום.', 'את מה שעובד אצלי אני מביא אליכם לארגון.']} />
        <Faq title="מה מנהלים שואלים אותי" items={FAQ} />
        <JoinBlock id="contact" side={<ContactForm track={track} setTrack={setTrack} />}>
          <span className="eyebrow">שיחת אבחון ללא עלות</span>
          <h2 className="mt-4 text-4xl font-black leading-tight sm:text-5xl">ספרו לי מה לוקח לצוות הכי הרבה זמן</h2>
          <div className="mt-4 grid max-w-md gap-0.5 text-lg leading-relaxed text-brand-100/85"><p>נדבר בזום או בטלפון.</p><p>תצאו עם משימה ראשונה להעביר ל-AI.</p></div>
          <div className="mt-8 grid gap-3 sm:flex sm:flex-wrap">
            <a href={wa(WA_TEXT)} target="_blank" rel="noopener" className="btn bg-[#25d366] text-white shadow-lg shadow-black/20 hover:bg-[#1fb957]"><WhatsAppIcon size={20} />דברו איתי בוואצאפ</a>
            <a href="tel:0542012000" className="btn-ghost"><Phone size={19} strokeWidth={STROKE} /><span dir="ltr">054-2012000</span></a>
          </div>
        </JoinBlock>
      </main>
      <Wordmark name={BRAND.name} />
      <Footer brand={BRAND} links={[['/', 'לאתר דג הזהב'], ['/shraga/', 'שרגא'], ['/ai/', 'סדנאות AI']]} />
      </div>
      <Floating waText={WA_TEXT} />
    </>
  );
}
