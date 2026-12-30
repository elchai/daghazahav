import React, { useEffect } from 'react';
import {
  CalendarDays, CheckCircle2, ArrowLeft, PlayCircle, Video, PlayCircle as Play, FileText, MonitorSmartphone, Target,
  Bot, ListChecks, BarChart3, Phone, UserCheck, Route, BellRing, UserPlus, Sparkles,
} from 'lucide-react';
import { HoverCard, IconBox, Heading, Section, Reveal, STROKE, WhatsAppIcon } from './components/ui.jsx';
import { Header, Marquee, BigStats, Steps, Host, Faq, JoinBlock, Wordmark, Footer, Floating, HeroText, WA } from './components/shared.jsx';
import { HeroVisual } from './components/HeroVisual.jsx';
import { bindPrepositions } from './lib/nb.js';

// שיחת ההתאמה מקבלת את ה-UTM של הדף, כדי שנדע מאיפה הגיע הליד
const FIT = `/sadna/hatama/${typeof location !== 'undefined' ? location.search : ''}`;

const NAV = [
  ['#program', 'התוכנית'],
  ['#features', 'מה כלול'],
  ['#audience', 'למי זה מתאים'],
  ['#how', 'איך מצטרפים'],
  ['#faq', 'שאלות נפוצות'],
];

// ───────── הפתיחה: חלון CRAZY CRM וצ'אט עם שרגא, כל אחד עם נתונים משלו ─────────
const CRM = {
  title: 'לידים · סטודיו נוי',
  leads: [
    ['מיכל אדרי', 'שמלת כלה', 'פייסבוק', 'new', 'לפני 2 דק\''],
    ['אורי בן חיים', 'צילומי משפחה', 'אתר', 'talk', 'לפני 40 דק\''],
    ['שני רוזן', 'סדנת צילום', 'אינסטגרם', 'meet', 'היום 09:12'],
    ['יעל כהן', 'חבילת חתונה', 'המלצה', 'won', 'אתמול'],
    ['רועי שגב', 'צילומי מוצר', 'גוגל', 'new', 'אתמול'],
  ],
  bot: {
    who: 'הבוט עונה לליד חדש · 23:47',
    msgs: [
      [true, 'היי, כמה עולה צילום משפחה בחוץ?'],
      [false, 'היי מיכל! צילום משפחה בחוץ מתחיל ב-1,200 ₪ לשעה וחצי.\nרוצה שאקבע לך שיחה קצרה עם נוי?'],
      [true, 'כן, מחר בערב'],
      [false, 'קבעתי לך מחר ב-19:30. נוי תתקשר אלייך.'],
    ],
    note: 'הפגישה נכנסה ליומן והליד עבר לנקבעה פגישה',
  },
  tasks: [
    ['להתקשר לשני לגבי הסדנה', 'נוי · מתוך הליד', '10:00', false],
    ['לשלוח הצעת מחיר ליעל', 'נוי · אושרה בוואצאפ', '12:30', true],
    ['תזכורת תשלום לאורי', 'נשלחה אוטומטית', '16:00', true],
    ['לסגור מועד לצילומי מוצר', 'רועי שגב', 'מחר', false],
  ],
};

const CHAT = {
  head: { title: 'שרגא', sub: 'המזכיר האישי שלך' },
  label: 'הדמיה של צ\'אט וואצאפ בין בעל עסק למזכיר ה-AI שלו',
  history: [
    { text: 'סיכום היום: 3 לידים חדשים, 2 פגישות נקבעו ומשימה אחת מחכה לך.', t: '20:00' },
    { me: true, text: 'תודה. מה מחכה לי?', t: '20:04' },
    { text: 'לאשר את ההצעה לגן האירועים לפני שהיא יוצאת.', t: '20:04' },
  ],
  scenarios: [
    [
      { me: true, voice: '0:09', t: '07:58' },
      { text: 'בוקר טוב! רשמתי.\nפגישה עם אבי מהדפוס ביום רביעי ב-11:00 ותזכורת יום לפני.', t: '07:58' },
      { me: true, text: 'מעולה', t: '07:59' },
    ],
    [
      { me: true, text: 'מה יש לי היום?', t: '08:30' },
      { text: 'שתי פגישות ושלוש משימות:\nשיחה עם רואה החשבון ב-10:00\nפגישה עם לקוח חדש ב-14:00\nהצעת מחיר לגן האירועים', t: '08:30' },
      { me: true, text: 'תכין את ההצעה ותשלח לי לבדיקה', t: '08:31' },
      { text: 'על זה. תקבל אותה לפני שהיא יוצאת.', t: '08:31' },
    ],
  ],
};

