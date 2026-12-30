// החשבון האישי: כניסה, שמירת ההתקדמות בשרת והמשך מכל מכשיר.
// מסכי המערכת עובדים מול store.js ו-session.js בלבד. הקובץ הזה מעתיק את ההתקדמות לחשבון ובחזרה.
import { getState, replaceState, reset, onChange } from './store.js';
import { mergeState } from './merge.js';
import { hold, pending, forgetDevices } from './otp.js';
import { REG_KEY, read, write, getReg, patchReg, same, signIn, signOut, loadDraft, saveDraft, onDraft } from './session.js';

export const VERSION = '30.12.2026'; // נוסח מדיניות הפרטיות שמוצג בפתיחת החשבון
const SYNC_KEY = 'atzmaon.sync'; // { at: מועד השינוי האחרון, dirty: מחכה לשמירה, synced: כבר נשמר פעם, base: הגרסה בשרת שממנה ממשיכים }
const EMAIL_KEY = 'atzmaon.email';
let backend = null;
let user = null;
let timer = 0;
let pushing = Promise.resolve();
let status = 'saved';
let lastPull = 0;
let leaving = false; // יציאה או מחיקה שהמשתמש ביקש
const watchers = new Set();
const tell = () => watchers.forEach((fn) => fn());
const fail = (code) => Object.assign(new Error(code), { code });

export const currentUser = () => user;
export const linked = () => !!user && getReg()?.uid === user.uid;
export const idToken = async () => (linked() && backend ? backend.idToken() : '');
export const renamed = (firstName) => { patchReg({ firstName }); changed(); };
export const saveStatus = () => status;
export const onAccount = (fn) => watchers.add(fn);
let refreshed = () => {};
export const onRefresh = (fn) => { refreshed = fn; }; // ההתקדמות הוחלפה בגרסה ממכשיר אחר

const sync = () => read(SYNC_KEY) || {};
const setSync = (p) => write(SYNC_KEY, { ...sync(), ...p });
const need = () => { if (!backend) throw fail('network'); return backend; };

// ===== שמירה =====
const size = (s) => new Blob([s]).size;
function pack() {
  const st = getState();
  let state = JSON.stringify(st);
  if (size(state) > 800000) state = JSON.stringify({ ...st, chat: [] }); // מסמך ב-Firestore מוגבל ל-1MB
  const { pid, who = [], firstName = '', city = '' } = getReg();
  return { email: user.email, reg: { pid, who, firstName, city }, state, draft: JSON.stringify(loadDraft()), finished: !!st.profile, updatedAt: sync().at, terms: VERSION };
}
function changed() {
  const reg = getReg();
  if (!reg?.uid && !reg?.again) return;
  setSync({ at: new Date().toISOString(), dirty: true }); // נרשם גם בלי חיבור, ונשמר בחשבון כשהחיבור חוזר
  if (!linked()) return;
  status = 'saving'; tell();
  clearTimeout(timer);
  timer = setTimeout(push, 1200);
}
function push() {
  clearTimeout(timer);
  pushing = pushing.then(async () => {
    if (!linked() || !sync().dirty || codeNeeded) return;
    try {
      const d = await backend.load();
      if (!d && sync().synced) { await dropped(); return; }
      if (d && d.updatedAt !== sync().base) { combine(d); refreshed(); }
      const { at, synced } = sync();
      await backend.saveDoc(pack(), !synced);
      setSync(sync().at === at ? { dirty: false, synced: true, base: at } : { synced: true, base: at });
      status = sync().dirty ? 'saving' : 'saved';
    } catch (e) {
      if (e.code === 'not-found') { await dropped(); return; }
      if (e.code === 'code') { askCode(); status = 'error'; tell(); expired(); return; }
      console.warn('account save', e.code || e.message);
      status = 'error';
      clearTimeout(timer); timer = setTimeout(push, 15000);
    }
    tell();
  });
  return pushing;
}
// החשבון נמחק ממכשיר אחר: מנתקים ולא יוצרים אותו מחדש
async function dropped() {
  patchReg({ uid: undefined, email: undefined }); write(SYNC_KEY, null);
  await backend.signOut().catch(() => {});
  user = null; status = 'saved'; tell();
}

// הכניסה הסתיימה. קורה גם במכשיר שבו נפתח החשבון, אחרי הכניסה הראשונה בקישור מהמייל: גוגל מאמתת את האימייל ומנתקת כניסות קודמות.
// ההתקדמות ממשיכה להירשם במכשיר, ונשמרת בחשבון אחרי כניסה חוזרת.
let expired = () => {};
export const onExpired = (fn) => { expired = fn; };
function sessionEnded() { patchReg({ uid: undefined, again: true }); clearTimeout(timer); status = 'saved'; expired(); }

// ===== קוד חד פעמי לנייד =====
// השרת ביקש לאמת את המכשיר הזה. עד האימות ההתקדמות נשמרת במכשיר בלבד
let codeNeeded = false;
export const needsCode = () => codeNeeded;
function askCode(joining = false) { codeNeeded = true; if (!pending('login')) hold({ kind: 'login', joining }); }
export const openCode = () => pending('login') || hold({ kind: 'login', joining: false });
export const sendCode = () => need().sendCode();
export async function finishCode() {
  const { joining } = openCode();
  codeNeeded = false;
  hold(null);
  if (!linked()) return attach(user, joining);
  if (await pull()) refreshed();
  tell();
  return true;
}
export async function cancelCode() { codeNeeded = false; hold(null); await need().signOut(); user = null; tell(); }

