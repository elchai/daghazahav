// שליחת ליד ל-CRAZY CRM (הטננט של אלחי). אותו endpoint ואותו מבנה גוף כמו בדפים הקודמים.
export const LEAD_URL = 'https://us-central1-crazy-crm.cloudfunctions.net/submitLandingLead';
export const ADS_LEAD = 'AW-1038551960/lKm_CN30uswaEJiXnO8D';
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const validPhone = (p) => /^05\d{8}$/.test(String(p).replace(/\D/g, '').replace(/^972/, '0'));
export const validEmail = (e) => EMAIL_RE.test(String(e).trim());

export function utmParams() {
  const qs = new URLSearchParams(location.search), utm = {};
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid'].forEach((k) => { if (qs.get(k)) utm[k] = qs.get(k); });
  return utm;
}

export async function postLead(body) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 15000);
  try {
    const r = await fetch(LEAD_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, ...utmParams() }), signal: ctrl.signal });
    if (!r.ok) throw new Error(`lead ${r.status}`);
  } finally { clearTimeout(t); }
}

let tracked = false;
export function trackLead(source, fbEvents) {
  if (tracked) return;
  tracked = true;
  try { window.gtag('event', 'generate_lead', { send_to: ['G-4LJ0HYEW9L'], source }); window.gtag('event', 'conversion', { send_to: ADS_LEAD }); } catch { /* ignore */ }
  try { fbEvents.forEach(([ev, data]) => (data ? window.fbq('track', ev, data) : window.fbq('track', ev))); } catch { /* ignore */ }
}

export const ERR_MSG = 'משהו נתקע בדרך. נסו שוב בעוד רגע או כתבו לי בוואצאפ 054-2012000.';