const CHIPS = [
  { icon: UserPlus, text: 'ליד חדש מפייסבוק', sub: 'הבוט ענה לו בתוך דקה', tone: 'bg-violet-100 text-violet-700' },
  { icon: BellRing, text: 'סיכום היום נשלח', sub: 'ישר לוואצאפ שלך', tone: 'bg-coral-light text-coral' },
];

function Hero() {
  const ticks = ['בזום או פרונטלית', 'עד 12 משתתפים', 'מפגש בשבוע'];
  return (
    <section id="top" className="relative overflow-hidden px-5 pb-24 pt-28 text-white sm:pt-36">
      <div className="grid-bg pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute -top-40 start-1/4 h-[560px] w-[560px] rounded-full bg-aqua/10 blur-[130px]" />
      <div className="pointer-events-none absolute -bottom-40 end-0 h-[460px] w-[460px] rounded-full bg-brand-500/25 blur-[130px]" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1fr_1.04fr]">
        <HeroText
          tag="תותח AI‏ · 5 מפגשים · קבוצה קטנה"
          l1="5 מפגשים"
          l2="וצוות סוכנים עובדים אצלך בעסק"
          lines={['בונים יחד צוות סוכני AI לעסק שלך לפי השיטה שעובדת אצלי כל יום.', 'הוא עונה ללקוחות בוואצאפ, מנהל לך את היום ומדווח לך.']}
          ctas={<>
            <a href={FIT} className="btn-cta"><CalendarDays size={19} strokeWidth={STROKE} />לקביעת שיחת התאמה</a>
            <a href="#program" className="btn-line"><PlayCircle size={19} strokeWidth={STROKE} />מה עושים בכל מפגש</a>
          </>}
          ticks={ticks.map((t) => <li key={t} className="flex items-center gap-1.5"><CheckCircle2 size={17} strokeWidth={STROKE} className="shrink-0 text-aqua" />{t}</li>)}
        />
        <HeroVisual crm={CRM} chat={CHAT} chips={CHIPS} />
      </div>
    </section>
  );
}

const WORDS = ['הגדרת תפקיד', 'רמזור החלטות', 'מזכיר אישי בוואצאפ', 'בוט מכירות', 'CRAZY CRM', 'מענה בתוך דקה', 'סיכום יומי', 'תזכורות בזמן', 'עובד שמדווח', 'רשת ביטחון', 'תוכנית ל-90 יום', 'קבוצה קטנה', 'זום או פרונטלי', 'הקלטות', 'קבוצת ליווי'];

const STATS = [
  { to: 5, label: 'מפגשים חיים', note: 'מפגש בשבוע, כל אחד נגמר בחלק חדש שעובד אצלך' },
  { to: 150, label: 'דקות בכל מפגש', note: 'בונים על המסך יחד ולא רק מקשיבים' },
  { to: 12, label: 'משתתפים לכל היותר', note: 'קבוצה קטנה כדי שכל אחד יגיע לתוצאה' },
  { to: 1, label: 'צוות סוכנים שעובד אצלך', note: 'בסוף המפגש החמישי הוא כבר עונה ומדווח' },
];

