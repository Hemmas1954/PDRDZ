(function () {
  'use strict';

  const OUTBOX_KEY = 'apdz_mob_outbox_v1';
  const DEL_KEY = 'apdz_mob_outbox_del_v1';

  const c = () => window.QT_MOB_CORE;
  const OP_UI = { filter: 'all', pushing: false };

  const KIND_META = {
    reminder: {
      ico: '\u{1F514}', bg: '#FEF2F2', fg: '#DC2626', cls: 'b-red', ar: 'طلب / تذكير للمسير', fr: 'Demande / Rappel Gérant',
      svg: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/><circle cx="19" cy="5" r="2.2" fill="currentColor" stroke="none"/></svg>'
    },
    sale: {
      ico: '\u{1F6D2}', bg: '#FFF7ED', fg: '#EA580C', cls: 'b-orange', ar: 'بيع / فاتورة', fr: 'Vente / Facture',
      svg: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>'
    },
    payment: {
      ico: '\u{1F4B5}', bg: '#F0FDF4', fg: '#15803D', cls: 'b-green', ar: 'قبض مال', fr: 'Encaissement',
      svg: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/></svg>'
    },
    purchase: {
      ico: '\u{1F4E6}', bg: '#EFF6FF', fg: '#1D4ED8', cls: 'b-blue', ar: 'شراء / تزويد', fr: 'Achat / Entrée',
      svg: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>'
    },
    sup_pay: {
      ico: '\u{1F3ED}', bg: '#EEF2FF', fg: '#3730A3', cls: 'b-navy', ar: 'دفع لمورد', fr: 'Paiement fourn.',
      svg: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>'
    },
    return: {
      ico: '\u21A9\uFE0F', bg: '#FEF2F2', fg: '#DC2626', cls: 'b-red', ar: 'إرجاع سلعة', fr: 'Retour client',
      svg: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/></svg>'
    },
    agreement: {
      ico: '\u{1F91D}', bg: '#FFFBEB', fg: '#B45309', cls: 'b-amber', ar: 'اتفاق / مهمة', fr: 'Accord / Tâche',
      svg: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>'
    },
    customer: {
      ico: '\u{1F464}', bg: '#F1F5F9', fg: '#0B1730', cls: 'b-navy', ar: 'زبون جديد', fr: 'Nouveau client',
      svg: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>'
    },
    demand: {
      ico: '\u{1F50D}', bg: '#FFFBEB', fg: '#B45309', cls: 'b-amber', ar: 'طلب قطعة ناقصة', fr: 'Demande pièce',
      svg: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>'
    },
    expense: {
      ico: '\u{1F4B8}', bg: '#FFF1F2', fg: '#E11D48', cls: 'b-red', ar: 'مصروف ميداني', fr: 'Dépense',
      svg: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M8 10h8"/><path d="M8 14h5"/></svg>'
    }
  };

  function genOpId() {
    return `op_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
  }

  function dataUrlByteSize(dataUrl) {
    const idx = String(dataUrl || '').indexOf(',');
    if (idx < 0) return 0;
    const b64 = String(dataUrl).slice(idx + 1);
    return Math.floor((b64.length * 3) / 4);
  }

  async function compressAttachmentImage(file) {
    if (!file) throw new Error('No file');
    let src = null;
    let revokeUrl = '';
    if (typeof createImageBitmap === 'function') {
      try { src = await createImageBitmap(file); } catch { src = null; }
    }
    if (!src) {
      revokeUrl = URL.createObjectURL(file);
      src = await new Promise((resolve, reject) => {
        const im = new Image();
        im.onload = () => resolve(im);
        im.onerror = () => reject(new Error('Image load failed'));
        im.src = revokeUrl;
      });
    }
    try {
      const origW = src.width || 1;
      const origH = src.height || 1;
      const renderAt = (maxDim, q) => {
        const sc = Math.min(1, maxDim / Math.max(origW, origH));
        const w = Math.max(1, Math.round(origW * sc));
        const h = Math.max(1, Math.round(origH * sc));
        const cv = document.createElement('canvas');
        cv.width = w;
        cv.height = h;
        const ctx = cv.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(src, 0, 0, w, h);
        const dataUrl = cv.toDataURL('image/jpeg', q);
        return { dataUrl, bytes: dataUrlByteSize(dataUrl), w, h };
      };
      let res = renderAt(1280, 0.74);
      const qualities = [0.60, 0.48, 0.36];
      for (let i = 0; i < qualities.length && res.bytes > 95 * 1024; i += 1) {
        res = renderAt(1280, qualities[i]);
      }
      if (res.bytes > 95 * 1024) res = renderAt(920, 0.55);
      return {
        id: `att_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
        name: String(file.name || 'bon_commande.jpg').replace(/\.[^.]+$/, '') + '.jpg',
        dataUrl: res.dataUrl,
        bytes: res.bytes,
        w: res.w,
        h: res.h,
        createdAt: new Date().toISOString()
      };
    } finally {
      if (src && typeof src.close === 'function') src.close();
      if (revokeUrl) URL.revokeObjectURL(revokeUrl);
    }
  }

  function loadOutbox() {
    try {
      const raw = JSON.parse(localStorage.getItem(OUTBOX_KEY) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch { return []; }
  }

  function saveOutbox(list) {
    try { localStorage.setItem(OUTBOX_KEY, JSON.stringify(list)); } catch {}
  }

  function loadDeletedSet() {
    try {
      const raw = JSON.parse(localStorage.getItem(DEL_KEY) || '[]');
      return new Set(Array.isArray(raw) ? raw : []);
    } catch { return new Set(); }
  }

  function addDeletedId(id) {
    try {
      const s = loadDeletedSet();
      s.add(id);
      localStorage.setItem(DEL_KEY, JSON.stringify(Array.from(s).slice(-200)));
    } catch {}
  }

  function pendingCount() {
    return loadOutbox().filter((x) => !x.deletedByOwner && (x.pcStatus || 'pending') === 'pending').length;
  }

  function calcOpAmount(op) {
    if (!op) return 0;
    if (op.kind === 'sale') {
      const sub = (op.items || []).reduce((a, it) => a + (Number(it.price) || 0) * (Number(it.qty) || 1), 0);
      return Math.max(0, Math.round(sub - (Number(op.disc) || 0) + (op.shipEnabled ? (Number(op.shipCost) || 0) : 0)));
    }
    if (op.kind === 'purchase') {
      return Math.round((op.items || []).reduce((a, it) => a + (Number(it.buy) || 0) * (Number(it.qty) || 1), 0));
    }
    if (op.kind === 'return') {
      return Math.round((op.items || []).reduce((a, it) => a + (Number(it.price) || 0) * (Number(it.qty) || 1), 0));
    }
    return Math.round(Number(op.amount) || 0);
  }

  function buildOpSummaryLine(op) {
    const { L, dn, wilayaLabel } = c();
    if (op.kind === 'sale') {
      const cnt = (op.items || []).reduce((a, i) => a + (Number(i.qty) || 1), 0);
      const who = op.customerName ? dn(op.customerName) : L('زبون عادي', 'Comptant');
      const ship = op.shipEnabled && op.shipWilaya ? ` · ${wilayaLabel(op.shipWilaya)}` : '';
      return `${who} · ${cnt} ${L('قطعة', 'pcs')}${ship}`;
    }
    if (op.kind === 'purchase') {
      const cnt = (op.items || []).reduce((a, i) => a + (Number(i.qty) || 1), 0);
      const who = op.supplierName ? dn(op.supplierName) : L('شراء عام', 'Achat divers');
      return `${who} · ${cnt} ${L('قطعة', 'pcs')}`;
    }
    if (op.kind === 'payment') {
      return `${op.customerName ? dn(op.customerName) : L('زبون', 'Client')}${op.note ? ` · ${dn(op.note)}` : ''}`;
    }
    if (op.kind === 'sup_pay') {
      return `${op.supplierName ? dn(op.supplierName) : L('مورد', 'Fournisseur')}${op.note ? ` · ${dn(op.note)}` : ''}`;
    }
    if (op.kind === 'return') {
      const cnt = (op.items || []).reduce((a, i) => a + (Number(i.qty) || 1), 0);
      return `${op.customerName ? dn(op.customerName) : L('مرتجع', 'Retour')} · ${cnt} ${L('قطعة', 'pcs')}`;
    }
    if (op.kind === 'customer') {
      return `${dn(op.customerName || '')}${op.customerWilaya ? ` · ${wilayaLabel(op.customerWilaya)}` : ''}${op.customerPhone ? ` · ${op.customerPhone}` : ''}`;
    }
    if (op.kind === 'demand') {
      return `${dn(op.partName || op.title || '')} (×${op.qty || 1})${op.customerName ? ` · ${dn(op.customerName)}` : ''}`;
    }
    if (op.kind === 'agreement') {
      return `${dn(op.title || '')}${op.customerName ? ` — ${dn(op.customerName)}` : ''}${op.agreeDue ? ` (${op.agreeDue})` : ''}`;
    }
    if (op.kind === 'reminder') {
      const urg = op.urgency === 'urgent' ? `⚡ ${L('عاجل', 'Urgent')} · ` : (op.urgency === 'scheduled' ? `⏰ ` : '');
      const who = op.customerName ? ` — ${dn(op.customerName)}` : (op.supplierName ? ` — ${dn(op.supplierName)}` : '');
      const when = op.agreeDue ? ` (${op.agreeDue}${op.dueTime ? ` ${op.dueTime}` : ''})` : '';
      return `${urg}${dn(op.title || op.note || L('طلب للمسير', 'Demande gérant'))}${who}${when}`;
    }
    return dn(op.title || op.note || L('مصروف', 'Dépense'));
  }

  function reconcileReceipts(snap) {
    if (!snap || !snap.opReceipts || typeof snap.opReceipts !== 'object') return false;
    const list = loadOutbox();
    let changed = false;
    for (let i = 0; i < list.length; i += 1) {
      const op = list[i];
      const r = snap.opReceipts[op.id];
      if (!r) continue;
      if (
        op.pcStatus !== r.status
        || op.appliedRef !== (r.appliedRef || '')
        || op.desktopNote !== (r.desktopNote || '')
        || Boolean(op.acknowledged) !== Boolean(r.ack)
        || (Boolean(r.imgCleared) && Array.isArray(op.attachments) && op.attachments.length > 0)
      ) {
        op.pcStatus = r.status || 'pending';
        op.appliedRef = r.appliedRef || '';
        op.desktopNote = r.desktopNote || '';
        op.editedByDesktop = Boolean(r.edited);
        op.resolvedAt = r.resolvedAt || '';
        op.acknowledged = Boolean(r.ack);
        op.acknowledgedAt = r.ackAt || '';
        if (r.imgCleared && Array.isArray(op.attachments) && op.attachments.length) {
          op.attachments = [];
          op.attachmentsCleared = true;
        }
        changed = true;
      }
    }
    if (changed) saveOutbox(list);
    return changed;
  }

  async function pushOutbox({ silent = false } = {}) {
    const { STATE, L, encryptEnvelope, toast, syncHeaderChrome } = c();
    const { u, k, v } = STATE.cfg;
    const pass = STATE.passphrase;
    if (!u || !k || !v || !pass) {
      if (!silent) toast(L('محفوظ بالهاتف — فعّل السحابة لإرسال العمليات', 'Sauvegardé localement — cloud requis pour l\'envoi'));
      return { ok: false, offline: true };
    }

    OP_UI.pushing = true;
    try {
      const ops = loadOutbox().filter((x) => !x.deletedByOwner);
      const payloadObj = {
        type: 'owner_ops_v1',
        v: 1,
        updatedAt: new Date().toISOString(),
        ops
      };
      const env = await encryptEnvelope(payloadObj, pass);
      const opsVault = `${v}_ops`;
      const endpoint = `${u}/rest/v1/autoparts_snapshots?on_conflict=vault_id`;
      const row = {
        vault_id: opsVault,
        schema_v: 1,
        hash: `${ops.length}_${Date.now()}`,
        payload: env,
        updated_at: new Date().toISOString()
      };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          apikey: k,
          Authorization: `Bearer ${k}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates,return=minimal'
        },
        body: JSON.stringify(row)
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const cur = loadOutbox();
      cur.forEach((op) => { if (!op.deletedByOwner) op.syncState = 'sent'; });
      saveOutbox(cur);
      syncHeaderChrome();
      if (!silent) toast(L('تم تشفير وإرسال العمليات إلى المحل بنجاح', 'Opérations chiffrées et envoyées au magasin'));
      return { ok: true, count: ops.length };
    } catch (err) {
      if (!silent) toast(L('محفوظ على الهاتف — تعذر الإرسال السحابي حالياً', 'Sauvegardé localement — échec envoi cloud'));
      return { ok: false, error: err && err.message ? err.message : String(err) };
    } finally {
      OP_UI.pushing = false;
    }
  }

  async function syncWithCloud(snap, opts = {}) {
    const { STATE, decryptEnvelope, syncHeaderChrome } = c();
    const { u, k, v } = STATE.cfg;
    const pass = STATE.passphrase;
    reconcileReceipts(snap);

    if (u && k && v && pass) {
      try {
        const endpoint = `${u}/rest/v1/autoparts_snapshots?vault_id=eq.${encodeURIComponent(`${v}_ops`)}&select=payload,updated_at`;
        const res = await fetch(endpoint, { headers: { apikey: k, Authorization: `Bearer ${k}` }, cache: 'no-store' });
        if (res.ok) {
          const rows = await res.json();
          if (Array.isArray(rows) && rows.length && rows[0].payload) {
            const dec = await decryptEnvelope(rows[0].payload, pass);
            const remoteOps = Array.isArray(dec && dec.ops) ? dec.ops : [];
            const delSet = loadDeletedSet();
            const local = loadOutbox();
            const localById = new Map(local.map((x) => [x.id, x]));
            let merged = false;
            remoteOps.forEach((rop) => {
              if (!rop || !rop.id || delSet.has(rop.id)) return;
              if (!localById.has(rop.id)) {
                local.push({ ...rop, syncState: 'sent' });
                merged = true;
              }
            });
            if (merged) {
              local.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
              saveOutbox(local);
              reconcileReceipts(snap);
            }
          }
        }
      } catch {}

      if (loadOutbox().some((x) => x.syncState !== 'sent' && !x.deletedByOwner)) {
        await pushOutbox({ silent: Boolean(opts.silent) });
      }
    }
    syncHeaderChrome();
  }

  async function exportOpsFile() {
    const { STATE, L, encryptEnvelope, toast } = c();
    if (!STATE.passphrase) { toast(L('كلمة سر التشفير مطلوبة', 'Mot de passe requis')); return; }
    const ops = loadOutbox().filter((x) => !x.deletedByOwner);
    const env = await encryptEnvelope({ type: 'owner_ops_v1', v: 1, updatedAt: new Date().toISOString(), ops }, STATE.passphrase);
    const blob = new Blob([JSON.stringify({ type: 'autoparts_dz_ops', schema_v: 1, payload: env }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `owner-ops-${new Date().toISOString().slice(0, 10)}.apdzops`;
    a.click();
    toast(L('تم تحميل ملف العمليات المشفر (.apdzops)', 'Fichier .apdzops exporté'));
  }

  function openQuickLauncher() {
    const { L, esc, openSheet } = c();
    const order = ['reminder', 'sale', 'payment', 'purchase', 'sup_pay', 'return', 'agreement', 'customer', 'demand', 'expense'];
    openSheet(L('تسجيل عملية ميدانية جديدة', 'Nouvelle opération du Patron'), `
      <div style="font-size:12.5px;color:var(--muted);line-height:1.55;">
        ${esc(L('سجّل أي عملية بيع، قبض مال، شراء، إرجاع أو طلب/تذكير للمسير — ستظهر فوراً في البرنامج عند توفره أو عودته.', 'Enregistrez une vente, encaissement, achat, ou laissez une demande/rappel au gérant en son absence.'))}
      </div>
      <div class="m-op-grid">
        ${order.map((k) => {
          const m = KIND_META[k];
          const wide = k === 'reminder';
          return `
            <button type="button" class="m-op-tile ${wide ? 'is-wide' : ''}" data-qkind="${k}">
              <span class="m-op-tile-ico" style="background:${m.bg};color:${m.fg};">${m.svg}</span>
              <span style="display:grid;gap:2px;">
                <span>${esc(L(m.ar, m.fr))}</span>
                ${wide ? `<span style="font-size:11px;font-weight:500;color:var(--muted);">${esc(L('اترك رسالة، مهمة أو تذكير للمسير إذا كان غائباً أو مشغولاً', 'Laisser une consigne ou rappel urgent pour le gérant'))}</span>` : ''}
              </span>
            </button>`;
        }).join('')}
      </div>
    `, () => {
      document.querySelectorAll('#m-sheet-body [data-qkind]').forEach((b) => {
        b.onclick = () => openOpComposer(b.dataset.qkind);
      });
    });
  }

  function openOpComposer(kind, prefill = {}, existingOp = null) {
    const { STATE, L, esc, arFold, dn, fmtDA, initialsOf, wilayaLabel, carrierLabel, toast, openSheet, closeSheet, syncHeaderChrome, render } = c();
    const snap = STATE.snap || {};
    const m = KIND_META[kind] || KIND_META.agreement;
    const isEdit = Boolean(existingOp);
    const today = new Date().toISOString().slice(0, 10);

    const custs = snap.customers || [];
    const sups = snap.suppliers || [];
    const prods = snap.products || [];
    const wilayas = snap.wilayas || [];
    const carriers = snap.carriers || [];

    const draft = existingOp ? JSON.parse(JSON.stringify(existingOp)) : {
      id: genOpId(),
      kind,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      opDate: today,
      title: prefill.title || '',
      customerId: prefill.customer ? prefill.customer.id : '',
      customerName: prefill.customer ? prefill.customer.name : '',
      customerPhone: prefill.customer ? prefill.customer.phone : '',
      customerWilaya: (prefill.customer && prefill.customer.wilaya) || (snap.shop && snap.shop.wilaya) || '16',
      customerTier: (prefill.customer && prefill.customer.type) || 'gros',
      supplierId: prefill.supplier ? prefill.supplier.id : '',
      supplierName: prefill.supplier ? prefill.supplier.name : '',
      supplierPhone: prefill.supplier ? prefill.supplier.phone : '',
      items: [],
      disc: 0,
      shipEnabled: false,
      shipWilaya: (prefill.customer && prefill.customer.wilaya) || (snap.shop && snap.shop.wilaya) || '16',
      shipCarrier: 'yalidine',
      shipParcels: 1,
      shipCost: 0,
      paymentMode: 'cash',
      paidAmount: '',
      returnMode: 'cash',
      returnBack: true,
      reason: '',
      amount: prefill.amount !== undefined ? prefill.amount : '',
      qty: prefill.qty || 1,
      partName: prefill.partName || '',
      partRef: prefill.partRef || '',
      veh: '',
      agreeDue: today,
      dueTime: prefill.dueTime || '',
      urgency: prefill.urgency || 'normal',
      targetEntityType: prefill.supplier ? 'sup' : (prefill.customer ? 'cust' : (kind === 'reminder' ? 'none' : '')),
      attachments: [],
      attachmentsCleared: false,
      note: '',
      pcStatus: 'pending',
      acknowledged: false,
      acknowledgedAt: '',
      syncState: 'queued'
    };

    if (!isEdit && prefill.product) {
      const p = prefill.product;
      const isTier = draft.customerTier === 'gros' || draft.customerTier === 'mech';
      const uPrice = kind === 'purchase' ? (Number(p.buy) || 0) : (isTier && p.mech > 0 ? Number(p.mech) : Number(p.sell) || 0);
      draft.items.push({
        pid: p.id, name: p.name, ref: p.ref || '', qty: 1,
        price: kind === 'purchase' ? (Number(p.mech) || Number(p.sell) || 0) : uPrice,
        buy: Number(p.buy) || 0
      });
    }

    const isCartKind = kind === 'sale' || kind === 'purchase' || kind === 'return';
    const pickerState = { mode: '', query: '' };

    const renderEntityOptions = (kindKey) => {
      const entities = kindKey === 'sup' ? sups : custs;
      const selectedId = kindKey === 'sup' ? draft.supplierId : draft.customerId;
      const freeLabel = kindKey === 'sup'
        ? L('-- مورد غير مسجل / كتابة الاسم --', '-- Saisie libre --')
        : L('-- زبون عادي / كتابة اسم جديد --', '-- Comptant / Saisie libre --');
      const fq = arFold(pickerState.query.trim());
      const filtered = entities.filter((ent) => {
        if (!fq) return true;
        const hay = arFold(`${ent.name || ''} ${ent.phone || ''} ${ent.wilaya ? wilayaLabel(ent.wilaya) : ''}`);
        return hay.includes(fq);
      });
      return `
        <button type="button" class="m-picker-opt ${!selectedId ? 'selected' : ''}" data-pick-ent="${kindKey}" data-eid="">
          <span style="display:flex;align-items:center;gap:9px;min-width:0;">
            <span class="m-avatar" style="width:30px;height:30px;font-size:12px;">+</span>
            <strong style="font-size:12.5px;color:var(--navy);">${esc(freeLabel)}</strong>
          </span>
        </button>
        ${filtered.slice(0, 60).map((ent) => {
          const bal = Number(ent.bal) || 0;
          const avCls = kindKey === 'sup' ? 'is-sup' : (ent.type === 'mech' ? 'is-mech' : (ent.type === 'gros' ? 'is-gros' : ''));
          return `
            <button type="button" class="m-picker-opt ${selectedId === ent.id ? 'selected' : ''}" data-pick-ent="${kindKey}" data-eid="${esc(ent.id)}">
              <span style="display:flex;align-items:center;gap:9px;min-width:0;flex:1;">
                <span class="m-avatar ${avCls}" style="width:32px;height:32px;font-size:11px;">${esc(initialsOf(ent.name))}</span>
                <span style="display:grid;min-width:0;">
                  <strong style="font-size:12.8px;color:var(--navy);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(dn(ent.name))}</strong>
                  <span style="font-size:11px;color:var(--muted);">${esc([ent.wilaya ? wilayaLabel(ent.wilaya) : '', ent.phone || ''].filter(Boolean).join(' · ') || '—')}</span>
                </span>
              </span>
              ${bal !== 0 ? `<span class="m-badge ${bal > 0 ? 'b-red' : 'b-green'}">${fmtDA(bal)}</span>` : `<span style="font-size:11px;color:var(--muted);">0</span>`}
            </button>`;
        }).join('')}
        ${!filtered.length ? `<div style="text-align:center;padding:12px;font-size:12px;color:var(--muted);">${esc(L('لا توجد نتائج مطابقة', 'Aucun résultat correspondant'))}</div>` : ''}
      `;
    };

    const renderEntityPicker = ({ kindKey, selectedObj, label, freeLabel, balanceLabel }) => {
      const isOpen = pickerState.mode === kindKey;
      const selectedName = selectedObj ? dn(selectedObj.name) : freeLabel;
      const selectedAvatarCls = selectedObj
        ? (kindKey === 'sup' ? 'is-sup' : (selectedObj.type === 'mech' ? 'is-mech' : (selectedObj.type === 'gros' ? 'is-gros' : '')))
        : '';
      return `
        <div class="m-field">
          <label>${esc(label)}</label>
          <button type="button" class="m-picker-btn ${isOpen ? 'open' : ''}" data-open-pick="${kindKey}">
            <span style="display:flex;align-items:center;gap:9px;min-width:0;flex:1;">
              <span class="m-avatar ${selectedAvatarCls}" style="width:32px;height:32px;border-radius:10px;font-size:11.5px;">${selectedObj ? esc(initialsOf(selectedObj.name)) : '+'}</span>
              <span style="display:grid;min-width:0;">
                <strong style="font-size:13px;color:var(--navy);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(selectedName)}</strong>
                ${selectedObj && selectedObj.wilaya ? `<span style="font-size:11px;color:var(--muted);">${esc(wilayaLabel(selectedObj.wilaya))}</span>` : ''}
              </span>
            </span>
            <span style="display:flex;align-items:center;gap:7px;flex-shrink:0;">
              ${selectedObj && Number(selectedObj.bal) !== 0 ? `<span class="m-badge ${Number(selectedObj.bal) > 0 ? 'b-red' : 'b-green'}">${fmtDA(selectedObj.bal)}</span>` : ''}
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="var(--muted)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="${isOpen ? '18 15 12 9 6 15' : '6 9 12 15 18 9'}"/></svg>
            </span>
          </button>
          ${selectedObj ? `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:11.8px;font-weight:700;padding:4px 2px 0;color:${selectedObj.bal > 0 ? 'var(--red)' : 'var(--green)'};">
              <span style="display:inline-flex;align-items:center;gap:6px;"><span>${esc(balanceLabel)}</span>${fmtDA(selectedObj.bal)}</span>
              ${selectedObj.wilaya ? `<span style="color:var(--muted);font-weight:600;">${esc(wilayaLabel(selectedObj.wilaya))}</span>` : ''}
            </div>` : ''}
          ${isOpen ? `
            <div class="m-picker-panel">
              <input class="m-inp" id="mop-pick-q" value="${esc(pickerState.query)}" placeholder="${esc(L('ابحث بالاسم، الهاتف أو الولاية...', 'Rechercher par nom, tél ou wilaya...'))}" style="min-height:38px;">
              <div class="m-picker-list" id="mop-pick-list">${renderEntityOptions(kindKey)}</div>
            </div>` : ''}
        </div>
      `;
    };

    const buildBody = () => {
      const custHintObj = custs.find((x) => x.id === draft.customerId);
      const supHintObj = sups.find((x) => x.id === draft.supplierId);
      const remTarget = draft.targetEntityType || (draft.supplierId ? 'sup' : (draft.customerId ? 'cust' : 'none'));
      const showCust = kind === 'sale' || kind === 'payment' || kind === 'return' || kind === 'agreement' || kind === 'demand' || (kind === 'reminder' && remTarget === 'cust');
      const showSup = kind === 'purchase' || kind === 'sup_pay' || (kind === 'reminder' && remTarget === 'sup');
      const remPresets = [
        L('اتصل بالزبون عند العودة', 'Rappeler le client dès retour'),
        L('جهّز هذه الطلبية للشحن', 'Préparer cette commande'),
        L('تواصل معي فور توفرك', 'Me rappeler dès disponible'),
        L('تأكيد دفع / استلام مبلغ', 'Vérifier paiement / caisse')
      ];

      return `
        <div style="display:grid;gap:10px;">
          ${kind === 'reminder' ? `
            <div class="m-field">
              <label>${esc(L('درجة الأولوية / النوع', 'Priorité / Type'))}</label>
              <div class="m-pri-row">
                <button type="button" class="m-pri-chip ${draft.urgency === 'urgent' ? 'active is-urg' : ''}" data-mpri="urgent">&#9889; ${esc(L('عاجل جداً', 'Urgent'))}</button>
                <button type="button" class="m-pri-chip ${(draft.urgency || 'normal') === 'normal' ? 'active' : ''}" data-mpri="normal">&#128203; ${esc(L('طلب عمل', 'Demande'))}</button>
                <button type="button" class="m-pri-chip ${draft.urgency === 'scheduled' ? 'active' : ''}" data-mpri="scheduled">&#9200; ${esc(L('تذكير بموعد', 'Rappel daté'))}</button>
              </div>
            </div>
            <div class="m-field">
              <label>${esc(L('اختصارات سريعة', 'Modèles rapides'))}</label>
              <div class="m-preset-row">
                ${remPresets.map((pt) => `<button type="button" class="m-preset-chip" data-mpreset="${esc(pt)}">${esc(pt)}</button>`).join('')}
              </div>
            </div>
            <div class="m-field">
              <label>${esc(L('عنوان الطلب أو التذكير', 'Objet de la demande / rappel'))}</label>
              <input class="m-inp" id="mop-title" value="${esc(draft.title)}" placeholder="${esc(L('مثال: اتصل بسليم بخصوص طلبية سطيف...', 'Ex : Contacter Karim pour sa commande...'))}">
            </div>
            <div style="display:grid;grid-template-columns:1fr 120px;gap:8px;">
              <div class="m-field"><label>${esc(L('التاريخ المطلوب', 'Date cible'))}</label><input type="date" class="m-inp num" id="mop-due" value="${esc(draft.agreeDue || today)}"></div>
              <div class="m-field"><label>${esc(L('الساعة (اختياري)', 'Heure (opt.)'))}</label><input type="time" class="m-inp num" id="mop-dtime" value="${esc(draft.dueTime || '')}"></div>
            </div>
            <div class="m-field">
              <label>${esc(L('مرتبط بـ (اختياري)', 'Lié à un tiers (opt.)'))}</label>
              <div class="m-pri-row">
                <button type="button" class="m-pri-chip ${remTarget === 'none' ? 'active' : ''}" data-mtarget="none">${esc(L('بدون طرف', 'Aucun'))}</button>
                <button type="button" class="m-pri-chip ${remTarget === 'cust' ? 'active' : ''}" data-mtarget="cust">${esc(L('زبون / تاجر', 'Client'))}</button>
                <button type="button" class="m-pri-chip ${remTarget === 'sup' ? 'active' : ''}" data-mtarget="sup">${esc(L('مورد', 'Fournisseur'))}</button>
              </div>
            </div>
          ` : ''}

          ${showCust ? `
            ${renderEntityPicker({
              kindKey: 'cust',
              selectedObj: custHintObj,
              label: L('الزبون / التاجر', 'Client / Revendeur'),
              freeLabel: L('-- زبون عادي / كتابة اسم جديد --', '-- Comptant / Saisie libre --'),
              balanceLabel: L('الرصيد الحالي:', 'Solde actuel :')
            })}
            ${!draft.customerId ? `
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                <input class="m-inp" id="mop-cname" value="${esc(draft.customerName || '')}" placeholder="${esc(L('اسم الزبون (اختياري)...', 'Nom du client...'))}">
                <input class="m-inp num" id="mop-cphone" value="${esc(draft.customerPhone || '')}" placeholder="${esc(L('رقم الهاتف...', 'Téléphone...'))}">
              </div>` : ''}
          ` : ''}

          ${showSup ? `
            ${renderEntityPicker({
              kindKey: 'sup',
              selectedObj: supHintObj,
              label: L('المورد', 'Fournisseur'),
              freeLabel: L('-- مورد غير مسجل / كتابة الاسم --', '-- Saisie libre --'),
              balanceLabel: L('المستحق للمورد:', 'Reste dû :')
            })}
            ${!draft.supplierId ? `
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                <input class="m-inp" id="mop-sname" value="${esc(draft.supplierName || '')}" placeholder="${esc(L('اسم المورد...', 'Nom fournisseur...'))}">
                <input class="m-inp num" id="mop-sphone" value="${esc(draft.supplierPhone || '')}" placeholder="${esc(L('الهاتف...', 'Téléphone...'))}">
              </div>` : ''}
          ` : ''}

          ${kind === 'customer' ? `
            <div class="m-field"><label>${esc(L('اسم الزبون / المحل', 'Nom / Société'))}</label><input class="m-inp" id="mop-cname" value="${esc(draft.customerName)}" placeholder="${esc(L('مثال: EURL Auto Pièces...', 'Ex : EURL Auto Pièces...'))}"></div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <div class="m-field">
                <label>${esc(L('الفئة', 'Tarif'))}</label>
                <select class="m-sel" id="mop-ctier">
                  <option value="gros" ${draft.customerTier === 'gros' ? 'selected' : ''}>${esc(L('تاجر جملة', 'Grossiste'))}</option>
                  <option value="mech" ${draft.customerTier === 'mech' ? 'selected' : ''}>${esc(L('ميكانيكي / ورشة', 'Mécanicien'))}</option>
                  <option value="part" ${draft.customerTier === 'part' ? 'selected' : ''}>${esc(L('زبون عادي', 'Détail'))}</option>
                </select>
              </div>
              <div class="m-field"><label>${esc(L('الهاتف', 'Téléphone'))}</label><input class="m-inp num" id="mop-cphone" value="${esc(draft.customerPhone)}" placeholder="0555..."></div>
            </div>
            <div class="m-field">
              <label>${esc(L('الولاية (58 ولاية)', 'Wilaya'))}</label>
              <select class="m-sel" id="mop-cwil">
                ${wilayas.map((w) => `<option value="${esc(w.c)}" ${draft.customerWilaya === w.c ? 'selected' : ''}>${esc(wilayaLabel(w.c))}</option>`).join('')}
              </select>
            </div>
          ` : ''}

          ${kind === 'demand' ? `
            <div class="m-field"><label>${esc(L('القطعة المطلوبة', 'Pièce demandée'))}</label><input class="m-inp" id="mop-pname" value="${esc(draft.partName)}" placeholder="${esc(L('مثال: Turbo Clio 4 1.5 dCi', 'Ex : Turbo Clio 4 1.5 dCi'))}"></div>
            <div style="display:grid;grid-template-columns:1fr 1fr 84px;gap:8px;">
              <div class="m-field"><label>${esc(L('المرجع', 'Référence'))}</label><input class="m-inp num" id="mop-pref" value="${esc(draft.partRef)}" placeholder="OEM"></div>
              <div class="m-field"><label>${esc(L('السيارة', 'Véhicule'))}</label><input class="m-inp" id="mop-veh" value="${esc(draft.veh)}" placeholder="Symbol / 208..."></div>
              <div class="m-field"><label>${esc(L('الكمية', 'Qté'))}</label><input type="number" min="1" class="m-inp num" id="mop-dqty" value="${draft.qty || 1}"></div>
            </div>
            <div class="m-field"><label>${esc(L('السعر المتفق عليه (اختياري)', 'Prix convenu (DA, opt.)'))}</label><input type="number" min="0" class="m-inp num" id="mop-amt" value="${esc(draft.amount)}" placeholder="0"></div>
          ` : ''}

          ${kind === 'reminder' ? `
            <div class="m-field"><label>${esc(L('مبلغ متعلق بالطلب (دج - اختياري)', 'Montant associé (DA, opt.)'))}</label><input type="number" min="0" class="m-inp num" id="mop-amt" value="${esc(draft.amount)}" placeholder="0"></div>
          ` : ''}

          ${kind === 'agreement' ? `
            <div class="m-field"><label>${esc(L('عنوان الاتفاق / المهمة للمحل', 'Objet de l\'accord / Tâche'))}</label><input class="m-inp" id="mop-title" value="${esc(draft.title)}" placeholder="${esc(L('مثال: خصم 5% + تجهيز طلبية الفلاتر', 'Ex : Remise 5% + prép. commande filtres'))}"></div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <div class="m-field"><label>${esc(L('القيمة / المبلغ (اختياري)', 'Montant (DA, opt.)'))}</label><input type="number" min="0" class="m-inp num" id="mop-amt" value="${esc(draft.amount)}" placeholder="0"></div>
              <div class="m-field"><label>${esc(L('تاريخ الموعد / التنفيذ', 'Échéance'))}</label><input type="date" class="m-inp num" id="mop-due" value="${esc(draft.agreeDue || today)}"></div>
            </div>
          ` : ''}

          ${kind === 'expense' ? `
            <div class="m-field"><label>${esc(L('بيان المصروف', 'Libellé de la dépense'))}</label><input class="m-inp" id="mop-title" value="${esc(draft.title)}" placeholder="${esc(L('مثال: بنزين / مصاريف شحن / غذاء عمل', 'Ex : Carburant / Frais route / Transport'))}"></div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <div class="m-field"><label>${esc(L('المبلغ (دج)', 'Montant (DA)'))}</label><input type="number" min="1" class="m-inp num" id="mop-amt" value="${esc(draft.amount)}" placeholder="0"></div>
              <div class="m-field"><label>${esc(L('التاريخ', 'Date'))}</label><input type="date" class="m-inp num" id="mop-date" value="${esc(draft.opDate || today)}"></div>
            </div>
          ` : ''}

          ${(kind === 'payment' || kind === 'sup_pay') ? `
            <div class="m-field">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <label>${esc(L('المبلغ المقبوض / المدفوع (دج)', 'Montant (DA)'))}</label>
                ${((custHintObj && custHintObj.bal > 0) || (supHintObj && supHintObj.bal > 0)) ? `<button type="button" class="m-btn m-btn-sec m-btn-sm" id="mop-full-bal">${esc(L('كامل الدين', 'Tout le solde'))}</button>` : ''}
              </div>
              <input type="number" min="1" class="m-inp num" id="mop-amt" value="${esc(draft.amount)}" placeholder="0">
            </div>
            <div class="m-field"><label>${esc(L('التاريخ', 'Date'))}</label><input type="date" class="m-inp num" id="mop-date" value="${esc(draft.opDate || today)}"></div>
          ` : ''}

          ${isCartKind ? `
            <div style="border:1px solid var(--border);border-radius:12px;padding:10px;background:#F8FAFC;display:grid;gap:8px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                <strong style="font-size:12.5px;color:var(--navy);">${esc(L('القطع', 'Articles'))} (<span class="num">${draft.items.length}</span>)</strong>
                <button type="button" class="m-btn m-btn-sec m-btn-sm" id="mop-custom-tog">+ ${esc(L('قطعة غير مسجلة', 'Article libre'))}</button>
              </div>
              <input type="search" class="m-inp" id="mop-pq" placeholder="${esc(L('ابحث لإضافة قطعة (اسم، مرجع، سيارة)...', 'Chercher une pièce à ajouter...'))}">
              <div id="mop-phits" style="display:grid;gap:5px;"></div>

              <div id="mop-custom-box" class="hidden" style="background:#FFFFFF;border:1px dashed var(--orange);border-radius:10px;padding:8px;display:grid;gap:6px;">
                <input class="m-inp" id="mop-cpn" placeholder="${esc(L('اسم القطعة الجديدة...', 'Nom de la pièce...'))}">
                <div style="display:grid;grid-template-columns:1fr 70px 1fr;gap:6px;">
                  <input class="m-inp num" id="mop-cpr" placeholder="${esc(L('المرجع', 'Réf.'))}">
                  <input type="number" min="1" class="m-inp num" id="mop-cpq" value="1" placeholder="Qté">
                  <input type="number" min="0" class="m-inp num" id="mop-cpp" placeholder="${esc(L(kind === 'purchase' ? 'سعر الشراء' : 'السعر', kind === 'purchase' ? 'P. Achat' : 'Prix'))}">
                </div>
                <button type="button" class="m-btn m-btn-primary m-btn-sm" id="mop-cp-add">${esc(L('إضافة للقائمة', 'Ajouter'))}</button>
              </div>

              <div id="mop-cart" style="display:grid;gap:6px;">
                ${draft.items.length ? draft.items.map((it, idx) => `
                  <div style="background:#FFFFFF;border:1px solid var(--border);border-radius:10px;padding:8px;display:grid;gap:6px;">
                    <div style="display:flex;justify-content:space-between;gap:6px;align-items:center;">
                      <strong style="font-size:12.5px;">${esc(dn(it.name))}</strong>
                      <button type="button" class="m-btn m-btn-sec m-btn-sm notr" style="min-height:26px;padding:2px 8px;color:var(--red);" data-mdel="${idx}">&times;</button>
                    </div>
                    <div style="display:grid;grid-template-columns:76px 1fr auto;gap:6px;align-items:center;">
                      <input type="number" min="1" class="m-inp num" style="min-height:34px;padding:4px 8px;" data-mqty="${idx}" value="${it.qty}">
                      <input type="number" min="0" class="m-inp num" style="min-height:34px;padding:4px 8px;" data-mprc="${idx}" value="${kind === 'purchase' ? it.buy : it.price}">
                      <strong style="font-size:12.5px;">${fmtDA((kind === 'purchase' ? Number(it.buy) : Number(it.price)) * Number(it.qty))}</strong>
                    </div>
                  </div>`).join('') : `<div style="text-align:center;font-size:12px;color:var(--muted);padding:6px;">${esc(L('ابحث أعلاه أو أضف قطعة يدوية', 'Recherchez ci-dessus ou ajoutez un article'))}</div>`}
              </div>
            </div>
          ` : ''}

          ${kind === 'sale' ? `
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <div class="m-field">
                <label>${esc(L('الدفع', 'Paiement'))}</label>
                <select class="m-sel" id="mop-pmode">
                  <option value="cash" ${draft.paymentMode === 'cash' ? 'selected' : ''}>${esc(L('نقدي بالكامل', 'Comptant'))}</option>
                  <option value="credit" ${draft.paymentMode === 'credit' ? 'selected' : ''}>${esc(L('آجل / بدفعة', 'À crédit'))}</option>
                </select>
              </div>
              <div class="m-field"><label>${esc(L('تخفيض (دج)', 'Remise (DA)'))}</label><input type="number" min="0" class="m-inp num" id="mop-disc" value="${draft.disc || 0}"></div>
            </div>
            ${draft.paymentMode === 'credit' ? `<div class="m-field"><label>${esc(L('المبلغ المدفوع مقدماً (دج)', 'Acompte versé (DA)'))}</label><input type="number" min="0" class="m-inp num" id="mop-paid" value="${esc(draft.paidAmount)}" placeholder="0"></div>` : ''}
            <label style="display:flex;align-items:center;gap:8px;font-size:13px;font-weight:700;cursor:pointer;">
              <input type="checkbox" id="mop-sh-en" ${draft.shipEnabled ? 'checked' : ''}>
              <span>${esc(L('طلب شحن وتوصيل (58 ولاية)', 'Expédition / Livraison (58 Wilayas)'))}</span>
            </label>
            ${draft.shipEnabled ? `
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                <select class="m-sel" id="mop-sh-wil">${wilayas.map((w) => `<option value="${esc(w.c)}" ${draft.shipWilaya === w.c ? 'selected' : ''}>${esc(wilayaLabel(w.c))}</option>`).join('')}</select>
                <select class="m-sel" id="mop-sh-car">${carriers.map((cr) => `<option value="${esc(cr.id)}" ${draft.shipCarrier === cr.id ? 'selected' : ''}>${esc(L(cr.ar, cr.fr))}</option>`).join('')}</select>
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                <div class="m-field"><label>${esc(L('عدد الطرود', 'Colis'))}</label><input type="number" min="1" class="m-inp num" id="mop-sh-par" value="${draft.shipParcels || 1}"></div>
                <div class="m-field"><label>${esc(L('تكلفة الشحن (دج)', 'Frais livr. (DA)'))}</label><input type="number" min="0" class="m-inp num" id="mop-sh-fee" value="${draft.shipCost || 0}"></div>
              </div>` : ''}
          ` : ''}

          ${kind === 'purchase' ? `
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <div class="m-field"><label>${esc(L('المسدد للمورد (دج)', 'Payé au fournisseur (DA)'))}</label><input type="number" min="0" class="m-inp num" id="mop-paid" value="${esc(draft.paidAmount)}" placeholder="${calcOpAmount(draft)}"></div>
              <div class="m-field"><label>${esc(L('التاريخ', 'Date'))}</label><input type="date" class="m-inp num" id="mop-date" value="${esc(draft.opDate || today)}"></div>
            </div>
          ` : ''}

          ${kind === 'return' ? `
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <div class="m-field">
                <label>${esc(L('التعويض', 'Mode'))}</label>
                <select class="m-sel" id="mop-rmode">
                  <option value="cash" ${draft.returnMode === 'cash' ? 'selected' : ''}>${esc(L('نقدي', 'Espèces'))}</option>
                  <option value="credit" ${draft.returnMode === 'credit' ? 'selected' : ''}>${esc(L('خصم من الدين', 'Déduire du crédit'))}</option>
                </select>
              </div>
              <div class="m-field">
                <label>${esc(L('حالة القطعة', 'État pièce'))}</label>
                <select class="m-sel" id="mop-rback">
                  <option value="1" ${draft.returnBack !== false ? 'selected' : ''}>${esc(L('صالحة (ترجع للمخزن)', 'Valide (réintégrer stock)'))}</option>
                  <option value="0" ${draft.returnBack === false ? 'selected' : ''}>${esc(L('معطوبة', 'Défectueuse'))}</option>
                </select>
              </div>
            </div>
            <div class="m-field"><label>${esc(L('سبب الإرجاع', 'Motif du retour'))}</label><input class="m-inp" id="mop-reason" value="${esc(draft.reason || '')}" placeholder="${esc(L('خطأ مرجع، عطل...', 'Erreur réf., défaut...'))}"></div>
          ` : ''}

          ${isCartKind ? `<div style="display:flex;justify-content:space-between;align-items:center;padding:9px 12px;border-radius:12px;background:var(--navy);color:#FFFFFF;"><span>${esc(L('الإجمالي النهائي:', 'Total opération :'))}</span><strong style="font-size:15.5px;">${fmtDA(calcOpAmount(draft))}</strong></div>` : ''}

          ${(kind === 'agreement' || kind === 'reminder') ? (() => {
            const atts = Array.isArray(draft.attachments) ? draft.attachments : [];
            const totalKb = Math.round(atts.reduce((a, x) => a + (Number(x.bytes) || dataUrlByteSize(x.dataUrl)), 0) / 1024);
            return `
              <div class="m-att-box">
                <div class="m-att-head">
                  <strong style="font-size:12.3px;color:var(--navy);">${esc(L('صورة وثيقة / Bon de commande', 'Photo / Bon de commande'))} (<span class="num">${atts.length}/3</span>)</strong>
                  <span style="font-size:11px;color:var(--muted);" class="num">${atts.length ? `${totalKb} KB` : esc(L('ضغط ذكي < 95 KB', 'Compressée < 95 Ko'))}</span>
                </div>
                <div class="m-att-actions">
                  <label class="m-att-btn is-cam">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
                    <span>${esc(L('فتح الكاميرا', 'Caméra'))}</span>
                    <input type="file" accept="image/*" capture="environment" class="hidden" id="mop-att-cam">
                  </label>
                  <label class="m-att-btn">
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                    <span>${esc(L('اختيار صورة', 'Galerie'))}</span>
                    <input type="file" accept="image/*" multiple class="hidden" id="mop-att-gal">
                  </label>
                </div>
                ${atts.length ? `
                  <div class="m-att-grid">
                    ${atts.map((att, idx) => `
                      <div class="m-att-item">
                        <img src="${esc(att.dataUrl)}" alt="Document ${idx + 1}" class="m-att-thumb" data-att-prev="${idx}">
                        <span class="m-att-kb num">${Math.max(1, Math.round((att.bytes || dataUrlByteSize(att.dataUrl)) / 1024))} KB</span>
                        <button type="button" class="m-att-del notr" data-att-del="${idx}" aria-label="Remove">&times;</button>
                      </div>`).join('')}
                  </div>` : ''}
                ${draft.attachmentsCleared ? `<div style="font-size:11px;color:var(--green);font-weight:700;">&#10003; ${esc(L('تم حفظ الوثيقة في الحاسوب وتفريغ السحابة', 'Archivée sur PC · cloud libéré'))}</div>` : ''}
              </div>
            `;
          })() : ''}

          <div class="m-field">
            <label>${esc(L('ملاحظات / تفاصيل إضافية للمسير', 'Notes / Instructions pour le gérant'))}</label>
            <textarea class="m-txt" id="mop-note" rows="2" placeholder="${esc(L('تفاصيل الاتفاق، التسليم، أو أي ملاحظة...', 'Détails de l\'accord, livraison...'))}">${esc(draft.note || '')}</textarea>
          </div>

          <button type="button" class="m-btn m-btn-accent" id="mop-submit">${esc(isEdit ? L('حفظ وإعادة الإرسال للمحل', 'Enregistrer & Renvoyer') : L('حفظ وإرسال للمحل الآن', 'Enregistrer & Envoyer au magasin'))}</button>
        </div>
      `;
    };

    const bind = () => {
      const bindVal = (id, fn) => {
        const el = document.getElementById(id);
        if (el) el.oninput = el.onchange = (e) => fn(e.target);
      };

      const applyEntitySelection = (kindKey, id) => {
        if (kindKey === 'cust') {
          draft.customerId = id;
          const cu = custs.find((x) => x.id === id);
          if (cu) {
            draft.customerName = cu.name;
            draft.customerPhone = cu.phone || '';
            draft.customerWilaya = cu.wilaya || draft.customerWilaya;
            draft.shipWilaya = cu.wilaya || draft.shipWilaya;
            draft.customerTier = cu.type || 'gros';
          } else {
            draft.customerName = '';
            draft.customerPhone = '';
          }
        } else {
          draft.supplierId = id;
          const sp = sups.find((x) => x.id === id);
          if (sp) { draft.supplierName = sp.name; draft.supplierPhone = sp.phone || ''; }
          else { draft.supplierName = ''; draft.supplierPhone = ''; }
        }
        pickerState.mode = '';
        pickerState.query = '';
        redrawSheet();
      };

      const bindPickerListClicks = () => {
        const listEl = document.getElementById('mop-pick-list');
        if (!listEl) return;
        listEl.querySelectorAll('[data-pick-ent]').forEach((optBtn) => {
          optBtn.onclick = () => applyEntitySelection(optBtn.dataset.pickEnt, optBtn.dataset.eid || '');
        });
      };

      document.querySelectorAll('[data-open-pick]').forEach((btn) => {
        btn.onclick = () => {
          const target = btn.dataset.openPick;
          pickerState.mode = pickerState.mode === target ? '' : target;
          pickerState.query = '';
          redrawSheet();
          if (pickerState.mode) {
            setTimeout(() => document.getElementById('mop-pick-q')?.focus(), 30);
          }
        };
      });

      const pickQEl = document.getElementById('mop-pick-q');
      if (pickQEl) {
        pickQEl.oninput = () => {
          pickerState.query = pickQEl.value;
          const listEl = document.getElementById('mop-pick-list');
          if (listEl) {
            listEl.innerHTML = renderEntityOptions(pickerState.mode);
            bindPickerListClicks();
          }
        };
      }
      bindPickerListClicks();

      bindVal('mop-cname', (t) => { draft.customerName = t.value; });
      bindVal('mop-cphone', (t) => { draft.customerPhone = t.value; });
      bindVal('mop-ctier', (t) => { draft.customerTier = t.value; });
      bindVal('mop-cwil', (t) => { draft.customerWilaya = t.value; });
      bindVal('mop-sname', (t) => { draft.supplierName = t.value; });
      bindVal('mop-sphone', (t) => { draft.supplierPhone = t.value; });
      bindVal('mop-pname', (t) => { draft.partName = t.value; });
      bindVal('mop-pref', (t) => { draft.partRef = t.value; });
      bindVal('mop-veh', (t) => { draft.veh = t.value; });
      bindVal('mop-dqty', (t) => { draft.qty = Math.max(1, Number(t.value) || 1); });
      bindVal('mop-title', (t) => { draft.title = t.value; });
      bindVal('mop-amt', (t) => { draft.amount = t.value; });
      bindVal('mop-due', (t) => { draft.agreeDue = t.value; });
      bindVal('mop-dtime', (t) => { draft.dueTime = t.value; });
      bindVal('mop-date', (t) => { draft.opDate = t.value; });

      document.querySelectorAll('[data-mpri]').forEach((b) => {
        b.onclick = () => { draft.urgency = b.dataset.mpri; redrawSheet(); };
      });
      document.querySelectorAll('[data-mtarget]').forEach((b) => {
        b.onclick = () => {
          draft.targetEntityType = b.dataset.mtarget;
          if (draft.targetEntityType !== 'cust') { draft.customerId = ''; draft.customerName = ''; draft.customerPhone = ''; }
          if (draft.targetEntityType !== 'sup') { draft.supplierId = ''; draft.supplierName = ''; draft.supplierPhone = ''; }
          pickerState.mode = '';
          redrawSheet();
        };
      });
      document.querySelectorAll('[data-mpreset]').forEach((b) => {
        b.onclick = () => {
          draft.title = b.dataset.mpreset;
          const tEl = document.getElementById('mop-title');
          if (tEl) { tEl.value = draft.title; tEl.focus(); }
        };
      });
      bindVal('mop-reason', (t) => { draft.reason = t.value; });
      bindVal('mop-note', (t) => { draft.note = t.value; });

      const handleAttFiles = async (fileList) => {
        const files = Array.from(fileList || []).filter(Boolean);
        if (!files.length) return;
        draft.attachments = Array.isArray(draft.attachments) ? draft.attachments : [];
        const room = Math.max(0, 3 - draft.attachments.length);
        if (!room) { toast(L('الحد الأقصى 3 صور للعملية الواحدة', 'Maximum 3 photos par opération')); return; }
        for (const f of files.slice(0, room)) {
          try {
            const compressed = await compressAttachmentImage(f);
            draft.attachments.push(compressed);
            draft.attachmentsCleared = false;
          } catch {
            toast(L('تعذر قراءة الصورة المختارة', 'Impossible de lire l\'image'));
          }
        }
        redrawSheet();
      };
      ['mop-att-cam', 'mop-att-gal'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.onchange = async (e) => { await handleAttFiles(e.target.files); e.target.value = ''; };
      });
      document.querySelectorAll('#m-sheet-body [data-att-del]').forEach((b) => {
        b.onclick = () => {
          draft.attachments.splice(Number(b.dataset.attDel), 1);
          redrawSheet();
        };
      });
      document.querySelectorAll('#m-sheet-body [data-att-prev]').forEach((img) => {
        img.onclick = () => {
          const att = (draft.attachments || [])[Number(img.dataset.attPrev)];
          if (!att) return;
          openSheet(att.name || L('معاينة الوثيقة', 'Aperçu document'), `
            <img src="${esc(att.dataUrl)}" alt="Document" class="m-att-fullimg">
            <button type="button" class="m-btn m-btn-primary" id="mop-att-back">${esc(L('رجوع للنموذج', 'Retour'))}</button>
          `, () => {
            document.getElementById('mop-att-back').onclick = redrawSheet;
          });
        };
      });

      const fullBal = document.getElementById('mop-full-bal');
      if (fullBal) {
        fullBal.onclick = () => {
          const obj = kind === 'payment' ? custs.find((x) => x.id === draft.customerId) : sups.find((x) => x.id === draft.supplierId);
          if (obj && obj.bal > 0) { draft.amount = String(Math.round(obj.bal)); document.getElementById('mop-amt').value = draft.amount; }
        };
      }

      const pmode = document.getElementById('mop-pmode');
      if (pmode) pmode.onchange = () => { draft.paymentMode = pmode.value; redrawSheet(); };
      bindVal('mop-disc', (t) => { draft.disc = Math.max(0, Number(t.value) || 0); });
      bindVal('mop-paid', (t) => { draft.paidAmount = t.value; });

      const shEn = document.getElementById('mop-sh-en');
      if (shEn) shEn.onchange = () => { draft.shipEnabled = shEn.checked; redrawSheet(); };
      bindVal('mop-sh-wil', (t) => { draft.shipWilaya = t.value; });
      bindVal('mop-sh-car', (t) => { draft.shipCarrier = t.value; });
      bindVal('mop-sh-par', (t) => { draft.shipParcels = Math.max(1, Number(t.value) || 1); });
      bindVal('mop-sh-fee', (t) => { draft.shipCost = Math.max(0, Number(t.value) || 0); });

      const rmode = document.getElementById('mop-rmode');
      if (rmode) rmode.onchange = () => { draft.returnMode = rmode.value; };
      const rback = document.getElementById('mop-rback');
      if (rback) rback.onchange = () => { draft.returnBack = rback.value === '1'; };

      // Cart product picker
      const pq = document.getElementById('mop-pq');
      const phits = document.getElementById('mop-phits');
      if (pq && phits) {
        const drawHits = () => {
          const q = arFold(pq.value);
          if (!q) { phits.innerHTML = ''; return; }
          const toks = q.split(/\s+/).filter(Boolean);
          const hits = prods.filter((p) => {
            const hay = arFold(`${p.name} ${p.ref} ${p.brand} ${p.equiv} ${p.bar} ${(p.vehs || []).join(' ')}`);
            return toks.every((t) => hay.includes(t));
          }).slice(0, 6);
          phits.innerHTML = hits.map((p) => `
            <button type="button" class="m-item" style="padding:7px 9px;" data-maddp="${esc(p.id)}">
              <div class="m-item-top">
                <strong style="font-size:12.5px;">${esc(dn(p.name))}</strong>
                <span class="m-badge ${p.qty <= 0 ? 'b-red' : 'b-green'} num">${p.qty}</span>
              </div>
              <div class="m-item-meta"><span class="num">${esc(p.ref || '')}</span><span>${fmtDA(kind === 'purchase' ? p.buy : (draft.customerTier === 'part' ? p.sell : (p.mech || p.sell)))}</span></div>
            </button>`).join('');
          phits.querySelectorAll('[data-maddp]').forEach((b) => {
            b.onclick = () => {
              const p = prods.find((x) => x.id === b.dataset.maddp);
              if (!p) return;
              const hit = draft.items.find((x) => x.pid === p.id);
              if (hit) hit.qty += 1;
              else {
                const pr = draft.customerTier === 'part' ? (Number(p.sell) || 0) : (Number(p.mech) || Number(p.sell) || 0);
                draft.items.push({ pid: p.id, name: p.name, ref: p.ref || '', qty: 1, price: pr, buy: Number(p.buy) || 0 });
              }
              redrawSheet();
            };
          });
        };
        pq.oninput = drawHits;
      }

      const cTog = document.getElementById('mop-custom-tog');
      const cBox = document.getElementById('mop-custom-box');
      if (cTog && cBox) {
        cBox.style.display = 'none';
        cTog.onclick = () => {
          const hide = cBox.classList.contains('hidden');
          cBox.classList.toggle('hidden', !hide);
          cBox.style.display = hide ? 'grid' : 'none';
        };
        document.getElementById('mop-cp-add').onclick = () => {
          const nm = document.getElementById('mop-cpn').value.trim();
          if (!nm) return;
          const pr = Math.max(0, Number(document.getElementById('mop-cpp').value) || 0);
          draft.items.push({
            pid: '',
            name: nm,
            ref: document.getElementById('mop-cpr').value.trim(),
            qty: Math.max(1, Number(document.getElementById('mop-cpq').value) || 1),
            price: kind === 'purchase' ? Math.round(pr * 1.25) : pr,
            buy: kind === 'purchase' ? pr : 0
          });
          redrawSheet();
        };
      }

      document.querySelectorAll('#m-sheet-body [data-mqty]').forEach((inp) => {
        inp.onchange = () => { draft.items[Number(inp.dataset.mqty)].qty = Math.max(1, Number(inp.value) || 1); redrawSheet(); };
      });
      document.querySelectorAll('#m-sheet-body [data-mprc]').forEach((inp) => {
        inp.onchange = () => {
          const v = Math.max(0, Number(inp.value) || 0);
          const item = draft.items[Number(inp.dataset.mprc)];
          if (kind === 'purchase') item.buy = v;
          else item.price = v;
          redrawSheet();
        };
      });
      document.querySelectorAll('#m-sheet-body [data-mdel]').forEach((b) => {
        b.onclick = () => { draft.items.splice(Number(b.dataset.mdel), 1); redrawSheet(); };
      });

      document.getElementById('mop-submit').onclick = async () => {
        if (isCartKind && !draft.items.length) { toast(L('أضف قطعة واحدة على الأقل', 'Ajoutez au moins un article')); return; }
        if ((kind === 'payment' || kind === 'sup_pay' || kind === 'expense') && !(Number(draft.amount) > 0)) { toast(L('أدخل مبلغاً صحيحاً', 'Montant invalide')); return; }
        if (kind === 'customer' && !String(draft.customerName || '').trim()) { toast(L('أدخل اسم الزبون', 'Nom client requis')); return; }
        if (kind === 'demand' && !String(draft.partName || '').trim()) { toast(L('أدخل اسم القطعة المطلوبة', 'Nom pièce requis')); return; }
        if ((kind === 'agreement' || kind === 'expense') && !String(draft.title || '').trim()) { toast(L('أدخل البيان / العنوان', 'Libellé requis')); return; }
        if (kind === 'reminder') {
          const tStr = String(draft.title || '').trim();
          const nStr = String(draft.note || '').trim();
          if (!tStr && !nStr) { toast(L('اكتب عنوان الطلب أو التذكير للمسير', 'Objet ou message requis')); return; }
          if (!tStr && nStr) draft.title = nStr.slice(0, 64);
        }

        draft.amount = calcOpAmount(draft);
        draft.updatedAt = new Date().toISOString();
        draft.pcStatus = 'pending';
        draft.syncState = 'queued';

        const list = loadOutbox();
        const idx = list.findIndex((x) => x.id === draft.id);
        if (idx >= 0) list[idx] = draft;
        else list.unshift(draft);
        saveOutbox(list);
        closeSheet();
        STATE.tab = 'ops';
        syncHeaderChrome();
        render();
        await pushOutbox({ silent: false });
        render();
      };
    };

    const redrawSheet = () => {
      openSheet(L(m.ar, m.fr), buildBody(), bind);
    };
    redrawSheet();
  }

  function renderOpsTab(root) {
    const { L, esc, fmtDA, fmtDT, toast, openSheet, closeSheet, syncHeaderChrome } = c();
    const list = loadOutbox().filter((x) => !x.deletedByOwner);
    const pendingN = list.filter((x) => (x.pcStatus || 'pending') === 'pending').length;
    const approvedN = list.filter((x) => x.pcStatus === 'approved').length;
    const remN = list.filter((x) => x.kind === 'reminder').length;
    const unsentN = list.filter((x) => x.syncState !== 'sent').length;

    const filtered = list.filter((op) => {
      const st = op.pcStatus || 'pending';
      if (OP_UI.filter === 'reminder') return op.kind === 'reminder';
      if (OP_UI.filter === 'pending') return st === 'pending';
      if (OP_UI.filter === 'approved') return st === 'approved';
      if (OP_UI.filter === 'rejected') return st === 'rejected';
      return true;
    });

    const stBadge = (op) => {
      if (op.pcStatus === 'approved') {
        const ref = op.appliedRef ? ` (${op.appliedRef})` : '';
        return `<span class="m-badge b-green">${esc(op.kind === 'reminder' ? L('تم التنفيذ ✓', 'Exécutée ✓') : L(`معتمد ✓${ref}`, `Validé ✓${ref}`))}</span>`;
      }
      if (op.pcStatus === 'rejected') return `<span class="m-badge b-red">${esc(L('مرفوض', 'Rejeté'))}</span>`;
      if (op.pcStatus === 'pending' && op.acknowledged) return `<span class="m-badge b-blue">${esc(L('اطّلع المسير ✓', 'Vu par gérant ✓'))}</span>`;
      if (op.syncState !== 'sent') return `<span class="m-badge b-amber">${esc(L('غير مرسل بعد', 'En attente d\'envoi'))}</span>`;
      return `<span class="m-badge b-navy">${esc(L('مرسل للمحل', 'Envoyé au PC'))}</span>`;
    };

    const chips = [
      ['all', `${L('الكل', 'Tout')} (${list.length})`],
      ['reminder', `${L('طلبات/تذكيرات', 'Rappels')} (${remN})`],
      ['pending', `${L('بانتظار المحل', 'En attente')} (${pendingN})`],
      ['approved', `${L('معتمدة', 'Validés')} (${approvedN})`],
      ['rejected', L('مرفوضة', 'Rejetés')]
    ];

    root.innerHTML = `
      <div class="m-kpis">
        <div class="m-kpi orange">
          <div class="m-kpi-head">
            <span class="m-kpi-lbl">${esc(L('بانتظار اعتماد المحل', 'En attente PC'))}</span>
            <span class="m-kpi-ico"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg></span>
          </div>
          <span class="m-kpi-val num">${pendingN}</span>
        </div>
        <div class="m-kpi green">
          <div class="m-kpi-head">
            <span class="m-kpi-lbl">${esc(L('تم اعتمادها', 'Validées PC'))}</span>
            <span class="m-kpi-ico"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg></span>
          </div>
          <span class="m-kpi-val num">${approvedN}</span>
        </div>
      </div>

      <div class="m-card" style="padding:10px 12px;">
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="m-btn m-btn-accent" style="flex:1;" id="mops-add">+ ${esc(L('إضافة عملية', 'Nouvel ordre'))}</button>
          <button type="button" class="m-btn m-btn-primary" id="mops-push">${esc(L(`إرسال الآن${unsentN ? ` (${unsentN})` : ''}`, `Envoyer${unsentN ? ` (${unsentN})` : ''}`))}</button>
          <button type="button" class="m-btn m-btn-sec m-btn-sm" id="mops-exp" title="Export .apdzops">.apdzops</button>
        </div>
      </div>

      <div class="m-chips">
        ${chips.map(([k, lbl]) => `<button type="button" class="m-chip ${OP_UI.filter === k ? 'active' : ''}" data-mopf="${k}">${esc(lbl)}</button>`).join('')}
      </div>

      <div class="m-list">
        ${filtered.length ? filtered.map((op) => {
          const meta = KIND_META[op.kind] || KIND_META.agreement;
          const amt = calcOpAmount(op);
          return `
            <button type="button" class="m-item" data-mopv="${esc(op.id)}">
              <div class="m-item-top" style="align-items:center;">
                <span style="display:flex;align-items:center;gap:8px;min-width:0;">
                  <span style="width:28px;height:28px;border-radius:9px;background:${meta.bg};color:${meta.fg};display:grid;place-items:center;flex-shrink:0;">${meta.svg}</span>
                  <span class="m-item-title">${esc(L(meta.ar, meta.fr))}</span>
                </span>
                ${stBadge(op)}
              </div>
              <div style="font-size:12.5px;color:var(--text);font-weight:600;">${esc(buildOpSummaryLine(op))}</div>
              <div class="m-item-meta">
                <span class="num">${esc(fmtDT(op.updatedAt || op.createdAt))}</span>
                <span style="display:flex;align-items:center;gap:6px;">
                  ${(op.attachments && op.attachments.length) ? `<span class="m-badge b-navy num">&#128247; ${op.attachments.length}</span>` : (op.attachmentsCleared ? `<span class="m-badge b-green">${esc(L('محفوظة بالحاسوب', 'Sur PC'))}</span>` : '')}
                  ${amt > 0 ? `<strong>${fmtDA(amt)}</strong>` : ''}
                </span>
              </div>
              ${op.desktopNote ? `<div style="font-size:11.5px;color:var(--blue);">${esc(L('ملاحظة المحل:', 'Note magasin :'))} ${esc(op.desktopNote)}</div>` : ''}
            </button>`;
        }).join('') : `<div class="m-card" style="text-align:center;padding:24px;color:var(--muted);">${esc(L('لا توجد عمليات مسجلة بعد — اضغط + لتسجيل أول عملية', 'Aucune opération enregistrée — appuyez sur +'))}</div>`}
      </div>
    `;

    document.getElementById('mops-add').onclick = openQuickLauncher;
    document.getElementById('mops-push').onclick = async () => {
      await pushOutbox({ silent: false });
      renderOpsTab(root);
    };
    document.getElementById('mops-exp').onclick = exportOpsFile;
    root.querySelectorAll('[data-mopf]').forEach((b) => {
      b.onclick = () => { OP_UI.filter = b.dataset.mopf; renderOpsTab(root); };
    });
    root.querySelectorAll('[data-mopv]').forEach((b) => {
      b.onclick = () => {
        const op = loadOutbox().find((x) => x.id === b.dataset.mopv);
        if (!op) return;
        const meta = KIND_META[op.kind] || KIND_META.agreement;
        const canEdit = (op.pcStatus || 'pending') === 'pending';
        openSheet(L(meta.ar, meta.fr), `
          <div class="m-kv">
            <div class="m-kv-row"><span>${esc(L('الحالة', 'Statut'))}</span>${stBadge(op)}</div>
            ${op.kind === 'reminder' ? `<div class="m-kv-row"><span>${esc(L('الأولوية', 'Priorité'))}</span><span class="m-badge ${op.urgency === 'urgent' ? 'b-red' : op.urgency === 'scheduled' ? 'b-amber' : 'b-navy'}">${esc(op.urgency === 'urgent' ? L('عاجل جداً ⚡', 'Urgent ⚡') : op.urgency === 'scheduled' ? L('تذكير بموعد ⏰', 'Rappel daté ⏰') : L('طلب عمل', 'Demande normale'))}</span></div>` : ''}
            <div class="m-kv-row"><span>${esc(L('التفاصيل', 'Détails'))}</span><strong>${esc(buildOpSummaryLine(op))}</strong></div>
            ${(op.customerPhone || op.supplierPhone) ? `<div class="m-kv-row"><span>${esc(L('الهاتف', 'Téléphone'))}</span><a class="num" href="tel:${esc(op.customerPhone || op.supplierPhone)}" style="color:var(--orange-700);font-weight:700;text-decoration:none;">${esc(op.customerPhone || op.supplierPhone)}</a></div>` : ''}
            ${op.acknowledgedAt ? `<div class="m-kv-row"><span>${esc(L('وقت الاطلاع', 'Vu à'))}</span><span class="num">${esc(fmtDT(op.acknowledgedAt))}</span></div>` : ''}
            ${calcOpAmount(op) > 0 ? `<div class="m-kv-row"><span>${esc(L('القيمة', 'Montant'))}</span><strong>${fmtDA(calcOpAmount(op))}</strong></div>` : ''}
            ${op.note ? `<div class="m-kv-row"><span>${esc(L('ملاحظتك', 'Votre note'))}</span><span>${esc(op.note)}</span></div>` : ''}
            ${op.desktopNote ? `<div class="m-kv-row"><span>${esc(L('رد المحل', 'Réponse magasin'))}</span><strong style="color:var(--blue);">${esc(op.desktopNote)}</strong></div>` : ''}
          </div>
          ${(op.attachments && op.attachments.length) ? `
            <div style="display:grid;gap:6px;">
              <strong style="font-size:12px;color:var(--navy);">${esc(L('الوثائق / Bon de commande المرفقة', 'Documents / Bon de commande joints'))}</strong>
              <div class="m-att-grid">
                ${op.attachments.map((att, idx) => `
                  <div class="m-att-item">
                    <img src="${esc(att.dataUrl)}" alt="Document ${idx + 1}" class="m-att-thumb" data-mdet-prev="${idx}">
                    <span class="m-att-kb num">${Math.max(1, Math.round((att.bytes || dataUrlByteSize(att.dataUrl)) / 1024))} KB</span>
                  </div>`).join('')}
              </div>
            </div>` : (op.attachmentsCleared ? `<div style="font-size:12px;color:var(--green);font-weight:700;">&#10003; ${esc(L('تم حفظ الصورة في الحاسوب وتفريغ السحابة', 'Document archivé sur PC (cloud libéré)'))}</div>` : '')}
          ${(op.items || []).length ? `<div class="m-list">${op.items.map((it) => `<div class="m-item" style="cursor:default;"><div class="m-item-top"><strong>${esc(it.name)}</strong><span class="num">×${it.qty}</span></div></div>`).join('')}</div>` : ''}
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
            ${canEdit ? `<button type="button" class="m-btn m-btn-primary" style="flex:1;" id="mop-ed">${esc(L('تعديل العملية', 'Modifier'))}</button>` : ''}
            <button type="button" class="m-btn m-btn-danger" id="mop-del">${esc(L('حذف', 'Supprimer'))}</button>
          </div>
        `, () => {
          document.querySelectorAll('#m-sheet-body [data-mdet-prev]').forEach((img) => {
            img.onclick = () => {
              const att = (op.attachments || [])[Number(img.dataset.mdetPrev)];
              if (!att) return;
              openSheet(att.name || L('معاينة الوثيقة', 'Aperçu document'), `
                <img src="${esc(att.dataUrl)}" alt="Document" class="m-att-fullimg">
                <button type="button" class="m-btn m-btn-primary" id="mop-det-back">${esc(L('إغلاق', 'Fermer'))}</button>
              `, () => {
                document.getElementById('mop-det-back').onclick = closeSheet;
              });
            };
          });
          const ed = document.getElementById('mop-ed');
          if (ed) ed.onclick = () => openOpComposer(op.kind, {}, op);
          document.getElementById('mop-del').onclick = async () => {
            addDeletedId(op.id);
            saveOutbox(loadOutbox().filter((x) => x.id !== op.id));
            closeSheet();
            syncHeaderChrome();
            toast(L('تم حذف العملية', 'Opération supprimée'));
            renderOpsTab(root);
            await pushOutbox({ silent: true });
          };
        });
      };
    });
  }

  window.QT_MOB_OPS = {
    KIND_META,
    loadOutbox,
    pendingCount,
    calcOpAmount,
    compressAttachmentImage,
    reconcileReceipts,
    pushOutbox,
    syncWithCloud,
    exportOpsFile,
    openQuickLauncher,
    openOpComposer,
    renderOpsTab
  };
})();
