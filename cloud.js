// Sesión con Google y sincronización de datos con Firestore.
import { firebaseConfig } from './config.js';

const V = '11.0.2';
const BASE = `https://www.gstatic.com/firebasejs/${V}`;
let A, F, auth, db, ref = null, unsub = null, timer = null, last = '', pending = null;

export const configured = !!firebaseConfig.apiKey && !firebaseConfig.apiKey.startsWith('PEGA');

const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

export async function init({ onUser, onRemote, onError }) {
  if (!configured) { onUser(null, 'noconfig'); return; }
  try {
    const [appMod, authMod, fsMod] = await Promise.all([
      import(`${BASE}/firebase-app.js`),
      import(`${BASE}/firebase-auth.js`),
      import(`${BASE}/firebase-firestore.js`)
    ]);
    A = authMod; F = fsMod;
    const app = appMod.initializeApp(firebaseConfig);
    auth = A.initializeAuth(app, {
      persistence: [A.indexedDBLocalPersistence, A.browserLocalPersistence],
      popupRedirectResolver: A.browserPopupRedirectResolver
    });
    db = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) });
    A.getRedirectResult(auth).catch(e => onError(e));
    A.onAuthStateChanged(auth, u => {
      if (unsub) { unsub(); unsub = null; }
      ref = null; last = '';
      if (!u) { onUser(null, 'out'); return; }
      const r = F.doc(db, 'users', u.uid);
      let first = true;
      unsub = F.onSnapshot(r, { includeMetadataChanges: false }, snap => {
        if (snap.metadata.hasPendingWrites) return;
        if (first && !snap.exists() && snap.metadata.fromCache) return; // esperar al servidor
        const d = snap.exists() ? snap.data().data : null;
        if (first) {
          first = false; ref = r; last = d || '';
          let parsed = null; try { parsed = d ? JSON.parse(d) : null; } catch (e) {}
          onUser(u, 'in', parsed);
          return;
        }
        if (d && d !== last) {
          last = d;
          try { onRemote(JSON.parse(d)); } catch (e) {}
        }
      }, e => onError(e));
    });
  } catch (e) { onError(e); onUser(null, 'out'); }
}

export function signIn() {
  const p = new A.GoogleAuthProvider();
  p.setCustomParameters({ prompt: 'select_account' });
  if (standalone()) return A.signInWithRedirect(auth, p);
  return A.signInWithPopup(auth, p).catch(e => {
    if (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment') return A.signInWithRedirect(auth, p);
    if (e.code === 'auth/popup-closed-by-user' || e.code === 'auth/cancelled-popup-request') return;
    throw e;
  });
}

export async function signOut() { await flush(); return A.signOut(auth); }

const write = () => {
  if (!ref || pending === null) return Promise.resolve();
  const s = pending; pending = null;
  if (s === last) return Promise.resolve();
  last = s;
  return F.setDoc(ref, { data: s, updated: F.serverTimestamp(), v: 1 }).catch(e => console.error('No se pudo guardar', e));
};

export function push(state) {
  if (!ref) return;
  pending = JSON.stringify(state);
  clearTimeout(timer);
  timer = setTimeout(write, 700);
}

export function flush() { clearTimeout(timer); return write(); }

addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
addEventListener('pagehide', () => flush());