// ───────── התוכנית: 5 המפגשים ─────────
const MEETINGS = [
  [Target, 'בוחרים את התפקיד הראשון', 'מיפוי העסק ורמזור ההחלטות', ['ממפים איפה הולך לך הזמן בשבוע ובוחרים את התפקיד שיחזיר הכי הרבה שעות.', 'כותבים לעובד הגדרת תפקיד ומסמנים מה הוא סוגר לבד ומה מגיע אליך לאישור.'], 'הגדרת תפקיד מוכנה ורמזור החלטות לעסק שלך'],
  [WhatsAppIcon, 'המזכיר האישי בוואצאפ', 'השיטה של שרגא', ['מקימים לך מזכיר AI שמדבר איתך בוואצאפ.', 'הוא רושם משימות ופגישות, מזכיר בזמן ושולח לך סיכום של היום.'], 'מזכיר שעונה לך בוואצאפ וזוכר כל תיקון שלך'],
  [Bot, 'כל לקוח מקבל מענה בתוך דקה', 'CRAZY CRM', ['מרכזים את כל הלידים במערכת אחת ומחברים בוט שעונה ללקוחות בוואצאפ.', 'הבוט מכיר את המחירים שלך, קובע פגישות ומעביר אליך שיחה כשצריך.'], 'בוט מכירות שעובד על הלידים שלך גם בלילה'],
  [ListChecks, 'עובד שמסיים עבודה ומדווח', 'השיטה של ship', ['מלמדים את העובד לבצע עד הסוף, לבדוק את עצמו ולשלוח לך שורה אחת כשסיים.', 'אתה מקבל תוצאה מוכנה ומאשר רק את מה שבאמת צריך אותך.'], 'תהליך אחד בעסק שרץ לבד עם רשת ביטחון'],
  [BarChart3, 'שבוע אמיתי ותוכנית להמשך', 'מדידה ושיפור', ['עוברים יחד על שבוע עבודה של העובד: מה הוא עשה, איפה תיקנת ומה נשאר לשפר.', 'סופרים כמה שעות חזרו אליך ובוחרים את העובד הבא.'], 'מספר שעות שחזרו אליך ותוכנית ל-90 יום'],
];

function Program() {
  const span = ['lg:col-span-2', 'lg:col-span-2', 'lg:col-span-2', 'lg:col-span-3', 'lg:col-span-3'];
  return (
    <Section id="program">
      <Heading eyebrow="התוכנית" title={<>5 מפגשים <span className="text-aqua">לפי השיטה שלי</span></>} lead="בוובינר ראית איך זה עובד אצלי ובסדנה בונים את זה אצלך. כל מפגש נשען על מערכת שעובדת אצלי היום ומשם עוברים לעסק שלך." />
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-6">
        {MEETINGS.map(([icon, t, tool, lines, out], k) => (
          <HoverCard key={t} delay={k * 0.06} className={`flex flex-col p-6 sm:p-7 ${span[k]} ${k === 4 ? 'md:col-span-2' : ''}`}>
            <div className="flex items-center justify-between gap-3">
              <IconBox icon={icon} tone={k % 2 ? 'coral' : 'brand'} />
              <span className="mono-tag rounded-full bg-aqua/15 px-3 py-1">מפגש {k + 1}</span>
            </div>
            <h3 className="mt-5 text-xl font-black text-white">{t}</h3>
            <span className="mt-2 w-fit rounded-full border border-white/10 bg-white/[0.07] px-3 py-1 text-xs font-bold text-brand-200">{tool}</span>
            <div className="mt-3 grid gap-1 leading-relaxed text-white/65">{lines.map((l) => <p key={l}>{l}</p>)}</div>
            <p className="mt-auto pt-5"><span className="flex items-start gap-2 rounded-2xl bg-brand-500/20 p-3 text-sm font-bold text-brand-100"><CheckCircle2 size={17} strokeWidth={STROKE} className="mt-0.5 shrink-0 text-aqua" />יוצאים עם: {out}</span></p>
          </HoverCard>
        ))}
      </div>
    </Section>
  );
}

