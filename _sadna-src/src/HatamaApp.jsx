import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CalendarDays, CheckCircle2, AlertCircle, Loader2, Send, ArrowLeft, Phone } from 'lucide-react';
import { STROKE, WhatsAppIcon } from './components/ui.jsx';
import { Header, Steps, Wordmark, Footer, Floating, HeroText, WA } from './components/shared.jsx';
import { bindPrepositions } from './lib/nb.js';
import { postLead, trackLead, validPhone, validEmail, ERR_MSG } from './lib/lead.js';

const NAV = [
  ['/sadna/', 'על הסדנה'],
  ['/sadna/#program', 'התוכנית'],
  ['/sadna/#faq', 'שאלות נפוצות'],
  ['/webinar/', 'הוובינר'],
];

const MODES = [['זום', 'בזום'], ['פרונטלי', 'פרונטלית'], ['לא משנה', 'שתי האפשרויות טובות לי']];

// הטופס שולח ליד ל-CRAZY CRM בדיוק כמו קודם: אותם שדות, אותו source ואותו נוסח הודעה
function FitForm() {
  const from = new URLSearchParams(location.search).get('from') === 'webinar' ? 'webinar' : 'site';
  const src = `sadna-hatama-${from}`;
  const [f, setF] = useState({ name: '', phone: '', email: '', business: '', mode: 'זום', pain: '', _hp: '' });
  const [state, setState] = useState({ busy: false, ok: false, err: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    const miss = [!f.name.trim() && 'שם מלא', !f.business.trim() && 'העסק שלך'].filter(Boolean);
    if (miss.length) { setState({ busy: false, ok: false, err: `נא למלא ${miss.join(' ו')}` }); return; }
    if (!validPhone(f.phone)) { setState({ busy: false, ok: false, err: 'נא להזין מספר נייד ישראלי' }); return; }
    if (!validEmail(f.email)) { setState({ busy: false, ok: false, err: 'נא להזין כתובת אימייל תקינה' }); return; }
    setState({ busy: true, ok: false, err: '' });
    const pain = f.pain.trim();
    try {
      await postLead({
        name: f.name.trim(), phone: f.phone.trim(), email: f.email.trim(), source: src,
        message: `שיחת התאמה לסדנת תותח AI${from === 'webinar' ? ' (מהוובינר)' : ''}\nעסק: ${f.business.trim()}\nמסלול: ${f.mode}${pain ? `\nמה לוקח זמן: ${pain}` : ''}`,
        _hp: f._hp,
      });
      trackLead(src, [['Lead', { content_name: 'sadna-hatama' }]]);
      setState({ busy: false, ok: true, err: '' });
    } catch {
      setState({ busy: false, ok: false, err: ERR_MSG });
    }
  };

  if (state.ok) return (
    <div role="status" className="grid justify-items-center gap-3 rounded-3xl border border-white/10 bg-night/70 p-8 text-center shadow-lift backdrop-blur-xl sm:p-10">
      <span className="grid h-16 w-16 place-items-center rounded-full bg-aqua text-night"><CheckCircle2 size={34} strokeWidth={2.2} /></span>
      <h2 className="text-2xl font-black">קיבלתי. אחזור אליך בוואצאפ</h2>
      <div className="grid gap-0.5 text-white/75"><p>נקבע יחד מועד לשיחה.</p><p>בינתיים אפשר לחשוב על משימה אחת שהיית שמח שמישהו אחר יעשה במקומך.</p></div>
    </div>
  );

  return (
    <form id="form" onSubmit={submit} noValidate className="grid gap-3.5 rounded-3xl border border-white/10 bg-night/70 p-5 shadow-lift backdrop-blur-xl sm:p-8">
      <div><h2 className="text-2xl font-black">קביעת שיחת התאמה</h2><p className="mt-1 text-sm text-white/65">אחזור אליך בוואצאפ לקביעת מועד שנוח לך.</p></div>
      <label className="grid gap-1.5 text-sm font-bold">שם מלא<input className="field" name="name" autoComplete="name" maxLength={80} required placeholder="איך קוראים לך?" value={f.name} onChange={set('name')} /></label>
      <div className="grid gap-3.5 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-bold">נייד<input className="field" name="phone" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" style={{ textAlign: 'right' }} maxLength={20} required placeholder="050-0000000" value={f.phone} onChange={set('phone')} /></label>
        <label className="grid gap-1.5 text-sm font-bold">אימייל<input className="field" name="email" type="email" inputMode="email" autoComplete="email" dir="ltr" style={{ textAlign: 'right' }} maxLength={120} required placeholder="name@example.com" value={f.email} onChange={set('email')} /></label>
      </div>
      <label className="grid gap-1.5 text-sm font-bold">העסק שלך<input className="field" name="business" autoComplete="organization" maxLength={100} required placeholder="שם העסק או התחום" value={f.business} onChange={set('business')} /></label>
      <label className="grid gap-1.5 text-sm font-bold">איך נוח לך ללמוד?<select className="field" name="mode" value={f.mode} onChange={set('mode')}>{MODES.map(([v, l]) => <option key={v} value={v} className="bg-night text-white">{l}</option>)}</select></label>
      <label className="grid gap-1.5 text-sm font-bold">מה לוקח לך הכי הרבה זמן היום?<textarea className="field min-h-[96px]" name="pain" maxLength={600} placeholder="למשל: מענה ללקוחות בוואצאפ, מעקב אחרי לידים, הצעות מחיר" value={f.pain} onChange={set('pain')} /></label>
      <input className="hidden" name="_hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f._hp} onChange={set('_hp')} />
      <button type="submit" disabled={state.busy} className="btn-cta mt-1 disabled:opacity-60">{state.busy ? <Loader2 className="animate-spin" size={19} /> : <Send size={19} strokeWidth={STROKE} />}לקביעת שיחת התאמה</button>
      <div role="status" aria-live="polite">
        {state.err && <p className="flex items-center gap-2 rounded-2xl bg-red-500/20 p-3 font-bold text-red-100"><AlertCircle size={19} strokeWidth={STROKE} className="shrink-0" />{state.err}</p>}
      </div>
      <p className="text-xs text-white/55">אחזור אליך בוואצאפ ובמייל לגבי השיחה והסדנה. אפשר להסיר בכל רגע. <a href="/privacy.html" className="underline hover:text-white">מדיניות פרטיות</a></p>
    </form>
  );
}

function Hero() {
  const reduce = useReducedMotion();
  const call = ['עוברים על השבוע שלך ומוצאים איפה הולך הזמן', 'בוחרים את התפקיד שיחזיר לך הכי הרבה שעות', 'בודקים יחד אם הסדנה מתאימה לך ומה המסלול הנכון', 'מקבלים את המחיר ואת מועדי המחזור הקרוב'];
  return (
    <section id="top" className="relative overflow-hidden px-5 pb-20 pt-28 text-white sm:pt-36">
      <div className="grid-bg pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute -top-40 start-1/4 h-[560px] w-[560px] rounded-full bg-aqua/10 blur-[130px]" />
      <div className="pointer-events-none absolute -bottom-40 end-0 h-[460px] w-[460px] rounded-full bg-brand-500/25 blur-[130px]" />
      <div className="relative mx-auto grid max-w-6xl items-start gap-12 lg:grid-cols-[1fr_1fr]">
        <HeroText
          tag="שיחת התאמה · 20 דקות"
          l1="בוא נבחר יחד"
          l2="את סוכן ה-AI הראשון שלך"
          lines={['שיחה קצרה איתי בזום או בטלפון על העסק שלך.', 'בסופה תדע מה העובד הראשון שלך עושה ואיך מתחילים.']}
          ctas={<>
            <a href={WA} target="_blank" rel="noopener" className="btn bg-[#25d366] text-white shadow-lg shadow-black/30 hover:bg-[#1fb957]"><WhatsAppIcon size={20} />שאלה קצרה בוואצאפ</a>
            <a href="/sadna/" className="btn-line">מה עושים בסדנה<ArrowLeft size={18} strokeWidth={STROKE} /></a>
          </>}
        >
          <div className="card-glass mt-8 max-w-xl p-6">
            <p className="text-lg font-black">מה עושים בשיחה</p>
            <ul className="mt-3 grid gap-2.5">{call.map((t) => <li key={t} className="flex items-center gap-2.5 text-white/80"><CheckCircle2 size={18} strokeWidth={STROKE} className="shrink-0 text-aqua" />{t}</li>)}</ul>
          </div>
          <p className="mt-5 max-w-xl text-white/60">גם אם תבחר מסלול אחר, יוצאים מהשיחה עם המלצה מעשית לעסק שלך.</p>
        </HeroText>
        <motion.div initial={reduce ? false : { opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.2, ease: [0.22, 1, 0.36, 1] }} className="relative">
          <div className="absolute -inset-6 -z-10 rounded-[3rem] bg-gradient-to-br from-brand-500/30 via-transparent to-aqua/20 blur-2xl" />
          <FitForm />
        </motion.div>
      </div>
    </section>
  );
}

export default function HatamaApp() {
  useEffect(() => bindPrepositions(document.getElementById('root')), []);
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[100] focus:rounded-xl focus:bg-aqua focus:px-4 focus:py-2 focus:font-bold focus:text-night">דלגו לתוכן הראשי</a>
      <Header nav={NAV} cta={{ href: '#form', label: 'לקביעת שיחה', icon: CalendarDays }} />
      <main id="main">
        <Hero />
        <Steps eyebrow="מה קורה אחרי" title={<>שלושה צעדים <span className="text-aqua">ואתה בקבוצה</span></>} steps={[
          ['אני חוזר אליך בוואצאפ', 'קובעים יחד מועד לשיחה של 20 דקות בזום או בטלפון.'],
          ['מדברים על העסק שלך', 'בוחרים את העובד הראשון ובודקים שהסדנה מתאימה לך.'],
          ['שומרים מקום', 'מקבלים את מועדי המחזור ומצטרפים לקבוצה.'],
        ]} />
        <section className="px-5 pb-16">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-3 text-center">
            <a href="tel:0542012000" className="btn-ghost"><Phone size={19} strokeWidth={STROKE} /><span dir="ltr">054-2012000</span></a>
            <a href="/sadna/#program" className="btn-line">5 המפגשים של הסדנה<ArrowLeft size={18} strokeWidth={STROKE} /></a>
          </div>
        </section>
      </main>
      <Wordmark />
      <Footer links={[['/sadna/', 'על הסדנה'], ['/webinar/', 'הוובינר']]} />
      <Floating />
    </>
  );
}
