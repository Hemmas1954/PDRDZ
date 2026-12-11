(function () {
  'use strict';

  const CFG_KEY = 'apdz_mob_cfg_v1';
  const PASS_KEY = 'apdz_mob_pass_v1';
  const CACHE_KEY = 'apdz_mob_cache_v1';
  const LANG_KEY = 'apdz_mob_lang_v1';

  const LRI = '\u2066';
  const PDI = '\u2069';

  const STATE = {
    lang: 'ar',
    tab: 'pulse', // 'pulse' | 'stock' | 'ship' | 'debts' | 'finance'
    query: '',
    stockFilter: 'all', // 'all' | 'out' | 'low' | 'ok' | 'dead'
    stockCat: '',
    shipStatus: 'all', // 'all' | 'pending' | 'shipped' | 'delivered' | 'returned'
    shipWilaya: '',
    debtMode: 'cust', // 'cust' | 'sup'
    debtOnlyOpen: true,
    finRange: 'month', // 'today' | 'd7' | 'month' | 'all'
    privacy: false,
    syncing: false,
    offlineCached: false,
    passphrase: '',
    cfg: { u: '', k: '', v: '', remember: true },
    snap: null
  };

  function L(ar, fr) {
    return STATE.lang === 'fr' ? fr : ar;
  }

  function esc(v) {
    return String(v === null || v === undefined ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function arFold(input) {
    if (input === null || input === undefined) return '';
    let s = String(input);
    s = s.replace(/[\u200E\u200F\u202A-\u202E\u2066-\u2069]/g, '');
    s = s.replace(/[\u064B-\u065F\u0670\u0640]/g, '');
    s = s
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/[ىي]/g, 'ي')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/ک/g, 'ك')
      .replace(/ی/g, 'ي');
    s = s.replace(/(^|\s)ال(?=[\u0621-\u064A]{2,})/g, '$1');
    s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    return s.toLowerCase().replace(/\s+/g, ' ').trim();
  }

  function dn(input) {
    if (input === null || input === undefined) return '';
    const raw = String(input).replace(/[\u2066\u2069]/g, '');
    if (!raw) return '';
    if (!/[\u0600-\u06FF]/.test(raw)) {
      return /[A-Za-z0-9]/.test(raw) ? `${LRI}${raw}${PDI}` : raw;
    }
    return raw.replace(
      /[A-Za-z0-9\u00C0-\u024F](?:[A-Za-z0-9\u00C0-\u024F./+\-_#:×%]*|\s+(?=[A-Za-z0-9\u00C0-\u024F])|\s*\([A-Za-z0-9\u00C0-\u024F./+\-_#:×% ]+\))*/g,
      (m) => `${LRI}${m}${PDI}`
    );
  }

  function fmtNum(v) {
    return Math.round(Number(v) || 0).toLocaleString('en-US').replace(/,/g, '\u00A0');
  }

  function fmtDA(v) {
    const unit = L('دج', 'DA');
    return `<span class="m-da sens"><span class="num">${fmtNum(v)}</span><span class="m-cur">${esc(unit)}</span></span>`;
  }

  function fmtDAText(v) {
    return `${LRI}${fmtNum(v)}${PDI} ${L('دج', 'DA')}`;
  }

  function initialsOf(name, fallback = 'CO') {
    const words = String(name || '').replace(/[\u2066\u2069]/g, '').trim().split(/\s+/).filter(Boolean);
    if (!words.length) return fallback;
    if (words.length === 1) {
      return /[\u0600-\u06FF]/.test(words[0]) ? words[0][0] : words[0].slice(0, 2).toUpperCase();
    }
    const a = words[0][0] || '';
    const b = words[1][0] || '';
    return /[\u0600-\u06FF]/.test(a + b) ? `${a} ${b}` : `${a}${b}`.toUpperCase();
  }

  const ICONS = {
    sale: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>',
    pay: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/></svg>',
    pur: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>',
    agr: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
    trend: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>',
    truck: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="15" height="13" rx="2"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>',
    wallet: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>',
    shield: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>',
    eye: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>',
    bell: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/><circle cx="19" cy="5" r="2.2" fill="currentColor" stroke="none"/></svg>'
  };

  function fmtDT(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso).slice(0, 16);
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  }

  function toast(msg) {
    const el = document.getElementById('m-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.add('hidden'), 2600);
  }

  // --- Dictionaries & Labels from Snapshot ---
  function wilayaLabel(code) {
    const c = String(code || '').padStart(2, '0');
    const list = (STATE.snap && STATE.snap.wilayas) || [];
    const hit = list.find((w) => w.c === c);
    return hit ? (STATE.lang === 'fr' ? `${hit.c} - ${hit.fr}` : `${LRI}${hit.c}${PDI} - ${hit.ar}`) : (code || '—');
  }

  function carrierLabel(id) {
    const list = (STATE.snap && STATE.snap.carriers) || [];
    const hit = list.find((c) => c.id === id);
    return hit ? (STATE.lang === 'fr' ? hit.fr : hit.ar) : (id || '—');
  }

  function catLabel(cat) {
    if (!cat || cat === '__other__') return L('أخرى', 'Autres');
    const list = (STATE.snap && STATE.snap.categories) || [];
    const hit = list.find((c) => c.id === cat);
    return hit ? (STATE.lang === 'fr' ? hit.fr : hit.ar) : cat;
  }

  function unitLabel(u) {
    if (STATE.lang === 'ar') return u || 'قطعة';
    const map = { 'قطعة': 'Pièce', 'طقم': 'Kit', 'علبة': 'Boîte', 'دلو': 'Bidon', 'متر': 'Mètre', 'لتر': 'Litre' };
    return map[u] || u || 'Pièce';
  }

  function shipStatusMeta(st) {
    return {
      pending: ['b-amber', L('قيد التجهيز', 'En préparation')],
      shipped: ['b-blue', L('في الطريق', 'Expédiée')],
      delivered: ['b-green', L('تم التسليم', 'Livrée')],
      returned: ['b-red', L('مرتجع شحن', 'Retournée')]
    }[st] || ['b-navy', st || '—'];
  }

  // --- Crypto (PBKDF2-SHA256 + Gzip + AES-256-GCM) ---
  function u8ToB64(u8) {
    let bin = '';
    const CHUNK = 0x8000;
    for (let i = 0; i < u8.length; i += CHUNK) {
      bin += String.fromCharCode.apply(null, u8.subarray(i, i + CHUNK));
    }
    return btoa(bin);
  }

  function b64ToU8(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
    return out;
  }

  async function compressBytes(u8) {
    if (typeof CompressionStream !== 'function') return { bytes: u8, cmp: 'none' };
    try {
      const cs = new CompressionStream('gzip');
      const w = cs.writable.getWriter();
      w.write(u8);
      w.close();
      const ab = await new Response(cs.readable).arrayBuffer();
      return { bytes: new Uint8Array(ab), cmp: 'gzip' };
    } catch {
      return { bytes: u8, cmp: 'none' };
    }
  }

  async function encryptEnvelope(obj, passphrase) {
    if (!passphrase || String(passphrase).length < 4) {
      throw new Error(L('أدخل كلمة سر التشفير أولاً', 'Mot de passe de chiffrement requis'));
    }
    const rawU8 = new TextEncoder().encode(JSON.stringify(obj));
    const { bytes: payloadU8, cmp } = await compressBytes(rawU8);
    const iter = 120000;
    const salt = new Uint8Array(16);
    const iv = new Uint8Array(12);
    crypto.getRandomValues(salt);
    crypto.getRandomValues(iv);
    const baseKey = await crypto.subtle.importKey('raw', new TextEncoder().encode(String(passphrase)), { name: 'PBKDF2' }, false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: iter, hash: 'SHA-256' }, baseKey, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
    const ctAb = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, payloadU8);
    return {
      v: 1,
      alg: 'PBKDF2-SHA256/AES-256-GCM',
      cmp,
      iter,
      salt: u8ToB64(salt),
      iv: u8ToB64(iv),
      ct: u8ToB64(new Uint8Array(ctAb))
    };
  }

  function fromB64Url(s) {
    const pad = s.length % 4 === 0 ? '' : '='.repeat(4 - (s.length % 4));
    const u8 = b64ToU8(s.replace(/-/g, '+').replace(/_/g, '/') + pad);
    return new TextDecoder().decode(u8);
  }

  async function decompressBytes(u8, cmp) {
    if (cmp !== 'gzip' || typeof DecompressionStream !== 'function') return u8;
    const ds = new DecompressionStream('gzip');
    const w = ds.writable.getWriter();
    w.write(u8);
    w.close();
    const ab = await new Response(ds.readable).arrayBuffer();
    return new Uint8Array(ab);
  }

  async function decryptEnvelope(env, passphrase) {
    if (!env || env.v !== 1 || !env.salt || !env.iv || !env.ct) {
      throw new Error(L('صيغة اللقطة المشفرة غير صالحة', 'Format chiffré invalide'));
    }
    const baseKey = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(String(passphrase || '')),
      { name: 'PBKDF2' },
      false,
      ['deriveKey']
    );
    const key = await crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: b64ToU8(env.salt), iterations: Number(env.iter) || 120000, hash: 'SHA-256' },
      baseKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['decrypt']
    );
    const ptAb = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64ToU8(env.iv) }, key, b64ToU8(env.ct));
    const plainU8 = await decompressBytes(new Uint8Array(ptAb), env.cmp || 'none');
    return JSON.parse(new TextDecoder().decode(plainU8));
  }

  // --- Config & Cloud Fetch ---
  function loadStoredState() {
    try {
      const l = localStorage.getItem(LANG_KEY);
      if (l === 'fr' || l === 'ar') STATE.lang = l;
      const cfg = JSON.parse(localStorage.getItem(CFG_KEY) || '{}');
      if (cfg && typeof cfg === 'object') {
        STATE.cfg.u = String(cfg.u || '').replace(/\/+$/, '');
        STATE.cfg.k = String(cfg.k || '');
        STATE.cfg.v = String(cfg.v || '');
        STATE.cfg.remember = cfg.remember !== false;
      }
      const savedPass = localStorage.getItem(PASS_KEY) || '';
      if (savedPass) STATE.passphrase = savedPass;
    } catch {}

    // Parse pairing hash #c=...
    if (window.location.hash && window.location.hash.startsWith('#c=')) {
      try {
        const parsed = JSON.parse(fromB64Url(window.location.hash.slice(3)));
        if (parsed && parsed.u && parsed.k && parsed.v) {
          STATE.cfg.u = String(parsed.u).replace(/\/+$/, '');
          STATE.cfg.k = String(parsed.k);
          STATE.cfg.v = String(parsed.v);
          saveCfg();
        }
      } catch {}
    }
  }

  function saveCfg() {
    try {
      localStorage.setItem(CFG_KEY, JSON.stringify(STATE.cfg));
      if (STATE.cfg.remember && STATE.passphrase) localStorage.setItem(PASS_KEY, STATE.passphrase);
      else localStorage.removeItem(PASS_KEY);
    } catch {}
  }

  function cacheEncryptedEnvelope(row) {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(row)); } catch {}
  }

  function loadCachedEnvelope() {
    try { return JSON.parse(localStorage.getItem(CACHE_KEY) || 'null'); } catch { return null; }
  }

  async function pullAndDecrypt({ silentError = false } = {}) {
    const { u, k, v } = STATE.cfg;
    const pass = STATE.passphrase;
    if (!u || !k || !v || !pass) throw new Error(L('أكمل بيانات الربط وكلمة السر', 'Paramètres et mot de passe requis'));

    STATE.syncing = true;
    syncHeaderChrome();
    try {
      const endpoint = `${u}/rest/v1/autoparts_snapshots?vault_id=eq.${encodeURIComponent(v)}&select=payload,updated_at,hash`;
      const res = await fetch(endpoint, { headers: { apikey: k, Authorization: `Bearer ${k}` }, cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const rows = await res.json();
      if (!Array.isArray(rows) || !rows.length || !rows[0].payload) {
        throw new Error(L('لا توجد لقطة مرفوعة بعد لهذا المخزن', 'Aucun instantané trouvé pour ce Vault'));
      }
      const row = rows[0];
      const snap = await decryptEnvelope(row.payload, pass);
      STATE.snap = snap;
      STATE.offlineCached = false;
      cacheEncryptedEnvelope(row);
      saveCfg();
      if (window.QT_MOB_OPS && typeof window.QT_MOB_OPS.syncWithCloud === 'function') {
        await window.QT_MOB_OPS.syncWithCloud(snap, { silent: silentError });
      }
      return snap;
    } catch (err) {
      const isBadPass = err && (err.name === 'OperationError' || /decrypt/i.test(err.message || ''));
      if (isBadPass) {
        throw new Error(L('كلمة سر التشفير غير صحيحة', 'Mot de passe de chiffrement incorrect'));
      }
      const cached = loadCachedEnvelope();
      if (cached && cached.payload) {
        try {
          const snap = await decryptEnvelope(cached.payload, pass);
          STATE.snap = snap;
          STATE.offlineCached = true;
          if (!silentError) toast(L('تم تحميل آخر نسخة محفوظة محلياً', 'Dernier aperçu hors-ligne chargé'));
          return snap;
        } catch {}
      }
      throw err;
    } finally {
      STATE.syncing = false;
      syncHeaderChrome();
    }
  }

  // --- Bottom Sheet Details ---
  function openSheet(title, html, onOpen) {
    const bg = document.getElementById('m-sheet');
    document.getElementById('m-sheet-title').textContent = title;
    document.getElementById('m-sheet-body').innerHTML = html;
    bg.classList.remove('hidden');
    if (typeof onOpen === 'function') onOpen();
  }

  function closeSheet() {
    document.getElementById('m-sheet').classList.add('hidden');
  }

  function openProductSheet(p) {
    if (!p) return;
    const profitUnit = (Number(p.mech) || Number(p.sell)) - (Number(p.buy) || 0);
    const margin = p.buy > 0 ? Math.round((profitUnit / p.buy) * 100) : 0;
    const cartons = p.pack > 0 ? Math.floor(p.qty / p.pack) : 0;
    openSheet(dn(p.name), `
      <div class="m-kv">
        <div class="m-kv-row"><span>${esc(L('المرجع / العلامة', 'Réf / Marque'))}</span><strong><span class="num">${esc(p.ref || '—')}</span> ${p.brand ? `· ${esc(p.brand)}` : ''}</strong></div>
        <div class="m-kv-row"><span>${esc(L('التصنيف', 'Catégorie'))}</span><strong>${esc(catLabel(p.cat))}</strong></div>
        <div class="m-kv-row"><span>${esc(L('المتوفر بالمخزن', 'Stock disponible'))}</span><span class="m-badge ${p.qty <= 0 ? 'b-red' : p.qty <= p.min ? 'b-amber' : 'b-green'} num">${p.qty} ${esc(unitLabel(p.unit))}${cartons ? ` (${cartons} ${esc(L('كرتون', 'cart.'))})` : ''}</span></div>
        <div class="m-kv-row"><span>${esc(L('الرف / الموقع', 'Emplacement'))}</span><strong class="num">${esc(p.loc || '—')}</strong></div>
        <div class="m-kv-row"><span>${esc(L('سعر الشراء', 'Coût d\'achat'))}</span><strong>${fmtDA(p.buy)}</strong></div>
        <div class="m-kv-row"><span>${esc(L('سعر الجملة / الورشة', 'Tarif Gros / Atelier'))}</span><strong style="color:var(--orange-700);">${fmtDA(p.mech || p.sell)}</strong></div>
        <div class="m-kv-row"><span>${esc(L('سعر التجزئة', 'Prix Détail'))}</span><strong>${fmtDA(p.sell)}</strong></div>
        <div class="m-kv-row"><span>${esc(L('الهامش (جملة)', 'Marge (Gros)'))}</span><strong style="color:${profitUnit >= 0 ? 'var(--green)' : 'var(--red)'};">${fmtDA(profitUnit)} (<span class="num">${margin}%</span>)</strong></div>
        ${p.equiv ? `<div class="m-kv-row"><span>${esc(L('المراجع المعادلة', 'Équivalences'))}</span><span class="num" style="font-size:12px;">${esc(p.equiv)}</span></div>` : ''}
        ${p.bar ? `<div class="m-kv-row"><span>${esc(L('الباركود', 'Code-barres'))}</span><span class="num">${esc(p.bar)}</span></div>` : ''}
      </div>
      ${
        p.vehs && p.vehs.length
          ? `<div style="margin-top:6px;">
               <div style="font-size:12px;font-weight:700;color:var(--muted);margin-bottom:6px;">${esc(L('السيارات المتوافقة', 'Véhicules compatibles'))}</div>
               <div style="display:flex;flex-wrap:wrap;gap:5px;">${p.vehs.map((v) => `<span class="m-badge b-navy">${esc(dn(v))}</span>`).join('')}</div>
             </div>`
          : ''
      }
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;padding-top:10px;border-top:1px dashed var(--border);">
        <button type="button" class="m-btn m-btn-accent m-btn-sm" style="flex:1;" id="ms-p-sale">+ ${esc(L('بيع القطعة', 'Vendre'))}</button>
        <button type="button" class="m-btn m-btn-primary m-btn-sm" style="flex:1;" id="ms-p-pur">+ ${esc(L('شراء / تزويد', 'Acheter'))}</button>
        <button type="button" class="m-btn m-btn-sec m-btn-sm" id="ms-p-dem">+ ${esc(L('طلب ناقص', 'Demande'))}</button>
      </div>
    `, () => {
      const ops = window.QT_MOB_OPS;
      if (!ops) return;
      document.getElementById('ms-p-sale').onclick = () => ops.openOpComposer('sale', { product: p });
      document.getElementById('ms-p-pur').onclick = () => ops.openOpComposer('purchase', { product: p });
      document.getElementById('ms-p-dem').onclick = () => ops.openOpComposer('demand', { partName: p.name, partRef: p.ref });
    });
  }

  function openShipmentSheet(sh) {
    if (!sh) return;
    const [cls, stLbl] = shipStatusMeta(sh.status);
    openSheet(`${sh.ref || 'BL'} — ${dn(sh.name)}`, `
      <div class="m-kv">
        <div class="m-kv-row"><span>${esc(L('الحالة', 'Statut'))}</span><span class="m-badge ${cls}">${esc(stLbl)}</span></div>
        <div class="m-kv-row"><span>${esc(L('الولاية والبلدية', 'Wilaya & Commune'))}</span><strong>${esc(dn(wilayaLabel(sh.wilaya)))}${sh.com ? ` · ${esc(dn(sh.com))}` : ''}</strong></div>
        <div class="m-kv-row"><span>${esc(L('الناقل', 'Transporteur'))}</span><strong>${esc(dn(carrierLabel(sh.carrier)))}</strong></div>
        <div class="m-kv-row"><span>${esc(L('رقم التتبع / الفاتورة', 'Suivi / Facture'))}</span><span class="num">${esc(sh.trk || '—')} ${sh.saleNo ? `· #${sh.saleNo}` : ''}</span></div>
        <div class="m-kv-row"><span>${esc(L('عدد الطرود', 'Colis'))}</span><strong class="num">${sh.parcels}</strong></div>
        <div class="m-kv-row"><span>${esc(L('تكلفة التوصيل', 'Frais livraison'))}</span><span>${fmtDA(sh.cost)}</span></div>
        <div class="m-kv-row"><span>${esc(L('التحصيل عند الاستلام (COD)', 'Montant COD'))}</span><strong style="color:var(--orange-700);font-size:15px;">${fmtDA(sh.cod)}</strong></div>
        <div class="m-kv-row"><span>${esc(L('آخر تحديث', 'Mis à jour'))}</span><span class="num">${esc(fmtDT(sh.updated || sh.created))}</span></div>
        ${sh.note ? `<div class="m-kv-row"><span>${esc(L('ملاحظة', 'Note'))}</span><span>${esc(sh.note)}</span></div>` : ''}
      </div>
      ${
        sh.phone
          ? `<div style="display:flex;gap:8px;margin-top:6px;">
               <a class="m-btn m-btn-primary" style="flex:1;" href="tel:${esc(sh.phone)}">${esc(L('اتصال بالمستلم', 'Appeler'))} (<span class="num">${esc(sh.phone)}</span>)</a>
             </div>`
          : ''
      }
    `);
  }

  function openCustomerSheet(c) {
    if (!c) return;
    const snap = STATE.snap;
    const relSales = (snap.sales || []).filter((s) => s.custId === c.id).slice(0, 12);
    const typeLbl = c.type === 'gros' ? L('تاجر جملة', 'Grossiste') : c.type === 'mech' ? L('ميكانيكي', 'Mécanicien') : L('زبون عادي', 'Détail');
    const cleanPhone = String(c.phone || '').replace(/\D+/g, '');
    const waPhone = cleanPhone.startsWith('0') ? `213${cleanPhone.slice(1)}` : cleanPhone;

    openSheet(dn(c.name), `
      <div class="m-kv">
        <div class="m-kv-row"><span>${esc(L('التصنيف', 'Catégorie'))}</span><span class="m-badge b-navy">${esc(typeLbl)}</span></div>
        <div class="m-kv-row"><span>${esc(L('الولاية', 'Wilaya'))}</span><strong>${esc(dn(wilayaLabel(c.wilaya)))}${c.com ? ` · ${esc(dn(c.com))}` : ''}</strong></div>
        <div class="m-kv-row"><span>${esc(L('الرصيد المتبقي (الدين)', 'Solde dû (Crédit)'))}</span><strong style="color:${c.bal > 0 ? 'var(--red)' : 'var(--green)'};font-size:15px;">${fmtDA(c.bal)}</strong></div>
        <div class="m-kv-row"><span>${esc(L('إجمالي المشتريات', 'Total achats'))}</span><span>${fmtDA(c.tot)} (<span class="num">${c.cnt}</span>)</span></div>
      </div>
      ${
        c.phone
          ? `<div style="display:flex;gap:8px;">
               <a class="m-btn m-btn-primary" style="flex:1;" href="tel:${esc(c.phone)}">${esc(L('اتصال', 'Appeler'))}</a>
               ${waPhone ? `<a class="m-btn m-btn-accent" style="flex:1;" href="https://wa.me/${esc(waPhone)}?text=${encodeURIComponent(L(`السلام عليكم ${c.name}، الرصيد الحالي: ${fmtDAText(c.bal)}`, `Bonjour ${c.name}, solde actuel : ${fmtDAText(c.bal)}`))}" target="_blank" rel="noopener">WhatsApp</a>` : ''}
             </div>`
          : ''
      }
      <div style="display:flex;gap:6px;flex-wrap:wrap;padding-top:8px;border-top:1px dashed var(--border);">
        <button type="button" class="m-btn m-btn-accent m-btn-sm" style="flex:1;" id="ms-c-sale">+ ${esc(L('بيع جديد', 'Vente'))}</button>
        <button type="button" class="m-btn m-btn-primary m-btn-sm" style="flex:1;" id="ms-c-pay">+ ${esc(L('قبض مال', 'Encaisser'))}</button>
        <button type="button" class="m-btn m-btn-sec m-btn-sm" id="ms-c-ret">+ ${esc(L('إرجاع', 'Retour'))}</button>
        <button type="button" class="m-btn m-btn-sec m-btn-sm" id="ms-c-agr">+ ${esc(L('اتفاق', 'Accord'))}</button>
        <button type="button" class="m-btn m-btn-sec m-btn-sm" id="ms-c-rem">+ ${esc(L('تذكير للمسير', 'Rappel gérant'))}</button>
      </div>
      <div style="font-size:12.5px;font-weight:700;color:var(--navy);margin-top:4px;">${esc(L('آخر الفواتير', 'Dernières factures'))}</div>
      <div class="m-list">
        ${relSales.length ? relSales.map((s) => `
          <button type="button" class="m-item" data-msale="${esc(s.id)}">
            <div class="m-item-top">
              <strong class="num">#${s.no}</strong>
              <strong>${fmtDA(s.total)}</strong>
            </div>
            <div class="m-item-meta">
              <span class="num">${esc(fmtDT(s.date))}</span>
              <span>${s.debt > 0 ? `<span class="m-badge b-red">${esc(L('دين:', 'Crédit :'))} ${fmtDA(s.debt)}</span>` : `<span class="m-badge b-green">${esc(L('خالص', 'Soldée'))}</span>`}</span>
            </div>
          </button>`).join('') : `<div style="color:var(--muted);font-size:12.5px;">${esc(L('لا توجد فواتير مسجلة', 'Aucune facture'))}</div>`}
      </div>
    `, () => {
      const ops = window.QT_MOB_OPS;
      if (ops) {
        document.getElementById('ms-c-sale').onclick = () => ops.openOpComposer('sale', { customer: c });
        document.getElementById('ms-c-pay').onclick = () => ops.openOpComposer('payment', { customer: c });
        document.getElementById('ms-c-ret').onclick = () => ops.openOpComposer('return', { customer: c });
        document.getElementById('ms-c-agr').onclick = () => ops.openOpComposer('agreement', { customer: c });
        document.getElementById('ms-c-rem').onclick = () => ops.openOpComposer('reminder', { customer: c });
      }
      document.querySelectorAll('#m-sheet-body [data-msale]').forEach((b) => {
        b.onclick = () => {
          const sl = (snap.sales || []).find((x) => x.id === b.dataset.msale);
          if (sl) openSaleSheet(sl);
        };
      });
    });
  }

  function openSupplierSheet(sp) {
    if (!sp) return;
    const cleanPhone = String(sp.phone || '').replace(/\D+/g, '');
    const waPhone = cleanPhone.startsWith('0') ? `213${cleanPhone.slice(1)}` : cleanPhone;
    openSheet(dn(sp.name), `
      <div class="m-kv">
        <div class="m-kv-row"><span>${esc(L('المستحق للمورد', 'Solde dû au fournisseur'))}</span><strong style="color:${sp.bal > 0 ? 'var(--red)' : 'var(--green)'};font-size:15px;">${fmtDA(sp.bal)}</strong></div>
        <div class="m-kv-row"><span>${esc(L('إجمالي التزويد', 'Total achats'))}</span><span>${fmtDA(sp.tot)} (<span class="num">${sp.cnt}</span>)</span></div>
        ${sp.note ? `<div class="m-kv-row"><span>${esc(L('ملاحظة', 'Note'))}</span><span>${esc(dn(sp.note))}</span></div>` : ''}
      </div>
      ${sp.phone ? `<div style="display:flex;gap:8px;"><a class="m-btn m-btn-primary" style="flex:1;" href="tel:${esc(sp.phone)}">${esc(L('اتصال', 'Appeler'))}</a>${waPhone ? `<a class="m-btn m-btn-sec" style="flex:1;" href="https://wa.me/${esc(waPhone)}" target="_blank" rel="noopener">WhatsApp</a>` : ''}</div>` : ''}
      <div style="display:flex;gap:8px;flex-wrap:wrap;padding-top:6px;">
        <button type="button" class="m-btn m-btn-accent" style="flex:1;" id="ms-sp-pay">+ ${esc(L('تسديد للمورد', 'Payer fournisseur'))}</button>
        <button type="button" class="m-btn m-btn-primary" style="flex:1;" id="ms-sp-pur">+ ${esc(L('شراء / تزويد منه', 'Nouvel achat'))}</button>
        <button type="button" class="m-btn m-btn-sec" style="width:100%;" id="ms-sp-rem">+ ${esc(L('طلب / تذكير للمسير بخصوص المورد', 'Demande / Rappel gérant (fourn.)'))}</button>
      </div>
    `, () => {
      const ops = window.QT_MOB_OPS;
      if (!ops) return;
      document.getElementById('ms-sp-pay').onclick = () => ops.openOpComposer('sup_pay', { supplier: sp });
      document.getElementById('ms-sp-pur').onclick = () => ops.openOpComposer('purchase', { supplier: sp });
      document.getElementById('ms-sp-rem').onclick = () => ops.openOpComposer('reminder', { supplier: sp });
    });
  }

  function openSaleSheet(s) {
    if (!s) return;
    openSheet(`${L('فاتورة', 'Facture')} #${s.no}`, `
      <div class="m-kv">
        <div class="m-kv-row"><span>${esc(L('التاريخ', 'Date'))}</span><span class="num">${esc(fmtDT(s.date))}</span></div>
        <div class="m-kv-row"><span>${esc(L('الزبون', 'Client'))}</span><strong>${esc(s.custName ? dn(s.custName) : L('زبون عادي', 'Comptant'))}</strong></div>
        <div class="m-kv-row"><span>${esc(L('الفرعي', 'Sous-total'))}</span><span>${fmtDA(s.sub)}</span></div>
        ${s.disc > 0 ? `<div class="m-kv-row"><span>${esc(L('التخفيض', 'Remise'))}</span><span>-${fmtDA(s.disc)}</span></div>` : ''}
        ${s.ship > 0 ? `<div class="m-kv-row"><span>${esc(L('الشحن', 'Livraison'))}</span><span>${fmtDA(s.ship)}</span></div>` : ''}
        <div class="m-kv-row"><span>${esc(L('الإجمالي', 'Total'))}</span><strong style="font-size:15px;color:var(--orange-700);">${fmtDA(s.total)}</strong></div>
        <div class="m-kv-row"><span>${esc(L('المدفوع / المتبقي', 'Payé / Crédit'))}</span><span>${fmtDA(s.paid)} ${s.debt > 0 ? `· <strong style="color:var(--red);">${fmtDA(s.debt)}</strong>` : ''}</span></div>
      </div>
      <div style="font-size:12.5px;font-weight:700;color:var(--navy);margin-top:4px;">${esc(L('القطع', 'Articles'))} (${(s.items || []).length})</div>
      <div class="m-list">
        ${(s.items || []).map((it) => `
          <div class="m-item" style="cursor:default;">
            <div class="m-item-top">
              <span class="m-item-title">${esc(dn(it.name))}</span>
              <strong>${fmtDA(it.price * it.qty)}</strong>
            </div>
            <div class="m-item-meta">
              <span class="num">${esc(it.ref || '')}</span>
              <span style="display:inline-flex;align-items:baseline;gap:4px;"><span class="num">${it.qty} ×</span>${fmtDA(it.price)}</span>
            </div>
          </div>`).join('')}
      </div>
    `);
  }

  // --- Shell Chrome ---
  function syncHeaderChrome() {
    document.documentElement.lang = STATE.lang;
    document.documentElement.dir = STATE.lang === 'fr' ? 'ltr' : 'rtl';
    document.documentElement.classList.toggle('privacy-on', STATE.privacy);
    document.title = L('AutoParts DZ — تطبيق المالك', 'AutoParts DZ — App Mobile Propriétaire');

    const bLang = document.getElementById('m-btn-lang');
    if (bLang) bLang.textContent = STATE.lang === 'ar' ? 'FR' : 'AR';

    const hasSnap = Boolean(STATE.snap);
    document.getElementById('m-nav').classList.toggle('hidden', !hasSnap);
    const fabEl = document.getElementById('m-fab');
    if (fabEl) {
      fabEl.classList.toggle('hidden', !hasSnap);
      fabEl.setAttribute('title', L('تسجيل عملية جديدة', 'Nouvelle opération'));
    }
    document.getElementById('m-search-wrap').classList.toggle('hidden', !hasSnap);
    document.getElementById('m-btn-refresh').classList.toggle('hidden', !hasSnap);
    const eyeEl = document.getElementById('m-btn-eye');
    if (eyeEl) {
      eyeEl.classList.toggle('hidden', !hasSnap);
      eyeEl.innerHTML = STATE.privacy ? ICONS.eyeOff : ICONS.eye;
    }
    document.getElementById('m-btn-lock').classList.toggle('hidden', !hasSnap);

    const shopEl = document.getElementById('m-shop-name');
    const logoEl = document.getElementById('m-logo');
    const subEl = document.getElementById('m-sync-sub');
    const dotEl = document.getElementById('m-status-dot');
    if (hasSnap && STATE.snap.shop) {
      const sTitle = STATE.lang === 'fr'
        ? (STATE.snap.shop.nameFr || STATE.snap.shop.name || 'Mon Entreprise')
        : (STATE.snap.shop.nameAr || STATE.snap.shop.name || 'شركتي');
      shopEl.textContent = sTitle;
      if (logoEl) logoEl.textContent = initialsOf(sTitle, 'EX');
      if (dotEl) {
        dotEl.classList.toggle('is-sync', Boolean(STATE.syncing));
        dotEl.classList.toggle('is-warn', Boolean(!STATE.syncing && STATE.offlineCached));
      }
      if (STATE.syncing) subEl.textContent = L('جاري المزامنة السحابية...', 'Synchronisation...');
      else if (STATE.offlineCached) subEl.textContent = `${L('نسخة محلية (بدون نت):', 'Hors-ligne :')} ${fmtDT(STATE.snap.generatedAt)}`;
      else subEl.textContent = `${L('متصل ومحدّث:', 'En ligne ·')} ${fmtDT(STATE.snap.generatedAt)}`;
    } else {
      const fallbackTitle = L('بوابة المالك التنفيذية', 'Portail Patron Exécutif');
      shopEl.textContent = fallbackTitle;
      if (logoEl) logoEl.textContent = 'EX';
      if (dotEl) dotEl.className = 'm-status-dot is-warn';
      subEl.textContent = L('تشفير Zero-Knowledge ثنائي الاتجاه', 'Chiffrement Zero-Knowledge E2EE');
    }

    const qInp = document.getElementById('m-q');
    if (qInp) qInp.placeholder = L('ابحث: قطعة، مرجع، سيارة، شحنة، ولاية، زبون، فاتورة #...', 'Chercher : pièce, réf, véhicule, colis, wilaya, client, #facture...');

    const tabNames = {
      pulse: ['النبض', 'Accueil'],
      stock: ['المخزون', 'Stock'],
      ops: ['عملياتي', 'Ordres'],
      ship: ['الشحن', 'Expéd.'],
      debts: ['الذمم', 'Comptes'],
      finance: ['المالية', 'Finances']
    };
    Object.keys(tabNames).forEach((k) => {
      const el = document.getElementById(`mt-${k}`);
      if (el) el.textContent = L(tabNames[k][0], tabNames[k][1]);
    });
    const bdgOps = document.getElementById('mt-ops-bdg');
    if (bdgOps && window.QT_MOB_OPS && typeof window.QT_MOB_OPS.pendingCount === 'function') {
      const pc = window.QT_MOB_OPS.pendingCount();
      bdgOps.textContent = String(pc);
      bdgOps.classList.toggle('hidden', pc === 0);
    }
    document.querySelectorAll('.m-tab').forEach((b) => {
      b.classList.toggle('active', b.dataset.mtab === STATE.tab);
    });
  }

  // --- Connect / Unlock Screen ---
  function renderConnectScreen(root) {
    const hasCfg = Boolean(STATE.cfg.u && STATE.cfg.k && STATE.cfg.v);
    root.innerHTML = `
      <div class="m-hero-card" style="text-align:center;padding:20px 16px;">
        <div style="width:52px;height:52px;margin:0 auto;border-radius:16px;background:rgba(249,115,22,0.18);border:1px solid rgba(249,115,22,0.45);color:#FB923C;display:grid;place-items:center;">
          ${ICONS.shield}
        </div>
        <div>
          <div style="font-size:16.5px;font-weight:800;">${esc(L('بوابة المالك الآمنة (E2EE)', 'Accès Exécutif Sécurisé (E2EE)'))}</div>
          <div style="font-size:12px;color:#CBD5E1;margin-top:4px;">${esc(L('تزامن مشفّر من جهاز الشركة لمتابعة الأرباح والمخزن والشحن وإرسال العمليات عن بُعد', 'Données chiffrées de bout en bout — finances, stock, expéditions et ordres terrain en direct'))}</div>
        </div>
      </div>

      <div class="m-card" style="padding:16px;">
        <div class="m-card-head">
          <h2 class="m-card-title">${esc(L('فك قفل خزنة الشركة', 'Déverrouiller le coffre'))}</h2>
          <span class="m-badge b-orange">AES-256</span>
        </div>
        <div style="display:grid;gap:11px;">
          <div class="m-field">
            <label>${esc(L('كلمة سر التشفير (E2EE)', 'Mot de passe de chiffrement (E2EE)'))}</label>
            <input type="password" class="m-inp" id="mc-pass" value="${esc(STATE.passphrase)}" placeholder="••••••••">
          </div>
          <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;">
            <input type="checkbox" id="mc-rem" ${STATE.cfg.remember ? 'checked' : ''}>
            <span>${esc(L('تذكر كلمة السر على هذا الهاتف', 'Mémoriser sur cet appareil'))}</span>
          </label>
          <details ${hasCfg ? '' : 'open'}>
            <summary style="cursor:pointer;font-size:12.5px;font-weight:700;color:var(--navy);margin-bottom:8px;">${esc(L('إعدادات الربط السحابي (Supabase & Vault)', 'Configuration Supabase & Vault ID'))}</summary>
            <div style="display:grid;gap:8px;margin-top:8px;">
              <div class="m-field"><label>Supabase URL</label><input class="m-inp num" id="mc-u" value="${esc(STATE.cfg.u)}" placeholder="https://xxxxxx.supabase.co" dir="ltr"></div>
              <div class="m-field"><label>Anon Key</label><input type="password" class="m-inp num" id="mc-k" value="${esc(STATE.cfg.k)}" placeholder="eyJhbGci..." dir="ltr"></div>
              <div class="m-field"><label>Vault ID</label><input class="m-inp num" id="mc-v" value="${esc(STATE.cfg.v)}" placeholder="apdz_..." dir="ltr"></div>
            </div>
          </details>
          <div id="mc-err" class="hidden" style="padding:10px 12px;border-radius:11px;background:var(--red-100);color:var(--red);font-size:12.5px;font-weight:700;"></div>
          <button type="button" class="m-btn m-btn-accent" id="mc-go">${esc(L('فتح ومزامنة البيانات الآن', 'Déverrouiller & Synchroniser'))}</button>
          <label class="m-btn m-btn-sec" style="cursor:pointer;">
            ${esc(L('أو فتح ملف .apdzsync من الهاتف', 'Ou ouvrir un fichier .apdzsync'))}
            <input type="file" id="mc-file" accept=".apdzsync,.json" style="display:none;">
          </label>
        </div>
      </div>`;

    const readForm = () => {
      STATE.passphrase = document.getElementById('mc-pass').value;
      STATE.cfg.remember = document.getElementById('mc-rem').checked;
      STATE.cfg.u = document.getElementById('mc-u').value.trim().replace(/\/+$/, '');
      STATE.cfg.k = document.getElementById('mc-k').value.trim();
      STATE.cfg.v = document.getElementById('mc-v').value.trim();
    };

    const showErr = (msg) => {
      const box = document.getElementById('mc-err');
      box.textContent = msg;
      box.classList.remove('hidden');
    };

    document.getElementById('mc-go').onclick = async () => {
      readForm();
      try {
        await pullAndDecrypt();
        render();
      } catch (err) {
        showErr(err && err.message ? err.message : L('فشل فك التشفير أو الاتصال', 'Échec déchiffrement ou réseau'));
      }
    };

    document.getElementById('mc-file').onchange = async (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      readForm();
      if (!STATE.passphrase) { showErr(L('أدخل كلمة سر التشفير أولاً', 'Entrez le mot de passe d\'abord')); e.target.value = ''; return; }
      try {
        const raw = JSON.parse(await f.text());
        const env = raw && raw.payload ? raw.payload : raw;
        const snap = await decryptEnvelope(env, STATE.passphrase);
        STATE.snap = snap;
        STATE.offlineCached = true;
        cacheEncryptedEnvelope({ payload: env, updated_at: snap.generatedAt, hash: raw.hash || '' });
        saveCfg();
        render();
      } catch (err) {
        showErr(L('تعذر فك تشفير الملف — تحقق من كلمة السر', 'Fichier illisible — vérifiez le mot de passe'));
      } finally {
        e.target.value = '';
      }
    };
  }

  // --- Universal Global Search Results ---
  function renderGlobalSearch(root) {
    const snap = STATE.snap;
    const qRaw = STATE.query.trim();
    const qFold = arFold(qRaw);
    const qNoHash = qFold.replace(/^#/, '');

    // Match Darija/Arabic/French category synonyms cleanly per token
    const tokens = qFold.split(/\s+/).filter(Boolean);
    const catById = new Map();
    const matchedCatIds = new Set();
    (snap.categories || []).forEach((c) => {
      const hay = arFold(`${c.id} ${c.ar} ${c.fr} ${(c.syns || []).join(' ')}`);
      catById.set(c.id, hay);
      if (tokens.some((tk) => tk.length >= 2 && hay.includes(tk))) matchedCatIds.add(c.id);
    });

    const prodHits = (snap.products || []).filter((p) => {
      if (!tokens.length) return false;
      const prodHay = arFold(`${p.name} ${p.brand} ${p.ref} ${p.equiv} ${p.bar} ${p.loc} ${catLabel(p.cat)} ${(p.vehs || []).join(' ')}`);
      if (matchedCatIds.has(p.cat)) {
        const cHay = catById.get(p.cat) || '';
        const restTokens = tokens.filter((tk) => !(tk.length >= 2 && cHay.includes(tk)));
        return !restTokens.length || restTokens.every((tk) => prodHay.includes(tk));
      }
      return tokens.every((tk) => prodHay.includes(tk));
    }).slice(0, 20);

    const shipHits = (snap.shipments || []).filter((sh) => {
      const hay = arFold(`${sh.ref} ${sh.trk} ${sh.saleNo || ''} ${sh.name} ${sh.phone} ${wilayaLabel(sh.wilaya)} ${sh.com} ${carrierLabel(sh.carrier)}`);
      return tokens.every((tk) => hay.includes(tk));
    }).slice(0, 12);

    const custHits = (snap.customers || []).filter((c) => {
      const hay = arFold(`${c.name} ${c.phone} ${wilayaLabel(c.wilaya)} ${c.com}`);
      return tokens.every((tk) => hay.includes(tk));
    }).slice(0, 10);

    const supHits = (snap.suppliers || []).filter((sp) => {
      const hay = arFold(`${sp.name} ${sp.phone}`);
      return tokens.every((tk) => hay.includes(tk));
    }).slice(0, 6);

    const saleHits = (snap.sales || []).filter((sl) => {
      if (/^\d+$/.test(qNoHash) && String(sl.no) === qNoHash) return true;
      const itemsHay = (sl.items || []).map((i) => `${i.name} ${i.ref}`).join(' ');
      const hay = arFold(`${sl.no} ${sl.custName} ${itemsHay}`);
      return tokens.every((tk) => hay.includes(tk));
    }).slice(0, 10);

    const totalHits = prodHits.length + shipHits.length + custHits.length + supHits.length + saleHits.length;

    root.innerHTML = `
      <div class="m-card" style="padding:10px 12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong>${esc(L('نتائج البحث الشامل:', 'Recherche globale :'))} <span class="num">${totalHits}</span></strong>
          <span style="font-size:12px;color:var(--muted);">"${esc(qRaw)}"</span>
        </div>
      </div>
      ${!totalHits ? `<div class="m-card" style="text-align:center;padding:24px;color:var(--muted);">${esc(L('لا توجد نتائج مطابقة', 'Aucun résultat correspondant'))}</div>` : ''}
      ${
        prodHits.length
          ? `<div class="m-card">
               <div class="m-card-head"><h3 class="m-card-title">${esc(L('القطع والمخزون', 'Stock & Pièces'))} (<span class="num">${prodHits.length}</span>)</h3></div>
               <div class="m-list">
                 ${prodHits.map((p) => `
                   <button type="button" class="m-item" data-mpid="${esc(p.id)}">
                     <div class="m-item-top">
                       <span class="m-item-title">${esc(dn(p.name))}</span>
                       <span class="m-badge ${p.qty <= 0 ? 'b-red' : p.qty <= p.min ? 'b-amber' : 'b-green'} num">${p.qty}</span>
                     </div>
                     <div class="m-item-meta">
                       <span class="num">${esc(p.ref || p.bar || '')}${p.loc ? ` · ${p.loc}` : ''}</span>
                       <span>${esc(L('جملة:', 'Gros :'))} <strong>${fmtDA(p.mech || p.sell)}</strong></span>
                     </div>
                   </button>`).join('')}
               </div>
             </div>`
          : ''
      }
      ${
        shipHits.length
          ? `<div class="m-card">
               <div class="m-card-head"><h3 class="m-card-title">${esc(L('الشحنات (58 ولاية)', 'Expéditions (58 Wilayas)'))} (<span class="num">${shipHits.length}</span>)</h3></div>
               <div class="m-list">
                 ${shipHits.map((sh) => {
                   const [cls, lbl] = shipStatusMeta(sh.status);
                   return `
                     <button type="button" class="m-item" data-msh="${esc(sh.id)}">
                       <div class="m-item-top">
                         <span class="m-item-title"><span class="num">${esc(sh.ref)}</span> · ${esc(dn(sh.name))}</span>
                         <span class="m-badge ${cls}">${esc(lbl)}</span>
                       </div>
                       <div class="m-item-meta">
                         <span>${esc(dn(wilayaLabel(sh.wilaya)))} · ${esc(dn(carrierLabel(sh.carrier)))}</span>
                         <strong>${fmtDA(sh.cod)}</strong>
                       </div>
                     </button>`;
                 }).join('')}
               </div>
             </div>`
          : ''
      }
      ${
        custHits.length
          ? `<div class="m-card">
               <div class="m-card-head"><h3 class="m-card-title">${esc(L('الزبائن وتجار الجملة', 'Clients & Revendeurs'))} (<span class="num">${custHits.length}</span>)</h3></div>
               <div class="m-list">
                 ${custHits.map((c) => `
                   <button type="button" class="m-item" data-mcust="${esc(c.id)}">
                     <div class="m-item-top">
                       <span class="m-item-title">${esc(dn(c.name))}</span>
                       <strong style="color:${c.bal > 0 ? 'var(--red)' : 'var(--green)'};">${fmtDA(c.bal)}</strong>
                     </div>
                     <div class="m-item-meta">
                       <span>${esc(dn(wilayaLabel(c.wilaya)))}</span>
                       <span class="num">${esc(c.phone || '—')}</span>
                     </div>
                   </button>`).join('')}
               </div>
             </div>`
          : ''
      }
      ${
        supHits.length
          ? `<div class="m-card">
               <div class="m-card-head"><h3 class="m-card-title">${esc(L('الموردون', 'Fournisseurs'))} (<span class="num">${supHits.length}</span>)</h3></div>
               <div class="m-list">
                 ${supHits.map((sp) => `
                   <div class="m-item" style="cursor:default;">
                     <div class="m-item-top">
                       <span class="m-item-title">${esc(dn(sp.name))}</span>
                       <strong style="color:${sp.bal > 0 ? 'var(--red)' : 'var(--green)'};">${fmtDA(sp.bal)}</strong>
                     </div>
                     <div class="m-item-meta"><span class="num">${esc(sp.phone || '—')}</span><span>${esc(L('مشتريات:', 'Achats :'))} <span class="num">${sp.cnt}</span></span></div>
                   </div>`).join('')}
               </div>
             </div>`
          : ''
      }
      ${
        saleHits.length
          ? `<div class="m-card">
               <div class="m-card-head"><h3 class="m-card-title">${esc(L('الفواتير', 'Factures'))} (<span class="num">${saleHits.length}</span>)</h3></div>
               <div class="m-list">
                 ${saleHits.map((sl) => `
                   <button type="button" class="m-item" data-msale="${esc(sl.id)}">
                     <div class="m-item-top">
                       <span class="m-item-title"><span class="num">#${sl.no}</span> ${sl.custName ? `· ${esc(dn(sl.custName))}` : ''}</span>
                       <strong>${fmtDA(sl.total)}</strong>
                     </div>
                     <div class="m-item-meta"><span class="num">${esc(fmtDT(sl.date))}</span><span>${sl.debt > 0 ? `${esc(L('دين:', 'Crédit :'))} ${fmtDA(sl.debt)}` : esc(L('نقدي/خالص', 'Soldée'))}</span></div>
                   </button>`).join('')}
               </div>
             </div>`
          : ''
      }
    `;

    bindCommonClicks(root);
  }

  function bindCommonClicks(root) {
    const snap = STATE.snap;
    root.querySelectorAll('[data-mpid]').forEach((b) => {
      b.onclick = () => openProductSheet((snap.products || []).find((p) => p.id === b.dataset.mpid));
    });
    root.querySelectorAll('[data-msh]').forEach((b) => {
      b.onclick = () => openShipmentSheet((snap.shipments || []).find((s) => s.id === b.dataset.msh));
    });
    root.querySelectorAll('[data-mcust]').forEach((b) => {
      b.onclick = () => openCustomerSheet((snap.customers || []).find((c) => c.id === b.dataset.mcust));
    });
    root.querySelectorAll('[data-msup]').forEach((b) => {
      b.onclick = () => openSupplierSheet((snap.suppliers || []).find((sp) => sp.id === b.dataset.msup));
    });
    root.querySelectorAll('[data-msale]').forEach((b) => {
      b.onclick = () => openSaleSheet((snap.sales || []).find((s) => s.id === b.dataset.msale));
    });
  }

  // --- Executive Quick Bar Helper ---
  function renderQuickOpsHeroStrip(compact = false) {
    return `
      <div class="m-hero-card" style="${compact ? 'padding:12px;' : ''}">
        ${!compact ? '' : `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <strong style="font-size:13px;">${esc(L('إجراء سريع وإرساله للمكتب', 'Action rapide Terrain → PC'))}</strong>
            <button type="button" class="m-btn m-btn-accent m-btn-sm" id="p-new-op">+ ${esc(L('الكل', 'Tout'))}</button>
          </div>`}
        <div class="m-quick-bar">
          <button type="button" class="m-qact" data-pquick="sale"><span class="m-qact-ico">${ICONS.sale}</span><span>${esc(L('بيع', 'Vente'))}</span></button>
          <button type="button" class="m-qact" data-pquick="payment"><span class="m-qact-ico">${ICONS.pay}</span><span>${esc(L('قبض مال', 'Encaiss.'))}</span></button>
          <button type="button" class="m-qact" data-pquick="purchase"><span class="m-qact-ico">${ICONS.pur}</span><span>${esc(L('شراء', 'Achat'))}</span></button>
          <button type="button" class="m-qact" data-pquick="agreement"><span class="m-qact-ico">${ICONS.agr}</span><span>${esc(L('اتفاق', 'Accord'))}</span></button>
        </div>
        <button type="button" class="m-qact-wide" data-pquick="reminder">
          <span style="display:flex;align-items:center;gap:8px;min-width:0;">
            <span class="m-qact-ico" style="background:rgba(249,115,22,0.28);color:#FDBA74;flex-shrink:0;">${ICONS.bell}</span>
            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(L('طلب أو تذكير للمسير (أثناء غيابه)', 'Demande / Rappel au gérant (absence)'))}</span>
          </span>
          <span style="font-size:11px;color:#FDBA74;flex-shrink:0;">${esc(L('إرسال', 'Envoyer'))}</span>
        </button>
      </div>`;
  }

  // --- 5 Executive Tabs ---
  function renderPulse(root) {
    const snap = STATE.snap;
    const sum = snap.summary || {};
    const plT = (snap.pl && snap.pl.today) || {};
    const plM = (snap.pl && snap.pl.month) || {};
    const lowList = (snap.products || []).filter((p) => p.qty <= p.min).sort((a, b) => a.qty - b.qty).slice(0, 6);
    const recentSales = (snap.sales || []).slice(0, 5);
    const recentShips = (snap.shipments || []).slice(0, 5);

    const totalSku = Math.max(1, Number(sum.totalSkus) || 0);
    const healthyPct = Math.round(((sum.healthyCount || 0) / totalSku) * 100);
    const lowPct = Math.round(((sum.lowCount || 0) / totalSku) * 100);
    const outPct = Math.max(0, 100 - healthyPct - lowPct);

    const marginPct = Math.max(0, Math.min(100, Number(plM.marginPct) || 0));
    const rad = 24;
    const circ = 2 * Math.PI * rad;
    const dashOff = (circ * (1 - marginPct / 100)).toFixed(1);

    root.innerHTML = `
      <div class="m-hero-card">
        <div class="m-hero-top">
          <div style="min-width:0;">
            <div class="m-hero-lbl">${esc(L('ملخص هذا الشهر · الأداء التنفيذي', 'Performance Exécutive du Mois'))}</div>
            <div class="m-hero-mainval">${fmtDA(plM.netSales || 0)}</div>
            <div class="m-hero-sub">
              ${esc(L('صافي الربح:', 'Bénéfice net :'))} <strong style="color:#4ADE80;">${fmtDA(plM.netProfit || 0)}</strong>
              &nbsp;·&nbsp; ${esc(L('اليوم:', 'Auj. :'))} <strong>${fmtDA(plT.netSales || 0)}</strong>
            </div>
          </div>
          <div class="m-hero-ring" aria-label="Margin">
            <svg viewBox="0 0 64 64" width="64" height="64">
              <circle cx="32" cy="32" r="${rad}" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="5.5"/>
              <circle cx="32" cy="32" r="${rad}" fill="none" stroke="#F97316" stroke-width="5.5" stroke-linecap="round"
                stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${dashOff}" transform="rotate(-90 32 32)"/>
            </svg>
            <div class="m-hero-ring-in">
              <strong class="num">${marginPct}%</strong>
              <span>${esc(L('الهامش', 'Marge'))}</span>
            </div>
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <span style="font-size:11.5px;color:#CBD5E1;font-weight:700;">${esc(L('عمليات المالك الميدانية السريعة', 'Actions rapides du Patron'))}</span>
          <button type="button" class="m-btn m-btn-accent m-btn-sm" id="p-new-op">+ ${esc(L('تسجيل عملية', 'Nouvel ordre'))}</button>
        </div>
        <div class="m-quick-bar">
          <button type="button" class="m-qact" data-pquick="sale"><span class="m-qact-ico">${ICONS.sale}</span><span>${esc(L('بيع', 'Vente'))}</span></button>
          <button type="button" class="m-qact" data-pquick="payment"><span class="m-qact-ico">${ICONS.pay}</span><span>${esc(L('قبض مال', 'Encaiss.'))}</span></button>
          <button type="button" class="m-qact" data-pquick="purchase"><span class="m-qact-ico">${ICONS.pur}</span><span>${esc(L('شراء', 'Achat'))}</span></button>
          <button type="button" class="m-qact" data-pquick="agreement"><span class="m-qact-ico">${ICONS.agr}</span><span>${esc(L('اتفاق', 'Accord'))}</span></button>
        </div>
        <button type="button" class="m-qact-wide" data-pquick="reminder">
          <span style="display:flex;align-items:center;gap:8px;min-width:0;">
            <span class="m-qact-ico" style="background:rgba(249,115,22,0.28);color:#FDBA74;flex-shrink:0;">${ICONS.bell}</span>
            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(L('طلب أو تذكير للمسير (أثناء غيابه)', 'Demande / Rappel au gérant (absence)'))}</span>
          </span>
          <span style="font-size:11px;color:#FDBA74;flex-shrink:0;">${esc(L('إرسال', 'Envoyer'))}</span>
        </button>
      </div>

      <div class="m-kpis">
        <div class="m-kpi orange">
          <div class="m-kpi-head"><span class="m-kpi-lbl">${esc(L('مبيعات اليوم', 'Ventes du jour'))}</span><span class="m-kpi-ico">${ICONS.trend}</span></div>
          <span class="m-kpi-val">${fmtDA(plT.netSales || 0)}</span>
          <span class="m-kpi-sub">${esc(L('الشهر:', 'Mois :'))} <strong>${fmtDA(plM.netSales || 0)}</strong></span>
        </div>
        <div class="m-kpi green">
          <div class="m-kpi-head"><span class="m-kpi-lbl">${esc(L('صافي الربح', 'Bénéfice net'))}</span><span class="m-kpi-ico">${ICONS.pay}</span></div>
          <span class="m-kpi-val" style="color:var(--green);">${fmtDA(plM.netProfit || 0)}</span>
          <span class="m-kpi-sub">${esc(L('الهامش:', 'Marge :'))} <strong class="num">${plM.marginPct || 0}%</strong></span>
        </div>
        <div class="m-kpi">
          <div class="m-kpi-head"><span class="m-kpi-lbl">${esc(L('قيمة المخزن', 'Valeur stock'))}</span><span class="m-kpi-ico">${ICONS.pur}</span></div>
          <span class="m-kpi-val">${fmtDA(sum.stockCost || 0)}</span>
          <span class="m-kpi-sub">${esc(L('جملة:', 'Gros :'))} <strong>${fmtDA(sum.stockGros || 0)}</strong></span>
        </div>
        <div class="m-kpi blue">
          <div class="m-kpi-head"><span class="m-kpi-lbl">${esc(L('الشحن والذمم', 'Colis & Créances'))}</span><span class="m-kpi-ico">${ICONS.truck}</span></div>
          <span class="m-kpi-val"><span class="num">${(sum.shpPending || 0) + (sum.shpShipped || 0)}</span> <span style="font-size:11.5px;font-weight:700;color:var(--muted);">${esc(L('شحنة نشطة', 'actives'))}</span></span>
          <span class="m-kpi-sub">${esc(L('ذمم:', 'Créances :'))} <strong style="color:var(--red);">${fmtDA(sum.custDebt || 0)}</strong></span>
        </div>
      </div>

      <div class="m-card">
        <div class="m-card-head">
          <h3 class="m-card-title">${esc(L('صحة المخزن والتوزيع', 'Santé du stock & COD'))}</h3>
          <span class="m-badge b-navy num">${fmtNum(sum.totalSkus || 0)} ${esc(L('صنف', 'SKU'))} · ${fmtNum(sum.totalUnits || 0)} ${esc(L('وحدة', 'u.'))}</span>
        </div>
        <div class="m-health-bar">
          ${healthyPct > 0 ? `<div class="m-hb-seg" style="width:${healthyPct}%;background:#16A34A;"></div>` : ''}
          ${lowPct > 0 ? `<div class="m-hb-seg" style="width:${lowPct}%;background:#F59E0B;"></div>` : ''}
          ${outPct > 0 ? `<div class="m-hb-seg" style="width:${outPct}%;background:#DC2626;"></div>` : ''}
        </div>
        <div class="m-health-legend">
          <span><strong style="color:#15803D;" class="num">${sum.healthyCount || 0}</strong> ${esc(L('متوفر', 'Sain'))}</span>
          <span><strong style="color:#B45309;" class="num">${sum.lowCount || 0}</strong> ${esc(L('منخفض', 'Bas'))}</span>
          <span><strong style="color:#DC2626;" class="num">${sum.outCount || 0}</strong> ${esc(L('نفد', 'Rupture'))}</span>
          <span>${esc(L('COD معلق:', 'COD :'))} <strong>${fmtDA(sum.pendingCod || 0)}</strong></span>
        </div>
      </div>

      <div class="m-card">
        <div class="m-card-head">
          <h3 class="m-card-title">${esc(L('تنبيهات المخزون الحرجة', 'Alertes stock critique'))}</h3>
          <button type="button" class="m-btn m-btn-sec m-btn-sm" id="p-all-low">${esc(L('عرض الكل', 'Tout voir'))}</button>
        </div>
        <div class="m-list">
          ${lowList.length ? lowList.map((p) => `
            <button type="button" class="m-item" data-mpid="${esc(p.id)}">
              <div class="m-item-top">
                <span class="m-item-title">${esc(dn(p.name))}</span>
                <span class="m-badge ${p.qty <= 0 ? 'b-red' : 'b-amber'} num">${p.qty} / ${p.min}</span>
              </div>
              <div class="m-item-meta"><span class="num">${esc(p.ref || '')}</span><span>${fmtDA(p.buy)}</span></div>
            </button>`).join('') : `<div style="color:var(--green);font-weight:700;text-align:center;padding:8px;">${esc(L('المخزون سليم بالكامل ✓', 'Tout le stock est sain ✓'))}</div>`}
        </div>
      </div>

      <div class="m-card">
        <div class="m-card-head">
          <h3 class="m-card-title">${esc(L('آخر الشحنات', 'Expéditions récentes'))}</h3>
          <button type="button" class="m-btn m-btn-sec m-btn-sm" id="p-all-shp">${esc(L('الشحنات', 'Expéditions'))}</button>
        </div>
        <div class="m-list">
          ${recentShips.length ? recentShips.map((sh) => {
            const [cls, lbl] = shipStatusMeta(sh.status);
            return `
              <button type="button" class="m-item" data-msh="${esc(sh.id)}">
                <div class="m-item-top">
                  <span class="m-item-title"><span class="num">${esc(sh.ref)}</span> · ${esc(dn(sh.name))}</span>
                  <span class="m-badge ${cls}">${esc(lbl)}</span>
                </div>
                <div class="m-item-meta"><span>${esc(dn(wilayaLabel(sh.wilaya)))}</span><strong>${fmtDA(sh.cod)}</strong></div>
              </button>`;
          }).join('') : `<div style="color:var(--muted);text-align:center;">${esc(L('لا توجد شحنات', 'Aucune expédition'))}</div>`}
        </div>
      </div>

      <div class="m-card">
        <div class="m-card-head"><h3 class="m-card-title">${esc(L('آخر الفواتير', 'Dernières factures'))}</h3></div>
        <div class="m-list">
          ${recentSales.length ? recentSales.map((sl) => `
            <button type="button" class="m-item" data-msale="${esc(sl.id)}">
              <div class="m-item-top">
                <span class="m-item-title"><span class="num">#${sl.no}</span> ${sl.custName ? `· ${esc(dn(sl.custName))}` : esc(L('· زبون عادي', '· Comptant'))}</span>
                <strong>${fmtDA(sl.total)}</strong>
              </div>
              <div class="m-item-meta"><span class="num">${esc(fmtDT(sl.date))}</span><span>${sl.debt > 0 ? `<span class="m-badge b-red">${esc(L('دين:', 'Crédit :'))} ${fmtDA(sl.debt)}</span>` : `<span class="m-badge b-green">${esc(L('مدفوع', 'Payée'))}</span>`}</span></div>
            </button>`).join('') : `<div style="color:var(--muted);text-align:center;">${esc(L('لا توجد مبيعات مسجلة', 'Aucune vente enregistrée'))}</div>`}
        </div>
      </div>
    `;

    bindCommonClicks(root);
    document.getElementById('p-all-low').onclick = () => { STATE.stockFilter = 'low'; STATE.tab = 'stock'; render(); };
    document.getElementById('p-all-shp').onclick = () => { STATE.tab = 'ship'; render(); };
    const pNewOp = document.getElementById('p-new-op');
    if (pNewOp && window.QT_MOB_OPS) pNewOp.onclick = () => window.QT_MOB_OPS.openQuickLauncher();
    root.querySelectorAll('[data-pquick]').forEach((b) => {
      b.onclick = () => { if (window.QT_MOB_OPS) window.QT_MOB_OPS.openOpComposer(b.dataset.pquick); };
    });
  }

  function renderStock(root) {
    const snap = STATE.snap;
    const deadSet = new Set(snap.deadIds || []);
    const prods = (snap.products || []).filter((p) => {
      if (STATE.stockFilter === 'out' && p.qty > 0) return false;
      if (STATE.stockFilter === 'low' && !(p.qty > 0 && p.qty <= p.min) && p.qty > p.min) return false;
      if (STATE.stockFilter === 'ok' && p.qty <= p.min) return false;
      if (STATE.stockFilter === 'dead' && !deadSet.has(p.id)) return false;
      if (STATE.stockCat && p.cat !== STATE.stockCat) return false;
      return true;
    });
    const usedCats = Array.from(new Set((snap.products || []).map((p) => p.cat).filter(Boolean)));
    const chips = [
      ['all', L('الكل', 'Tout')],
      ['out', L('نفد (0)', 'Rupture')],
      ['low', L('منخفض', 'Stock bas')],
      ['ok', L('متوفر', 'Disponible')],
      ['dead', L('راكد +60 يوم', 'Dormant +60j')]
    ];

    root.innerHTML = `
      <div class="m-chips">
        ${chips.map(([k, lbl]) => `<button type="button" class="m-chip ${STATE.stockFilter === k ? 'active' : ''}" data-msf="${k}">${esc(lbl)}</button>`).join('')}
      </div>
      <select class="m-sel" id="ms-cat">
        <option value="">${esc(L('كل التصنيفات', 'Toutes catégories'))} (${usedCats.length})</option>
        ${usedCats.map((c) => `<option value="${esc(c)}" ${STATE.stockCat === c ? 'selected' : ''}>${esc(catLabel(c))}</option>`).join('')}
      </select>
      <div style="font-size:12px;color:var(--muted);padding:0 2px;">${esc(L('عدد النتائج:', 'Articles :'))} <strong class="num">${prods.length}</strong></div>
      <div class="m-list">
        ${prods.length ? prods.slice(0, 120).map((p) => `
          <button type="button" class="m-item" data-mpid="${esc(p.id)}">
            <div class="m-item-top">
              <span class="m-item-title">${esc(dn(p.name))}</span>
              <span class="m-badge ${p.qty <= 0 ? 'b-red' : p.qty <= p.min ? 'b-amber' : 'b-green'} num">${p.qty}</span>
            </div>
            <div class="m-item-meta">
              <span class="num">${esc(p.ref || '')}${p.loc ? ` · ${p.loc}` : ''}</span>
              <span>${esc(L('شراء:', 'Achat :'))} ${fmtDA(p.buy)} · ${esc(L('جملة:', 'Gros :'))} <strong>${fmtDA(p.mech || p.sell)}</strong></span>
            </div>
          </button>`).join('') : `<div class="m-card" style="text-align:center;color:var(--muted);">${esc(L('لا توجد قطع في هذا الفلتر', 'Aucune pièce dans ce filtre'))}</div>`}
      </div>
    `;

    root.querySelectorAll('[data-msf]').forEach((b) => {
      b.onclick = () => { STATE.stockFilter = b.dataset.msf; render(); };
    });
    document.getElementById('ms-cat').onchange = (e) => { STATE.stockCat = e.target.value; render(); };
    bindCommonClicks(root);
  }

  function renderShipments(root) {
    const snap = STATE.snap;
    const sum = snap.summary || {};
    const ships = (snap.shipments || []).filter((sh) => {
      if (STATE.shipStatus !== 'all' && sh.status !== STATE.shipStatus) return false;
      if (STATE.shipWilaya && sh.wilaya !== STATE.shipWilaya) return false;
      return true;
    });
    const chips = [
      ['all', L('الكل', 'Tout')],
      ['pending', L('قيد التجهيز', 'En prép.')],
      ['shipped', L('في الطريق', 'Expédiée')],
      ['delivered', L('تم التسليم', 'Livrée')],
      ['returned', L('مرتجع', 'Retournée')]
    ];

    root.innerHTML = `
      ${renderQuickOpsHeroStrip(true)}

      <div class="m-kpis">
        <div class="m-kpi blue"><div class="m-kpi-head"><span class="m-kpi-lbl">${esc(L('في الانتظار / الطريق', 'En cours'))}</span><span class="m-kpi-ico">${ICONS.truck}</span></div><span class="m-kpi-val num">${(sum.shpPending || 0) + (sum.shpShipped || 0)}</span></div>
        <div class="m-kpi orange"><div class="m-kpi-head"><span class="m-kpi-lbl">${esc(L('تحصيل COD نشط', 'COD à encaisser'))}</span><span class="m-kpi-ico">${ICONS.pay}</span></div><span class="m-kpi-val">${fmtDA(sum.pendingCod || 0)}</span></div>
      </div>
      <div class="m-chips">
        ${chips.map(([k, lbl]) => `<button type="button" class="m-chip ${STATE.shipStatus === k ? 'active' : ''}" data-mshs="${k}">${esc(lbl)}</button>`).join('')}
      </div>
      <select class="m-sel" id="msh-wil">
        <option value="">${esc(L('كل الولايات (58 ولاية)', 'Toutes les Wilayas (58)'))}</option>
        ${(snap.wilayas || []).map((w) => `<option value="${w.c}" ${STATE.shipWilaya === w.c ? 'selected' : ''}>${esc(wilayaLabel(w.c))}</option>`).join('')}
      </select>
      <div class="m-list">
        ${ships.length ? ships.map((sh) => {
          const [cls, lbl] = shipStatusMeta(sh.status);
          return `
            <button type="button" class="m-item" data-msh="${esc(sh.id)}">
              <div class="m-item-top">
                <span class="m-item-title"><span class="num">${esc(sh.ref)}</span> · ${esc(dn(sh.name))}</span>
                <span class="m-badge ${cls}">${esc(lbl)}</span>
              </div>
              <div class="m-item-meta">
                <span>${esc(dn(wilayaLabel(sh.wilaya)))} · ${esc(dn(carrierLabel(sh.carrier)))}</span>
                <strong>${fmtDA(sh.cod)}</strong>
              </div>
            </button>`;
        }).join('') : `<div class="m-card" style="text-align:center;color:var(--muted);">${esc(L('لا توجد شحنات مطابقة', 'Aucune expédition correspondante'))}</div>`}
      </div>
    `;

    root.querySelectorAll('[data-mshs]').forEach((b) => {
      b.onclick = () => { STATE.shipStatus = b.dataset.mshs; render(); };
    });
    document.getElementById('msh-wil').onchange = (e) => { STATE.shipWilaya = e.target.value; render(); };
    const pNewOp = document.getElementById('p-new-op');
    if (pNewOp && window.QT_MOB_OPS) pNewOp.onclick = () => window.QT_MOB_OPS.openQuickLauncher();
    root.querySelectorAll('[data-pquick]').forEach((b) => {
      b.onclick = () => { if (window.QT_MOB_OPS) window.QT_MOB_OPS.openOpComposer(b.dataset.pquick); };
    });
    bindCommonClicks(root);
  }

  function renderDebts(root) {
    const snap = STATE.snap;
    const sum = snap.summary || {};
    const list = STATE.debtMode === 'cust'
      ? (snap.customers || []).filter((c) => !STATE.debtOnlyOpen || c.bal > 0).sort((a, b) => b.bal - a.bal)
      : (snap.suppliers || []).filter((s) => !STATE.debtOnlyOpen || s.bal > 0).sort((a, b) => b.bal - a.bal);

    root.innerHTML = `
      ${renderQuickOpsHeroStrip(true)}

      <div class="m-kpis">
        <div class="m-kpi red"><div class="m-kpi-head"><span class="m-kpi-lbl">${esc(L('ديون عند الزبائن', 'Créances clients'))}</span><span class="m-kpi-ico">${ICONS.wallet}</span></div><span class="m-kpi-val" style="color:var(--red);">${fmtDA(sum.custDebt || 0)}</span></div>
        <div class="m-kpi"><div class="m-kpi-head"><span class="m-kpi-lbl">${esc(L('مستحقات للموردين', 'Dettes fournisseurs'))}</span><span class="m-kpi-ico">${ICONS.pur}</span></div><span class="m-kpi-val">${fmtDA(sum.supDebt || 0)}</span></div>
      </div>
      <div style="display:flex;gap:8px;justify-content:space-between;align-items:center;flex-wrap:wrap;">
        <div class="m-chips">
          <button type="button" class="m-chip ${STATE.debtMode === 'cust' ? 'active' : ''}" id="md-cust">${esc(L('الزبائن والتجار', 'Clients & Gros'))}</button>
          <button type="button" class="m-chip ${STATE.debtMode === 'sup' ? 'active' : ''}" id="md-sup">${esc(L('الموردون', 'Fournisseurs'))}</button>
        </div>
        <label style="display:flex;align-items:center;gap:6px;font-size:12.5px;font-weight:600;cursor:pointer;">
          <input type="checkbox" id="md-open" ${STATE.debtOnlyOpen ? 'checked' : ''}>
          <span>${esc(L('أصحاب الرصيد فقط', 'Soldes > 0'))}</span>
        </label>
      </div>
      <div class="m-list">
        ${list.length ? list.map((row) => STATE.debtMode === 'cust' ? `
          <button type="button" class="m-item" data-mcust="${esc(row.id)}">
            <div class="m-ent-row">
              <div class="m-avatar ${row.type === 'gros' ? 'is-gros' : (row.type === 'mech' ? 'is-mech' : '')}">${esc(initialsOf(row.name, 'CL'))}</div>
              <div style="min-width:0;flex:1;display:grid;gap:3px;">
                <div class="m-item-top">
                  <span class="m-item-title">${esc(dn(row.name))}</span>
                  <strong style="color:${row.bal > 0 ? 'var(--red)' : 'var(--green)'};">${fmtDA(row.bal)}</strong>
                </div>
                <div class="m-item-meta"><span>${esc(dn(wilayaLabel(row.wilaya)))}</span><span class="num">${esc(row.phone || '—')}</span></div>
              </div>
            </div>
          </button>` : `
          <button type="button" class="m-item" data-msup="${esc(row.id)}">
            <div class="m-ent-row">
              <div class="m-avatar is-sup">${esc(initialsOf(row.name, 'FR'))}</div>
              <div style="min-width:0;flex:1;display:grid;gap:3px;">
                <div class="m-item-top">
                  <span class="m-item-title">${esc(dn(row.name))}</span>
                  <strong style="color:${row.bal > 0 ? 'var(--red)' : 'var(--green)'};">${fmtDA(row.bal)}</strong>
                </div>
                <div class="m-item-meta"><span class="num">${esc(row.phone || '—')}</span><span>${esc(L('مشتريات:', 'Achats :'))} ${fmtDA(row.tot)}</span></div>
              </div>
            </div>
          </button>`).join('') : `<div class="m-card" style="text-align:center;color:var(--muted);">${esc(L('لا توجد ذمم في هذه القائمة', 'Aucun compte dans cette liste'))}</div>`}
      </div>
    `;

    document.getElementById('md-cust').onclick = () => { STATE.debtMode = 'cust'; render(); };
    document.getElementById('md-sup').onclick = () => { STATE.debtMode = 'sup'; render(); };
    document.getElementById('md-open').onchange = (e) => { STATE.debtOnlyOpen = e.target.checked; render(); };
    const pNewOp = document.getElementById('p-new-op');
    if (pNewOp && window.QT_MOB_OPS) pNewOp.onclick = () => window.QT_MOB_OPS.openQuickLauncher();
    root.querySelectorAll('[data-pquick]').forEach((b) => {
      b.onclick = () => { if (window.QT_MOB_OPS) window.QT_MOB_OPS.openOpComposer(b.dataset.pquick); };
    });
    bindCommonClicks(root);
  }

  function renderFinance(root) {
    const snap = STATE.snap;
    const pl = (snap.pl && snap.pl[STATE.finRange]) || {};
    const ranges = [
      ['today', L('اليوم', 'Aujourd\'hui')],
      ['d7', L('7 أيام', '7 jours')],
      ['month', L('هذا الشهر', 'Ce mois')],
      ['all', L('الكل', 'Tout')]
    ];
    const maxProfit = Math.max(1, ...((pl.topItems || []).slice(0, 8).map((x) => Math.max(0, x.profit))));

    root.innerHTML = `
      <div class="m-chips">
        ${ranges.map(([k, lbl]) => `<button type="button" class="m-chip ${STATE.finRange === k ? 'active' : ''}" data-mfr="${k}">${esc(lbl)}</button>`).join('')}
      </div>
      <div class="m-card">
        <div class="m-card-head">
          <h3 class="m-card-title">${esc(L('ملخص الأرباح والخسائر', 'Compte de résultat (P&L)'))}</h3>
          <span class="m-badge b-navy num">${pl.salesCount || 0} ${esc(L('فاتورة', 'factures'))}</span>
        </div>
        <div class="m-kv">
          <div class="m-kv-row"><span>${esc(L('إجمالي المبيعات', 'Ventes brutes'))}</span><strong>${fmtDA(pl.grossSales || 0)}</strong></div>
          <div class="m-kv-row"><span>${esc(L('المرتجعات', 'Retours'))}</span><span style="color:var(--red);">-${fmtDA(pl.returnsTotal || 0)}</span></div>
          <div class="m-kv-row"><span>${esc(L('صافي المبيعات', 'Ventes nettes'))}</span><strong>${fmtDA(pl.netSales || 0)}</strong></div>
          <div class="m-kv-row"><span>${esc(L('تكلفة البضاعة المباعة', 'Coût d\'achat (COGS)'))}</span><span>-${fmtDA(pl.netCOGS || 0)}</span></div>
          <div class="m-kv-row"><span>${esc(L('المصاريف', 'Dépenses'))}</span><span style="color:var(--red);">-${fmtDA(pl.expenses || 0)}</span></div>
          <div class="m-kv-row" style="font-size:15px;"><strong>${esc(L('صافي الربح', 'Bénéfice net'))}</strong><strong style="color:${(pl.netProfit || 0) >= 0 ? 'var(--green)' : 'var(--red)'};">${fmtDA(pl.netProfit || 0)} (<span class="num">${pl.marginPct || 0}%</span>)</strong></div>
        </div>
      </div>

      <div class="m-card">
        <div class="m-card-head"><h3 class="m-card-title">${esc(L('أكثر القطع ربحية', 'Pièces les plus rentables'))}</h3></div>
        <div style="display:grid;gap:9px;">
          ${(pl.topItems || []).length ? pl.topItems.slice(0, 8).map((it) => {
            const pct = Math.max(4, Math.round((Math.max(0, it.profit) / maxProfit) * 100));
            return `
              <div>
                <div style="display:flex;justify-content:space-between;font-size:12.5px;gap:8px;">
                  <strong>${esc(dn(it.name))} <span class="num" style="color:var(--muted);">×${it.qty}</span></strong>
                  <strong>${fmtDA(it.profit)}</strong>
                </div>
                <div class="m-bar-bg"><div class="m-bar-fill" style="width:${pct}%;"></div></div>
              </div>`;
          }).join('') : `<div style="color:var(--muted);text-align:center;">${esc(L('لا توجد مبيعات في هذه الفترة', 'Aucune vente sur cette période'))}</div>`}
        </div>
      </div>

      <div class="m-card">
        <div class="m-card-head"><h3 class="m-card-title">${esc(L('المصاريف وطلبات الزبائن الناقصة', 'Dépenses & Demandes en attente'))}</h3></div>
        <div class="m-list">
          ${(snap.expenses || []).slice(0, 8).map((ex) => `
            <div class="m-item" style="cursor:default;">
              <div class="m-item-top"><span class="m-item-title">${esc(dn(ex.label))}</span><strong style="color:var(--red);">${fmtDA(ex.amt)}</strong></div>
              <div class="m-item-meta"><span class="num">${esc((ex.date || '').slice(0, 10))}</span><span>${esc(L('مصروف', 'Dépense'))}</span></div>
            </div>`).join('')}
          ${(snap.demands || []).filter((d) => !d.done).slice(0, 6).map((d) => `
            <div class="m-item" style="cursor:default;">
              <div class="m-item-top"><span class="m-item-title">${esc(dn(d.text))}</span><span class="m-badge b-amber">${esc(L('طلب ناقص', 'Demande'))}</span></div>
              <div class="m-item-meta"><span class="num">${esc(d.phone || '—')}</span><span class="num">${esc((d.date || '').slice(0, 10))}</span></div>
            </div>`).join('')}
          ${!(snap.expenses || []).length && !(snap.demands || []).filter((d) => !d.done).length ? `<div style="color:var(--muted);text-align:center;">${esc(L('لا توجد سجلات', 'Aucun enregistrement'))}</div>` : ''}
        </div>
      </div>

      <div class="m-card">
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="m-btn m-btn-primary" style="flex:1;" id="mf-sync">${esc(L('تحديث من السحابة', 'Actualiser'))}</button>
          <button type="button" class="m-btn m-btn-danger" id="mf-reset">${esc(L('فصل الهاتف', 'Déconnecter'))}</button>
        </div>
      </div>
    `;

    root.querySelectorAll('[data-mfr]').forEach((b) => {
      b.onclick = () => { STATE.finRange = b.dataset.mfr; render(); };
    });
    document.getElementById('mf-sync').onclick = async () => {
      try {
        await pullAndDecrypt();
        toast(L('تم التحديث بنجاح', 'Données à jour'));
        render();
      } catch (err) {
        toast(err && err.message ? err.message : L('تعذر التحديث', 'Erreur de synchro'));
      }
    };
    document.getElementById('mf-reset').onclick = () => {
      localStorage.removeItem(CACHE_KEY);
      localStorage.removeItem(PASS_KEY);
      STATE.passphrase = '';
      STATE.snap = null;
      render();
    };
  }

  function render() {
    syncHeaderChrome();
    const root = document.getElementById('m-view');
    if (!root) return;
    if (!STATE.snap) { renderConnectScreen(root); return; }
    if (STATE.query.trim()) { renderGlobalSearch(root); return; }
    if (STATE.tab === 'stock') renderStock(root);
    else if (STATE.tab === 'ops' && window.QT_MOB_OPS) window.QT_MOB_OPS.renderOpsTab(root);
    else if (STATE.tab === 'ship') renderShipments(root);
    else if (STATE.tab === 'debts') renderDebts(root);
    else if (STATE.tab === 'finance') renderFinance(root);
    else renderPulse(root);
  }

  async function init() {
    loadStoredState();
    syncHeaderChrome();

    if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    document.getElementById('m-btn-lang').onclick = () => {
      STATE.lang = STATE.lang === 'ar' ? 'fr' : 'ar';
      try { localStorage.setItem(LANG_KEY, STATE.lang); } catch {}
      render();
    };
    document.getElementById('m-btn-eye').onclick = () => {
      STATE.privacy = !STATE.privacy;
      syncHeaderChrome();
    };
    document.getElementById('m-btn-lock').onclick = () => {
      STATE.snap = null;
      STATE.passphrase = '';
      render();
    };
    document.getElementById('m-btn-refresh').onclick = async () => {
      try {
        await pullAndDecrypt();
        toast(L('تم التحديث بنجاح', 'Données synchronisées'));
        render();
      } catch (err) {
        toast(err && err.message ? err.message : L('تعذر التحديث', 'Échec de synchro'));
      }
    };

    const qInp = document.getElementById('m-q');
    const qClr = document.getElementById('m-qclr');
    qInp.oninput = () => {
      STATE.query = qInp.value;
      qClr.classList.toggle('hidden', !STATE.query);
      render();
    };
    qClr.onclick = () => {
      STATE.query = '';
      qInp.value = '';
      qClr.classList.add('hidden');
      render();
    };

    document.querySelectorAll('.m-tab[data-mtab]').forEach((b) => {
      b.onclick = () => {
        STATE.tab = b.dataset.mtab;
        STATE.query = '';
        qInp.value = '';
        qClr.classList.add('hidden');
        render();
      };
    });

    const fab = document.getElementById('m-fab');
    if (fab) fab.onclick = () => { if (window.QT_MOB_OPS) window.QT_MOB_OPS.openQuickLauncher(); };

    document.getElementById('m-sheet-close').onclick = closeSheet;
    document.getElementById('m-sheet').onclick = (e) => { if (e.target.id === 'm-sheet') closeSheet(); };

    // Auto-unlock cleanly if URL/config + saved passphrase are present
    if (STATE.cfg.u && STATE.cfg.k && STATE.cfg.v && STATE.passphrase) {
      try {
        await pullAndDecrypt({ silentError: true });
      } catch {}
    } else if (STATE.passphrase) {
      const cached = loadCachedEnvelope();
      if (cached && cached.payload) {
        try {
          STATE.snap = await decryptEnvelope(cached.payload, STATE.passphrase);
          STATE.offlineCached = true;
          if (window.QT_MOB_OPS && typeof window.QT_MOB_OPS.reconcileReceipts === 'function') {
            window.QT_MOB_OPS.reconcileReceipts(STATE.snap);
          }
        } catch {}
      }
    }
    render();
  }

  window.QT_MOB_CORE = {
    STATE,
    L,
    esc,
    arFold,
    dn,
    fmtNum,
    fmtDA,
    fmtDAText,
    fmtDT,
    initialsOf,
    ICONS,
    toast,
    wilayaLabel,
    carrierLabel,
    catLabel,
    unitLabel,
    u8ToB64,
    b64ToU8,
    encryptEnvelope,
    decryptEnvelope,
    openSheet,
    closeSheet,
    syncHeaderChrome,
    render
  };

  window.QT_MOBILE = {
    get state() { return STATE; },
    pullAndDecrypt,
    encryptEnvelope,
    decryptEnvelope,
    openProductSheet,
    openShipmentSheet,
    openCustomerSheet,
    openSupplierSheet,
    openSaleSheet,
    render
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