// ───────── מה כלול: כרטיסי Bento עם הדמיה קטנה בכל כרטיס ─────────
const PILL = 'rounded-full border border-white/10 bg-white/[0.07] px-3 py-1 text-xs font-bold text-white/85';
function Title({ icon, tone, title }) {
  return <div className="flex items-center gap-3"><IconBox icon={icon} tone={tone} /><h3 className="text-xl font-black text-white">{title}</h3></div>;
}

function Included() {
  const end = ['צוות סוכני AI שעובד אצלך באמת', 'כל הלידים במקום אחד עם מענה מיידי', 'מזכיר אישי בוואצאפ שזוכר הכל', 'תוכנית ל-90 הימים הבאים', 'ההקלטות של כל המפגשים'];
  return (
    <Section id="features">
      <Heading eyebrow="מה כלול" title={<>אתה לא בונה <span className="text-aqua">לבד</span></>} lead="מפגשים חיים, ליווי בין המפגשים, תבניות והמערכת שעליה בונים. הכל כלול מהיום הראשון." />
      <div className="grid auto-rows-[minmax(190px,auto)] gap-5 md:grid-cols-2 lg:grid-cols-4">
        <HoverCard className="p-6 sm:p-7 md:col-span-2 lg:row-span-2">
          <Title icon={Sparkles} tone="coral" title="מה יש לך בסוף המפגש החמישי" />
          <ul className="mt-5 grid gap-2.5">
            {end.map((t, k) => (
              <li key={t} className="chip-glass flex items-center gap-3 px-4 py-3 font-bold">
                <span className="mono-tag grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-aqua/15 tabular-nums">0{k + 1}</span>{t}
              </li>
            ))}
          </ul>
        </HoverCard>
        <HoverCard dark delay={0.08} className="p-6 sm:p-7 lg:row-span-2">
          <Title icon={WhatsAppIcon} tone="dark" title="קבוצת ליווי" />
          <p className="mt-3 leading-relaxed text-brand-100/80">שואלים בין המפגשים ומקבלים תשובה ממני באותו יום.</p>
          <div className="mt-5 grid gap-2 text-sm" aria-hidden="true">
            <p className="max-w-[90%] rounded-2xl rounded-ss-sm bg-white/10 p-3">הבוט שלי ענה ללקוח מחיר ישן. איפה מעדכנים?</p>
            <p className="ms-auto max-w-[90%] rounded-2xl rounded-se-sm bg-brand-600 p-3">בהגדרות הבוט, תחת המחירון. שלחתי לך צילום מסך עם המקום המדויק.</p>
            <p className="max-w-[90%] rounded-2xl rounded-ss-sm bg-white/10 p-3">עובד. תודה!</p>
          </div>
        </HoverCard>
        <HoverCard delay={0.12} className="p-6 sm:p-7">
          <Title icon={Video} title="5 מפגשים חיים" />
          <p className="mt-3 leading-relaxed text-white/65">שעתיים וחצי כל מפגש, בזום או פרונטלית.</p>
          <div className="mt-4 flex gap-1.5" aria-hidden="true">{[1, 2, 3, 4, 5].map((n) => <span key={n} className="grid h-9 w-9 place-items-center rounded-full bg-brand-500 text-sm font-black">{n}</span>)}</div>
        </HoverCard>
        <HoverCard delay={0.16} className="p-6 sm:p-7">
          <Title icon={Play} tone="coral" title="הקלטות" />
          <p className="mt-3 leading-relaxed text-white/65">כל מפגש מוקלט ונשאר אצלך.</p>
          <p className="mt-4 rounded-2xl bg-aqua/15 p-3 text-sm font-bold text-aqua-soft" aria-hidden="true">ההקלטה מחכה לך באותו ערב</p>
        </HoverCard>
        <HoverCard delay={0.06} className="p-6 sm:p-7 md:col-span-2">
          <Title icon={FileText} title="תבניות מוכנות" />
          <p className="mt-3 leading-relaxed text-white/65">הגדרות תפקיד, הוראות לעובד ורמזור החלטות שאפשר להעתיק לעסק שלך.</p>
          <div className="mt-4 flex flex-wrap gap-2" aria-hidden="true">{['הגדרת תפקיד', 'הוראות לעובד', 'רמזור החלטות', 'נוסחי הודעות'].map((t) => <span key={t} className={`${PILL} !py-1.5`}>{t}</span>)}</div>
        </HoverCard>
        <HoverCard delay={0.1} className="p-6 sm:p-7 md:col-span-2">
          <Title icon={MonitorSmartphone} tone="coral" title="חשבון CRAZY CRM לאורך הסדנה" />
          <p className="mt-3 leading-relaxed text-white/65">המערכת שעליה בונים את הבוט פתוחה לך מהמפגש הראשון.</p>
          <div className="mt-4 flex flex-wrap gap-2" aria-hidden="true">{['ליד חדש', 'בשיחה', 'נקבעה פגישה', 'נסגר'].map((t) => <span key={t} className={PILL}>{t}</span>)}</div>
        </HoverCard>
      </div>
    </Section>
  );
}

