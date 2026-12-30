import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CalendarDays, CheckCircle2, AlertCircle, Loader2, ArrowLeft, Video, Clock, Bus, Wrench, Receipt, Mic, Rocket,
  Target, Map, MessageSquareText, Timer, UserRoundSearch, UserCheck, UserX, Play, Star, X, BellRing, CalendarCheck,
  Inbox, Sparkles,
} from 'lucide-react';
import { HoverCard, IconBox, Heading, Section, Reveal, STROKE, WhatsAppIcon } from './components/ui.jsx';
import { Header, Marquee, Steps, Host, Faq, JoinBlock, Wordmark, Footer, Floating, HeroText } from './components/shared.jsx';
import { HeroVisual } from './components/HeroVisual.jsx';
import { bindPrepositions } from './lib/nb.js';
import { postLead, trackLead, validPhone, validEmail, ERR_MSG } from './lib/lead.js';

/* ===== מועד הוובינר: המקום היחיד לשינוי ===== */
const WEBINAR = {
  start: '2026-12-15T20:30:00+02:00', // שעון ישראל
  minutes: 60,
  label: 'יום שלישי 15.12 בשעה 20:30', // מופיע בדף ובאישור בוואצאפ
  title: 'וובינר: צוות עובדי AI לעסק שלך בוואצאפ',
};
/* ============================================= */

const START = new Date(WEBINAR.start);
const END = new Date(START.getTime() + WEBINAR.minutes * 60000);
const CLOSED = Date.now() > END.getTime();
const SRC = CLOSED ? 'webinar-waitlist' : `webinar-${WEBINAR.start.slice(0, 10)}`;
// כשהמועד עבר הדף הופך לרשימת המתנה למועד הבא
const T = CLOSED ? {
  badge: 'וובינר חי בזום · ההרשמה למועד הבא', label: 'המועד הבא יפורסם בקרוב', formTitle: 'עדכנו אותי על המועד הבא',
  cta: 'עדכנו אותי על המועד הבא', doneTitle: 'נרשמת לרשימת ההמתנה', doneNote: ['כשיהיה מועד חדש אעדכן אותך בוואצאפ.'],
} : {
  badge: 'וובינר חי בזום · חינם', label: WEBINAR.label, formTitle: 'שמרו לי מקום בוובינר',
  cta: 'שמרו לי מקום', doneTitle: 'נרשמת. נתראה בזום', doneNote: ['שלחתי לך עכשיו אישור בוואצאפ.', 'הקישור לזום יגיע אליך יום לפני ושוב שעה לפני.'],
};