// ===== משיכה =====
function adopt(d) {
  signIn({ ...d.reg, uid: user.uid, email: user.email, again: undefined, local: undefined });
  replaceState(JSON.parse(d.state));
  saveDraft(JSON.parse(d.draft), { silent: true });
  setSync({ at: d.updatedAt, dirty: false, synced: true, base: d.updatedAt });
}
// שני הצדדים התקדמו: ממזגים כדי שאף שינוי לא יאבד
function combine(d) {
  const mine = getState();
  const theirs = JSON.parse(d.state);
  const newer = (sync().at || '') > d.updatedAt;
  const out = newer ? mergeState(mine, theirs) : mergeState(theirs, mine);
  replaceState(out);
  if (out.profile) saveDraft(null, { silent: true }); else if (!newer && JSON.parse(d.draft)) saveDraft(JSON.parse(d.draft), { silent: true });
  setSync({ at: new Date().toISOString(), dirty: true, synced: true, base: d.updatedAt });
}
// true כשההתקדמות במכשיר הוחלפה
async function pull() {
  lastPull = Date.now();
  const d = await backend.load();
  const s = sync();
  if (!d) { if (s.synced) await dropped(); else push(); return false; }
  if (s.dirty) { const moved = d.updatedAt !== s.base; if (moved) combine(d); push(); return moved; }
  if (s.at === d.updatedAt) return false;
  adopt(d);
  return true;
}

// ===== פתיחת המערכת =====
export async function startAccount() {
  onChange(changed);
  onDraft(changed);
  try {
    const { connect } = await import('./backend-firebase.js');
    let first;
    const known = new Promise((r) => { first = r; });
    const b = await connect((u) => {
      const ended = backend && user && !u && getReg()?.uid === user.uid && !leaving;
      user = u; first();
      if (ended) sessionEnded();
      tell();
    });
    await known;
    const reg = getReg();
    const midCode = !!user && !!pending('login'); // הדף נטען מחדש באמצע הזנת הקוד
    if (user && reg && reg.uid !== user.uid && !midCode) { await b.signOut(); user = null; } // נרשם כאן משתתף אחר
    if (!user && reg?.uid) sessionEnded();
    backend = b;
    if (midCode && reg?.uid !== user.uid) codeNeeded = true;
    else if (user && !reg) { const d = await b.load(); if (d) { adopt(d); refreshed(); } else { await b.signOut(); user = null; } }
    else if (user && await pull()) refreshed();
  } catch (e) { if (e.code === 'code') askCode(); else console.warn('account', e.code || e.message); }
  document.addEventListener('visibilitychange', async () => {
    if (!linked()) return;
    if (document.visibilityState === 'hidden') { push(); return; }
    if (sync().dirty || Date.now() - lastPull < 15000) return;
    try { if (await pull()) refreshed(); } catch { /* בלי חיבור: ממשיכים מהמכשיר */ }
  });
  window.addEventListener('online', push);
  // משתתף אחר נרשם או יצא בלשונית אחרת: טוענים מחדש כדי לא לערבב בין מסלולים
  window.addEventListener('storage', (e) => { if (e.key === REG_KEY && JSON.parse(e.oldValue || '{}').pid !== JSON.parse(e.newValue || '{}').pid) location.reload(); });
  tell();
}

// ===== כניסה ופתיחת חשבון =====
// joining: מגיעים מההרשמה, ולכן חשבון של משתתף אחר לא מחליף את מי שנרשם עכשיו
async function attach(u, joining) {
  user = u;
  const reg = getReg();
  let d;
  try { d = await backend.load(); } catch (e) { if (e.code === 'code') { askCode(joining); tell(); throw e; } await backend.signOut(); user = null; throw fail('network'); }
  if (!d && !reg) { await backend.discard(); user = null; throw fail('noreg'); }
  if (d && joining && reg && !same(d.reg, reg)) { await backend.signOut(); user = null; throw fail('other'); }
  const mine = reg && same(d?.reg || reg, reg);
  const s = sync();
  const unsaved = mine && (reg.again ? s.dirty : !!(getState().profile || loadDraft())); // במכשיר יש התקדמות שעוד לא נשמרה
  if (d && !unsaved) { adopt(d); tell(); return true; }
  patchReg({ uid: u.uid, email: u.email, again: undefined, local: undefined });
  if (d) { if (d.updatedAt !== s.base) combine(d); setSync({ dirty: true, synced: true }); } else write(SYNC_KEY, { at: new Date().toISOString(), dirty: true });
  await push();
  tell();
  return !!d;
}
export const withGoogle = async (joining) => attach(await need().google(), joining);
export const createWithEmail = async (email) => attach(await need().create(email), true);
export async function sendLink(email) { await need().sendLink(email); write(EMAIL_KEY, email); }
export const linkEmail = () => read(EMAIL_KEY) || '';
export const isEnterLink = () => !!backend && backend.isLink();
export const enterByLink = async (email) => attach(await need().finishLink(email), false);

function clear() { signOut(); write(SYNC_KEY, null); write(EMAIL_KEY, null); user = null; status = 'saved'; reset(); tell(); }
export async function leave() {
  await push();
  if (sync().dirty) throw fail('network'); // יוצאים רק אחרי שהכול שמור
  leaving = true;
  try { await need().signOut(); clear(); } finally { leaving = false; }
}
export async function removeAccount() { clearTimeout(timer); await pushing; leaving = true; try { await need().remove(); clear(); forgetDevices(); } finally { leaving = false; } }