// ───────── למי זה מתאים ─────────
function Audience() {
  const yes = ['הלקוחות שלך כותבים לך בוואצאפ', 'אתה רוצה לבנות בעצמך ולהבין כל חלק', 'יש לך שעתיים וחצי בשבוע לחמישה שבועות', 'אתה רוצה עובד שמבצע ומדווח לך'];
  return (
    <Section id="audience">
      <Heading eyebrow="למי זה מתאים" title={<>בניתי את הסדנה <span className="text-aqua">לבעלי עסקים</span></>} />
      <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <HoverCard className="p-7 sm:p-8">
          <Title icon={UserCheck} title="מתאים לך אם" />
          <ul className="mt-5 grid gap-3">
            {yes.map((t) => <li key={t} className="flex items-center gap-3 text-lg text-white/85"><CheckCircle2 size={20} strokeWidth={STROKE} className="shrink-0 text-aqua" />{t}</li>)}
          </ul>
        </HoverCard>
        <HoverCard dark delay={0.08} className="p-7 sm:p-8">
          <Title icon={Route} tone="dark" title="יש לך מסלול אחר אם" />
          <div className="mt-5 grid gap-3">
            <a href="/" className="chip-glass flex items-center justify-between gap-3 p-4 transition hover:bg-white/10"><span className="grid"><b className="block text-white">אתה רוצה שנבנה הכל בשבילך</b><span className="text-sm text-brand-100/75">פיתוח מערכת בדג הזהב</span></span><ArrowLeft size={18} strokeWidth={STROKE} className="shrink-0 text-aqua" /></a>
            <a href="/webinar/" className="chip-glass flex items-center justify-between gap-3 p-4 transition hover:bg-white/10"><span className="grid"><b className="block text-white">אתה רוצה קודם לראות איך זה נראה</b><span className="text-sm text-brand-100/75">הוובינר בחינם</span></span><ArrowLeft size={18} strokeWidth={STROKE} className="shrink-0 text-aqua" /></a>
          </div>
        </HoverCard>
      </div>
    </Section>
  );
}

const FAQ = [
  ['צריך ידע טכני?', 'מספיק שאתה יודע לעבוד עם וואצאפ ומחשב. כל שלב נבנה יחד על המסך ואני מסביר בשפה של בעלי עסקים.'],
  ['כמה זה עולה?', 'את המחיר ואת מועדי המחזור הקרוב אני מציג בשיחת ההתאמה, אחרי שאנחנו יודעים שהסדנה מתאימה לך.'],
  ['מה ההבדל בין זום לפרונטלי?', 'התוכן זהה. בפרונטלי יושבים יחד בחדר ובזום כל אחד עובד מהמחשב שלו עם שיתוף מסך.'],
  ['ואם פספסתי מפגש?', 'ההקלטה מחכה לך באותו ערב ובקבוצת הליווי אני עוזר לך להשלים.'],
  ['יש עלויות נוספות?', 'חלק מהכלים עובדים במנוי חודשי קטן. בשיחת ההתאמה אני מפרט מה תצטרך לעסק שלך.'],
];