const z = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const DETAILS = 'הקישור לזום יגיע אליך בוואצאפ יום לפני ושוב שעה לפני. דף ההרשמה: https://daghazahav.com/webinar/';
const GCAL = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(WEBINAR.title)}&dates=${z(START)}/${z(END)}&details=${encodeURIComponent(DETAILS)}&location=Zoom`;
const ICS = `data:text/calendar;charset=utf-8,${encodeURIComponent(['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//daghazahav//webinar//HE', 'BEGIN:VEVENT',
  `UID:webinar-${z(START)}@daghazahav.com`, `DTSTAMP:${z(new Date())}`, `DTSTART:${z(START)}`, `DTEND:${z(END)}`,
  `SUMMARY:${WEBINAR.title}`, `DESCRIPTION:${DETAILS}`, 'LOCATION:Zoom',
  'BEGIN:VALARM', 'TRIGGER:-PT60M', 'ACTION:DISPLAY', `DESCRIPTION:${WEBINAR.title}`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n'))}`;

const NAV = [
  ['#team', 'מה תראו'],
  ['#syllabus', 'מה נעבור'],
  ['#audience', 'למי זה מתאים'],
  ['#host', 'מי מנחה'],
  ['#faq', 'שאלות נפוצות'],
];

// ───────── ספירה לאחור ─────────
function Countdown() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  if (CLOSED) return null;
  const s = Math.floor(Math.max(0, START.getTime() - now) / 1000);
  const cells = [[Math.floor(s / 86400), 'ימים'], [Math.floor((s % 86400) / 3600), 'שעות'], [Math.floor((s % 3600) / 60), 'דקות'], [s % 60, 'שניות']];
  return (
    <div className="mt-7 flex gap-2.5" aria-label="הזמן שנשאר עד תחילת הוובינר">
      {cells.map(([v, l]) => <div key={l} className="chip-glass min-w-[68px] px-3 py-2.5 text-center"><b className="block text-3xl font-black tabular-nums text-aqua">{v}</b><span className="text-xs text-white/60">{l}</span></div>)}
    </div>
  );
}

// ───────── טופס ההרשמה: נשלח ל-CRAZY CRM ומשם יוצא אישור בוואצאפ מהשרת ─────────
function RegisterForm({ id, done, onDone }) {
  const [f, setF] = useState({ name: '', phone: '', email: '', business: '', _hp: '' });
  const [state, setState] = useState({ busy: false, err: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    const miss = [!f.name.trim() && 'שם מלא', !f.business.trim() && 'העסק שלך'].filter(Boolean);
    if (miss.length) { setState({ busy: false, err: `נא למלא ${miss.join(' ו')}` }); return; }
    if (!validPhone(f.phone)) { setState({ busy: false, err: 'נא להזין מספר נייד ישראלי' }); return; }
    if (!validEmail(f.email)) { setState({ busy: false, err: 'נא להזין כתובת אימייל תקינה' }); return; }
    setState({ busy: true, err: '' });
    try {
      await postLead({
        name: f.name.trim(), phone: f.phone.trim(), email: f.email.trim(), source: SRC, webinar_when: CLOSED ? '' : WEBINAR.label,
        message: `${CLOSED ? 'רשימת המתנה לוובינר AI' : `נרשם לוובינר AI · ${WEBINAR.label}`}\nעסק: ${f.business.trim()}`,
        _hp: f._hp,
      });
      trackLead(SRC, [['CompleteRegistration'], ['Lead']]);
      setState({ busy: false, err: '' });
      onDone();
    } catch {
      setState({ busy: false, err: ERR_MSG });
    }
  };
  const box = 'grid gap-3.5 rounded-3xl border border-white/10 bg-night/70 p-5 shadow-lift backdrop-blur-xl sm:p-8';

  if (done) return (
    <div role="status" className={`${box} justify-items-center text-center`}>
      <span className="grid h-16 w-16 place-items-center rounded-full bg-aqua text-night"><CheckCircle2 size={34} strokeWidth={2.2} /></span>
      <h3 className="text-2xl font-black">{T.doneTitle}</h3>
      <div className="grid gap-0.5 text-white/75">{T.doneNote.map((l) => <p key={l}>{l}</p>)}</div>
      {!CLOSED && (
        <div className="mt-2 grid w-full gap-2.5">
          <a className="btn-cta" href={GCAL} target="_blank" rel="noopener"><CalendarCheck size={19} strokeWidth={STROKE} />הוספה ליומן גוגל</a>
          <a className="btn-line" href={ICS} download="webinar-daghazahav.ics"><CalendarDays size={19} strokeWidth={STROKE} />הוספה ליומן אחר (אייפון / אאוטלוק)</a>
        </div>
      )}
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className={box}>
      <div><h3 className="text-2xl font-black">{T.formTitle}</h3><p className="mt-1 text-sm text-white/65">את הקישור לזום ותזכורת לפני אשלח לך בוואצאפ.</p></div>
      <label className="grid gap-1.5 text-sm font-bold">שם מלא<input id={`${id}-name`} className="field" name="name" autoComplete="name" maxLength={80} required placeholder="איך קוראים לך?" value={f.name} onChange={set('name')} /></label>
      <label className="grid gap-1.5 text-sm font-bold">נייד<input id={`${id}-phone`} className="field" name="phone" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" style={{ textAlign: 'right' }} maxLength={20} required placeholder="050-0000000" value={f.phone} onChange={set('phone')} /></label>
      <label className="grid gap-1.5 text-sm font-bold">אימייל<input id={`${id}-email`} className="field" name="email" type="email" inputMode="email" autoComplete="email" dir="ltr" style={{ textAlign: 'right' }} maxLength={120} required placeholder="name@example.com" value={f.email} onChange={set('email')} /></label>
      <label className="grid gap-1.5 text-sm font-bold">העסק שלך<input id={`${id}-biz`} className="field" name="business" autoComplete="organization" maxLength={100} required placeholder="שם העסק או התחום" value={f.business} onChange={set('business')} /></label>
      <input className="hidden" name="_hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f._hp} onChange={set('_hp')} />
      <button type="submit" disabled={state.busy} className="btn-cta mt-1 disabled:opacity-60">{state.busy ? <Loader2 className="animate-spin" size={19} /> : <CalendarCheck size={19} strokeWidth={STROKE} />}{T.cta}</button>
      <div role="status" aria-live="polite">
        {state.err && <p className="flex items-center gap-2 rounded-2xl bg-red-500/20 p-3 font-bold text-red-100"><AlertCircle size={19} strokeWidth={STROKE} className="shrink-0" />{state.err}</p>}
      </div>
      <p className="text-xs text-white/55">בהרשמה תקבל ממני עדכונים על הוובינר בוואצאפ ובמייל. אפשר להסיר בכל רגע. <a href="/privacy.html" className="underline hover:text-white">מדיניות פרטיות</a></p>
    </form>
  );
}

// ───────── הפתיחה: חלון CRAZY CRM וצ'אט עם שרגא, נתונים אחרים מדף הסדנה ─────────
const CRM = {
  title: 'לידים · קליניקת מרום',
  leads: [
    ['דנה לוי', 'טיפול פנים', 'גוגל', 'new', 'לפני 5 דק\''],
    ['אביטל שמש', 'ייעוץ ראשוני', 'פייסבוק', 'meet', 'היום 08:40'],
    ['נועם ברק', 'חבילת טיפולים', 'אתר', 'talk', 'אתמול'],
    ['ליאור פרץ', 'מנוי חודשי', 'המלצה', 'won', 'אתמול'],
    ['הדס גל', 'טיפול פנים', 'אינסטגרם', 'new', 'שלשום'],
  ],
  bot: {
    who: 'הבוט עונה בשבת בבוקר · 09:12',
    msgs: [
      [true, 'יש תור לטיפול פנים השבוע?'],
      [false, 'בוקר טוב דנה! יש ביום שני ב-11:00 או ביום רביעי ב-17:30.\nמה נוח לך?'],
      [true, 'רביעי'],
      [false, 'שמרתי לך את רביעי ב-17:30. תקבלי תזכורת יום לפני.'],
    ],
    note: 'התור נכנס ליומן והליד עבר לנקבעה פגישה',
  },
  tasks: [
    ['לחזור לנועם לגבי החבילה', 'מתוך הליד', '09:30', false],
    ['לשלוח קבלה לליאור', 'נשלחה אוטומטית', '11:00', true],
    ['תזכורת לתור של אביטל', 'נשלחה בוואצאפ', '12:00', true],
    ['להזמין חומרים לקליניקה', 'משימה שלך', 'מחר', false],
  ],
};

const CHAT = {
  head: { title: 'שרגא', sub: 'המזכיר האישי שלך' },
  label: 'הדמיה של צ\'אט וואצאפ בין בעל עסק למזכיר ה-AI שלו',
  history: [
    { me: true, text: 'תזכיר לי לשלם לספק ביום חמישי', t: '17:10' },
    { text: 'רשמתי. ביום חמישי ב-09:00 תקבל ממני תזכורת.', t: '17:10' },
  ],
  scenarios: [
    [
      { me: true, text: 'כמה לידים נכנסו השבוע?', t: '21:05' },
      { text: '14 לידים חדשים.\n6 קבעו פגישה, 3 סגרו ו-5 עוד בשיחה עם הבוט.', t: '21:05' },
      { me: true, text: 'יפה. תשלח לחמשת האחרונים הודעת מעקב', t: '21:06' },
      { text: 'שלחתי. אעדכן אותך מי ענה.', t: '21:06' },
    ],
    [
      { me: true, voice: '0:14', t: '07:40' },
      { text: 'בוקר טוב! העברתי את הפגישה עם הרו"ח ליום ראשון ב-12:00 ועדכנתי אותו.', t: '07:40' },
      { me: true, text: 'תודה', t: '07:41' },
    ],
  ],
};

const CHIPS = [
  { icon: Inbox, text: 'ליד נכנס בשבת בבוקר', sub: 'הבוט קבע לו תור', tone: 'bg-violet-100 text-violet-700' },
  { icon: BellRing, text: 'תזכורת לספק', sub: 'נשלחה בזמן לוואצאפ', tone: 'bg-coral-light text-coral' },
];

function Hero() {
  const trust = [['25', 'שנה עצמאי'], ['400+', 'מערכות ואתרים שבניתי'], ['מעוף', 'יועץ עסקי מאושר'], ['משרד הביטחון', 'ספק']];
  return (
    <section id="top" className="relative overflow-hidden px-5 pb-24 pt-28 text-white sm:pt-36">
      <div className="grid-bg pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute -top-40 start-1/4 h-[560px] w-[560px] rounded-full bg-aqua/10 blur-[130px]" />
      <div className="pointer-events-none absolute -bottom-40 end-0 h-[460px] w-[460px] rounded-full bg-brand-500/25 blur-[130px]" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1fr_1.04fr]">
        <HeroText
          compact
          tag={T.badge}
          l1="בניתי לעסק שלי עובדי AI"
          l2="בוא תראה איך בונים כאלה"
          lines={['שעה בזום שבה אני פותח את המערכות שלי מבפנים.', 'בסוף יש לך תוכנית לסוכן ה-AI הראשון שלך.']}
          ctas={<>
            <a href="#register" className="btn-cta"><CalendarCheck size={19} strokeWidth={STROKE} />{T.cta}</a>
            <a href="#team" className="btn-line"><Play size={19} strokeWidth={STROKE} />מה תראו בוובינר</a>
          </>}
          ticks={[[CalendarDays, T.label], [Video, 'בזום בשידור חי'], [Clock, '60 דקות']].map(([I, t]) => <li key={t} className="flex items-center gap-1.5"><I size={17} strokeWidth={STROKE} className="shrink-0 text-aqua" />{t}</li>)}
        >
          <Countdown />
        </HeroText>
        <HeroVisual crm={CRM} chat={CHAT} chips={CHIPS} />
      </div>
      <div className="relative mx-auto mt-14 grid max-w-6xl grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 lg:grid-cols-4">
        {trust.map(([b, l]) => <div key={l} className="bg-night-2/85 p-5 text-center"><p className="text-2xl font-black text-aqua sm:text-3xl"><bdi>{b}</bdi></p><p className="mt-1 text-sm text-white/60">{l}</p></div>)}
      </div>
    </section>
  );
}

const WORDS = ['בוט מכירות בוואצאפ', 'מזכיר אישי', 'מענה בתוך דקה', 'כל הלידים במקום אחד', 'תזכורות בזמן', 'סיכום יומי', 'הגדרת תפקיד', 'זיכרון לתיקונים', 'רמזור החלטות', 'הצעות מחיר', 'חשבוניות לבד', 'תמלול פגישות', 'עובד שמדווח'];

// ───────── ככה זה נראה אצלי: צילומי מסך אמיתיים ומערכות שבניתי ─────────
function Shot({ src, alt, tag, title, lines, delay }) {
  return (
    <HoverCard delay={delay} className="flex flex-col p-4 sm:p-5 md:col-span-2 lg:col-span-3">
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-white">
        <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-2" dir="ltr"><i className="h-2.5 w-2.5 rounded-full bg-red-300" /><i className="h-2.5 w-2.5 rounded-full bg-amber-300" /><i className="h-2.5 w-2.5 rounded-full bg-emerald-300" /></div>
        <img src={src} alt={alt} loading="lazy" width="600" height="400" className="aspect-[3/2] w-full object-cover object-top" />
      </div>
      <div className="px-1 pt-5">
        <span className="mono-tag rounded-full bg-aqua/15 px-3 py-1">{tag}</span>
        <h3 className="mt-3 text-xl font-black text-white">{title}</h3>
        <div className="mt-2 grid gap-0.5 leading-relaxed text-white/65">{lines.map((l) => <p key={l}>{l}</p>)}</div>
      </div>
    </HoverCard>
  );
}

function Team() {
  const systems = [
    [Bus, 'נהגון', ['שיבוץ נהגים ורכבים לחברת הסעות.', 'המשרד רואה מי נוסע לאן ומתי.']],
    [Wrench, 'מוסכון', ['מקלידים מספר רישוי ומקבלים את פרטי הרכב.', 'הצעת המחיר יוצאת ללקוח בוואצאפ.']],
    [Receipt, 'קבלון', ['כל תשלום בביט או בפייבוקס מקבל חשבונית.', 'היא יוצאת לבד ברגע שהכסף נכנס.']],
    [Mic, 'תמלולון', ['מקליטים את הפגישה ומקבלים תמלול בעברית.', 'בסוף יש סיכום ורשימת משימות.']],
    [Rocket, 'עצמאון', ['למי שפותח עסק עכשיו.', 'הוא מוביל אותך צעד אחרי צעד עד הפתיחה.']],
  ];
  const span = ['lg:col-span-2', 'lg:col-span-2', 'lg:col-span-2', 'lg:col-span-3', 'lg:col-span-3'];
  return (
    <Section id="team">
      <Heading eyebrow="ככה זה נראה אצלי" title={<>את כל אלה <span className="text-aqua">בניתי בעצמי</span></>} lead="הם עובדים היום אצלי ואצל הלקוחות שלי. בוובינר אני פותח כמה מהם ומראה איך הם בנויים." />
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-6">
        <Shot src="/screenshots/sys-whatsapp-bot.jpg" alt="בוט הוואצאפ של CRAZY CRM עונה ללקוח" tag="עובד מכירות" title="הבוט של CRAZY CRM" lines={['עונה ללקוח בוואצאפ גם בשתיים בלילה.', 'קובע פגישה ומכניס את הפנייה למערכת.']} />
        <Shot src="/screenshots/sys-shraga.jpg" alt="שרגא, הסוכן האישי של אלחי בוואצאפ" tag="מזכיר אישי" title="שרגא" lines={['מנהל לי את היומן והמשימות מהוואצאפ.', 'כל ערב הוא שולח לי סיכום של היום.']} delay={0.08} />
        {systems.map(([icon, t, lines], k) => (
          <HoverCard key={t} delay={k * 0.06} className={`p-6 sm:p-7 ${span[k]} ${k === 4 ? 'md:col-span-2' : ''}`}>
            <IconBox icon={icon} tone={k % 2 ? 'coral' : 'brand'} />
            <h3 className="mt-4 text-lg font-black text-white">{t}</h3>
            <div className="mt-2 grid gap-0.5 leading-relaxed text-white/65">{lines.map((l) => <p key={l}>{l}</p>)}</div>
          </HoverCard>
        ))}
      </div>
    </Section>
  );
}

// ───────── בוקר רגיל בעסק: לפני ואחרי ─────────
function Compare() {
  const before = ['עשרות הודעות בוואצאפ מחכות לתשובה', 'הלידים מפוזרים בין אקסל, מחברת ופייסבוק', 'המעקבים והתזכורות יושבים לך בראש', 'ערב שלם הולך על חשבוניות ודוחות'];
  const after = ['כל לקוח מקבל תשובה בתוך דקה', 'כל ליד נכנס למערכת אחת ואתה יודע מאיפה הגיע', 'המעקב יוצא בזמן ואתה מקבל עדכון', 'בבוקר מחכה לך סיכום קצר בוואצאפ'];
  return (
    <Section id="why">
      <Heading eyebrow="בוקר רגיל בעסק" title={<>חצי מהיום שלך הולך על וואצאפ <span className="text-aqua">וסוכן AI יכול לקחת את רובו</span></>} lead="ככה זה היה גם אצלי עד שבניתי את שרגא." />
      <div className="grid gap-5 md:grid-cols-2">
        <HoverCard className="p-7 sm:p-8">
          <div className="flex items-center gap-3"><IconBox icon={Timer} tone="coral" /><h3 className="text-xl font-black text-white">היום אצלך</h3></div>
          <ul className="mt-5 grid gap-3">{before.map((t) => <li key={t} className="chip-glass px-4 py-3 text-white/80">{t}</li>)}</ul>
        </HoverCard>
        <HoverCard dark delay={0.08} className="p-7 sm:p-8">
          <div className="flex items-center gap-3"><IconBox icon={Sparkles} tone="dark" /><h3 className="text-xl font-black text-white">עם עובדי AI</h3></div>
          <ul className="mt-5 grid gap-3">{after.map((t) => <li key={t} className="flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3"><CheckCircle2 size={19} strokeWidth={STROKE} className="shrink-0 text-aqua" />{t}</li>)}</ul>
        </HoverCard>
      </div>
    </Section>
  );
}

// ───────── מה תיקח איתך ─────────
function Outcomes() {
  const items = [
    [Target, 'התפקיד הראשון', 'תדע איזה סוכן AI לבנות קודם אצלך.', 'lg:col-span-2'],
    [Map, 'סדר עבודה', 'מה בונים אחריו ומה מחכה לשלב הבא.', 'lg:col-span-2'],
    [MessageSquareText, 'תבנית הוראות', 'הוראות לעובד שאפשר להעתיק ולהתחיל איתן מחר בבוקר.', 'lg:col-span-2'],
    [Timer, 'כמה זמן תרוויח', 'כמה שעות בשבוע חוזרות אליך ומאיפה הן מגיעות.', 'lg:col-span-3'],
    [UserRoundSearch, 'הגיוס הבא', 'כשתגייס את העובד הבא תדע אם הוא צריך להיות בן אדם או סוכן AI.', 'md:col-span-2 lg:col-span-3'],
  ];
  return (
    <Section id="outcomes">
      <Heading eyebrow="מה תיקח איתך" title={<>בסוף השעה <span className="text-aqua">יש לך תוכנית</span></>} />
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-6">
        {items.map(([icon, t, d, span], k) => (
          <HoverCard key={t} delay={k * 0.06} className={`p-6 sm:p-7 ${span}`}>
            <IconBox icon={icon} tone={k % 2 ? 'coral' : 'brand'} />
            <h3 className="mt-4 text-lg font-black text-white">{t}</h3>
            <p className="mt-2 leading-relaxed text-white/65">{d}</p>
          </HoverCard>
        ))}
      </div>
    </Section>
  );
}

function Audience() {
  const yes = ['הלקוחות שלך כותבים לך בוואצאפ', 'ניסית ChatGPT ואתה רוצה שמשהו גם יעשה את העבודה', 'מגיעים אליך לידים ואתה רוצה לענות לכולם מהר', 'אתה רוצה יותר זמן ללקוחות ולצמיחה של העסק'];
  const less = ['אתה מחפש כפתור אחד שעושה הכל', 'אתה מעדיף שמישהו יבנה לך הכל (בשביל זה יש פגישת אוטומציה)', 'באת לשמוע הרצאה על עתיד הבינה המלאכותית'];
  return (
    <Section id="audience">
      <Heading eyebrow="למי זה מתאים" title={<>בניתי את הוובינר <span className="text-aqua">לבעלי עסקים</span></>} />
      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <HoverCard className="p-7 sm:p-8">
          <div className="flex items-center gap-3"><IconBox icon={UserCheck} /><h3 className="text-xl font-black text-white">מתאים לך אם</h3></div>
          <ul className="mt-5 grid gap-3">{yes.map((t) => <li key={t} className="flex items-center gap-3 text-lg text-white/85"><CheckCircle2 size={20} strokeWidth={STROKE} className="shrink-0 text-aqua" />{t}</li>)}</ul>
        </HoverCard>
        <HoverCard dark delay={0.08} className="p-7 sm:p-8">
          <div className="flex items-center gap-3"><IconBox icon={UserX} tone="dark" /><h3 className="text-xl font-black text-white">פחות מתאים אם</h3></div>
          <ul className="mt-5 grid gap-3">{less.map((t) => <li key={t} className="rounded-2xl bg-white/10 px-4 py-3 text-brand-100/85">{t}</li>)}</ul>
        </HoverCard>
      </div>
    </Section>
  );
}

// ───────── לקוחות מספרים: סרטוני המלצה ─────────
const TESTS = [
  ['duoNXAcwdqg', 'liraz-reuven', 'לירז ראובן', 'מועדון עצמאיות ביחד', 'הלידים נכנסים למערכת לבד וכל לקוחה מקבלת תזכורת אוטומטית. זה שווה כל שקל.'],
  ['K3YdSRkHjrA', 'amit-garon', 'עמית גרון', 'קליניקת מלוגמא', 'בוט שעונה ללקוחות מיד גם כשאני עסוק. הלקוחות מגיעים מוכנים וקל יותר לסגור.'],
  ['-XjWJYhjVts', 'uziel-shalom', 'עוזיאל שלום', 'מנהל מכללת קורפוס', 'בעקבות הליווי של אלחי מאגר הלקוחות שלי צמח משמעותית. שווה. תנסו.'],
];

function Proof() {
  const [yt, setYt] = useState('');
  useEffect(() => {
    if (!yt) return undefined;
    const on = (e) => { if (e.key === 'Escape') setYt(''); };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [yt]);
  return (
    <Section id="proof">
      <Heading eyebrow="לקוחות מספרים" title={<>ככה זה נראה <span className="text-aqua">אצל הלקוחות שלי</span></>} />
      <div className="grid gap-5 md:grid-cols-3">
        {TESTS.map(([id, img, name, biz, q], k) => (
          <HoverCard key={id} delay={k * 0.08} className="flex flex-col p-4 sm:p-5">
            <button type="button" onClick={() => setYt(id)} aria-label={`צפייה בהמלצה של ${name}`} className="relative overflow-hidden rounded-2xl">
              <img src={`/screenshots/stories/${img}.jpg`} alt={name} loading="lazy" width="540" height="720" className="aspect-[4/5] w-full object-cover transition duration-500 group-hover:scale-105" />
              <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-2 bg-gradient-to-t from-black/75 to-transparent pb-4 pt-12 font-bold text-white"><span className="grid h-10 w-10 place-items-center rounded-full bg-aqua text-night"><Play size={18} fill="currentColor" strokeWidth={0} /></span>צפו בהמלצה</span>
            </button>
            <div className="mt-4 flex gap-0.5 text-aqua" aria-label="5 כוכבים">{[0, 1, 2, 3, 4].map((s) => <Star key={s} size={16} fill="currentColor" strokeWidth={0} />)}</div>
            <p className="mt-2 flex-1 leading-relaxed text-white/80">״{q}״</p>
            <p className="mt-3 text-sm text-white/60"><b className="text-white">{name}</b> · {biz}</p>
          </HoverCard>
        ))}
      </div>
      <AnimatePresence>
        {yt && (
          <motion.div role="dialog" aria-modal="true" aria-label="סרטון המלצה" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setYt('')} className="fixed inset-0 z-[90] grid place-items-center bg-black/80 p-4">
            <div className="relative w-full max-w-[420px]" onClick={(e) => e.stopPropagation()}>
              <button type="button" aria-label="סגירה" onClick={() => setYt('')} className="absolute -top-12 end-0 grid h-10 w-10 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25"><X size={20} strokeWidth={STROKE} /></button>
              <iframe title="המלצה" src={`https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0`} allow="autoplay; encrypted-media" allowFullScreen className="aspect-[9/16] w-full rounded-2xl bg-black" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Section>
  );
}

const FAQ = [
  ['כמה זה עולה?', 'הוובינר בחינם. נרשמים כאן והקישור לזום מגיע אליך בוואצאפ.'],
  ['צריך ידע טכני?', 'אם אתה יודע לשלוח הודעה בוואצאפ זה מספיק. אני מראה הכל על המסך ומדבר בשפה של בעלי עסקים.'],
  ['תהיה הקלטה?', 'הוובינר חי ורוב הזמן אני עונה על שאלות של המשתתפים. כדאי לשריין את השעה ביומן כבר עכשיו.'],
  ['מה אם אני רוצה שיבנו את זה בשבילי?', 'אפשר. בפגישת אוטומציה אישית אנחנו עוברים יחד על העסק שלך ויוצאים עם תוכנית בנייה מדויקת.'],
  ['זה מתאים גם לעסק של אדם אחד?', 'דווקא לו. עצמאי עם סוכן AI או שניים עובד כמו צוות קטן.'],
];

function RegisterBlock({ id, eyebrow, title, lines, formId, done, onDone }) {
  return (
    <JoinBlock id={id} side={<RegisterForm id={formId} done={done} onDone={onDone} />}>
      <span className="eyebrow">{eyebrow}</span>
      <h2 className="mt-4 text-4xl font-black leading-tight sm:text-5xl">{title}</h2>
      <div className="mt-4 grid max-w-md gap-0.5 text-lg leading-relaxed text-brand-100/85">{lines.map((l) => <p key={l}>{l}</p>)}</div>
      <ul className="mt-8 grid gap-2.5 text-white/80">
        {[[CalendarDays, T.label], [Video, 'בזום בשידור חי'], [Clock, '60 דקות']].map(([I, t]) => <li key={t} className="flex items-center gap-2.5"><I size={19} strokeWidth={STROKE} className="shrink-0 text-aqua" />{t}</li>)}
      </ul>
    </JoinBlock>
  );
}

// ───────── אחרי הוובינר: הסדנה ─────────
function Offer() {
  return (
    <section id="sadna" className="px-5 pb-24">
      <Reveal className="card-glass mx-auto flex max-w-6xl flex-col items-center gap-6 p-8 text-center sm:p-12">
        <span className="eyebrow">אחרי הוובינר</span>
        <h2 className="text-3xl font-black leading-tight sm:text-5xl">רוצה לבנות את זה <span className="text-aqua">אצלך בעסק?</span></h2>
        <div className="grid gap-0.5 text-lg leading-relaxed text-white/70"><p>בסדנת תותח AI בונים יחד ב-5 מפגשים צוות סוכני AI לעסק שלך.</p><p>הכל לפי השיטה שאני מראה בוובינר, בקבוצה קטנה בזום או פרונטלית.</p></div>
        <div className="grid w-full gap-3 sm:flex sm:flex-wrap sm:justify-center">
          <a href="/sadna/hatama/?from=webinar" className="btn-cta"><CalendarDays size={19} strokeWidth={STROKE} />לקביעת שיחת התאמה</a>
          <a href="/sadna/" className="btn-line">מה עושים בכל מפגש<ArrowLeft size={18} strokeWidth={STROKE} /></a>
        </div>
      </Reveal>
    </section>
  );
}

export default function WebinarApp() {
  const [done, setDone] = useState(false);
  useEffect(() => bindPrepositions(document.getElementById('root')), []);
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[100] focus:rounded-xl focus:bg-aqua focus:px-4 focus:py-2 focus:font-bold focus:text-night">דלגו לתוכן הראשי</a>
      <Header nav={NAV} cta={{ href: '#register', label: T.cta, icon: CalendarCheck }} />
      <main id="main">
        <Hero />
        <Marquee words={WORDS} />
        <Team />
        <Compare />
        <RegisterBlock id="register" eyebrow={CLOSED ? 'ההרשמה למועד הבא' : 'ההרשמה פתוחה'} title="שמרו לי מקום בוובינר" lines={['שעה אחת בזום שבה אני מראה איך זה עובד אצלי.', 'בסוף השעה תדע מה העובד הראשון שלך עושה.']} formId="f1" done={done} onDone={() => setDone(true)} />
        <Steps id="syllabus" cols={6} eyebrow="מה נעבור יחד" title={<>6 שלבים <span className="text-aqua">לסוכן ה-AI הראשון שלך</span></>} lead="בכל שלב אני מראה איך עשיתי את זה אצלי." steps={[
          ['בוחרים תפקיד', 'מוצאים מה חוזר אצלך כל יום ולוקח הכי הרבה זמן. משם מתחילים.'],
          ['כותבים לו הגדרת תפקיד', 'מה הוא עושה, איך הוא מדבר ומתי הוא מעביר את השיחה אליך.'],
          ['מלמדים אותו את העסק', 'נותנים לו את המחירים ואת התשובות שאתה נותן ללקוחות כבר שנים.'],
          ['מחברים אותו לוואצאפ', 'הלקוחות שלך כבר שם. גם אתה נותן לו הוראות משם.'],
          ['מחליטים מה הוא סוגר לבד', 'דברים פשוטים הוא סוגר בעצמו. על השאר הוא שואל אותך ואתה מאשר בלחיצה.'],
          ['נותנים לו זיכרון', 'כל פעם שאתה מתקן אותו הוא זוכר. אחרי כמה שבועות הוא כבר עובד כמו שאתה רוצה.'],
        ]} />
        <Outcomes />
        <Audience />
        <Host eyebrow="מי אני" lines={['אני עצמאי 25 שנה ו-16 שנה ניהלתי חברה.', 'היום אני בונה בדג הזהב מערכות ניהול ואוטומציה לעסקים.', 'אני גם יועץ עסקי מאושר מעוף.']} extra={['את עובדי ה-AI שאני מראה בוובינר בניתי קודם לעסק שלי.', 'הם עונים ללקוחות שלי ומנהלים לי את היום.']} facts={[['25', 'שנה עצמאי'], ['400+', 'מערכות ואתרים'], ['24/6', 'תמיכה זמינה']]} />
        <Proof />
        <Faq title="לפני שנרשמים" items={FAQ} />
        <RegisterBlock id="register2" eyebrow={CLOSED ? 'ההרשמה למועד הבא' : 'ההרשמה פתוחה'} title="תביא את השאלות שלך ונעבור עליהן בזום" lines={['בסוף השעה תדע מה העובד הראשון שלך עושה ואיך מתחילים.']} formId="f2" done={done} onDone={() => setDone(true)} />
        <Offer />
      </main>
      <Wordmark />
      <Footer links={[['/', 'לאתר דג הזהב'], ['/sadna/', 'סדנת תותח AI']]} />
      <Floating waText="היי אלחי, יש לי שאלה על הוובינר" />
    </>
  );
}