function Join() {
  return (
    <JoinBlock id="join" side={
      <div className="grid gap-3.5 rounded-3xl border border-white/10 bg-night/70 p-6 shadow-lift backdrop-blur-xl sm:p-8">
        <p className="text-lg font-black">מה עושים בשיחה</p>
        {['עוברים על השבוע שלך ומוצאים איפה הולך הזמן', 'בוחרים את התפקיד שיחזיר לך הכי הרבה שעות', 'בודקים יחד אם הסדנה מתאימה לך', 'מקבלים את המחיר ואת מועדי המחזור הקרוב'].map((t) => <p key={t} className="flex items-center gap-2.5 text-white/80"><CheckCircle2 size={18} strokeWidth={STROKE} className="shrink-0 text-aqua" />{t}</p>)}
        <a href={FIT} className="btn-cta mt-2"><CalendarDays size={19} strokeWidth={STROKE} />לקביעת שיחת התאמה</a>
      </div>
    }>
      <span className="eyebrow">ההרשמה למחזור הראשון פתוחה</span>
      <h2 className="mt-4 text-4xl font-black leading-tight sm:text-5xl">בוא נבחר יחד את העובד הראשון שלך</h2>
      <div className="mt-4 grid max-w-md gap-0.5 text-lg leading-relaxed text-brand-100/85"><p>20 דקות בזום או בטלפון.</p><p>בסוף השיחה תדע מה העובד הראשון שלך עושה.</p></div>
      <div className="mt-8 grid gap-3 sm:flex sm:flex-wrap">
        <a href={WA} target="_blank" rel="noopener" className="btn bg-[#25d366] text-white shadow-lg shadow-black/20 hover:bg-[#1fb957]"><WhatsAppIcon size={20} />שאלה קצרה בוואצאפ</a>
        <a href="tel:0542012000" className="btn-ghost"><Phone size={19} strokeWidth={STROKE} /><span dir="ltr">054-2012000</span></a>
      </div>
    </JoinBlock>
  );
}

export default function SadnaApp() {
  useEffect(() => bindPrepositions(document.getElementById('root')), []);
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[100] focus:rounded-xl focus:bg-aqua focus:px-4 focus:py-2 focus:font-bold focus:text-night">דלגו לתוכן הראשי</a>
      <Header nav={NAV} cta={{ href: FIT, label: 'שיחת התאמה', icon: CalendarDays }} />
      <main id="main">
        <Hero />
        <Marquee words={WORDS} />
        <BigStats label="הסדנה במספרים" items={STATS} />
        <Program />
        <Included />
        <Audience />
        <Steps eyebrow="איך מצטרפים" title={<>מתחילים <span className="text-aqua">בשיחת התאמה</span></>} lead="הקבוצה קטנה ולכן כל משתתף עובר שיחה קצרה איתי לפני." steps={[
          ['קובעים שיחה', 'ממלאים פרטים ואני חוזר אליך בוואצאפ לקביעת מועד.'],
          ['20 דקות על העסק שלך', 'בוחרים יחד את העובד הראשון ובודקים שהסדנה מתאימה לך.'],
          ['שומרים מקום', 'מקבלים את מועדי המחזור ומצטרפים לקבוצה.'],
        ]} />
        <Host lines={['עצמאי 25 שנה ומייסד בית התוכנה דג הזהב.', 'בניתי יותר מ-400 מערכות ואתרים ואני יועץ עסקי מאושר מעוף.']} extra={['שרגא, CRAZY CRM והשיטה שבה כל תיקון עולה לאוויר לבד עובדים אצלי כל יום.', 'בסדנה אני מעביר לך בדיוק את מה שעובד אצלי.']} facts={[['25', 'שנה עצמאי'], ['400+', 'מערכות ואתרים'], ['24/6', 'זמינות']]} />
        <Faq title="לפני שיחת ההתאמה" items={FAQ} />
        <Join />
      </main>
      <Wordmark />
      <Footer links={[['/', 'לאתר דג הזהב'], ['/webinar/', 'הוובינר']]} />
      <Floating />
    </>
  );
}
