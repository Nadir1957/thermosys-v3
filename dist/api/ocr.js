// ═══════════════════════════════════════════════════════════════════
//  THERMOSYS v3 — Vercel Serverless Function : /api/ocr
//  Rôle  : Proxy sécurisé Gemini 2.5 Flash + compression Sharp
//  Modes : nameplate (OCR plaque) | barcode (code-barres / QR)
// ═══════════════════════════════════════════════════════════════════
import https  from 'https';
import sharp  from 'sharp';

// THERMOSYS_AUTH_V1 - verification du compte Supabase avant tout appel a Gemini
const SUPABASE_HOST = 'qltwswtiyzhzwihzjkwb.supabase.co';
const SUPABASE_ANON = process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFsdHdzd3RpeXpoendpaHpqa3diIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ4OTk1MzYsImV4cCI6MjEwMDQ3NTUzNn0.NapZil3VokS9h2c4D1acyr_aSKpV4oPvHvuyzTAZjB0';
const ALLOWED_ORIGIN = /^https:\/\/(thermosys-v3(-[a-z0-9-]+)?\.vercel\.app|(www\.)?thermosys\.app)$/;
const RATE_MAX = 40;            // demandes max par utilisateur
const RATE_WINDOW_MS = 600000;  // par fenetre de 10 minutes
const MAX_IMAGE_CHARS = 8000000;
// THERMOSYS_OCR_FORMAT_V1 : reconnaissance du type reel du fichier par sa signature (le type annonce par le navigateur n'est pas fiable)
function detectOcrMime(b) {
  if (!b || b.length < 12) return null;
  const s = (i, n) => b.toString('latin1', i, i + n);
  if (b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return 'image/jpeg';
  if (b[0] === 0x89 && s(1, 3) === 'PNG' && b[4] === 0x0D && b[5] === 0x0A && b[6] === 0x1A && b[7] === 0x0A) return 'image/png';
  if (s(0, 6) === 'GIF87a' || s(0, 6) === 'GIF89a') return 'image/gif';
  if (s(0, 4) === 'RIFF' && s(8, 4) === 'WEBP') return 'image/webp';
  if (s(0, 5) === '%PDF-') return 'application/pdf';
  if (s(4, 4) === 'ftyp') {
    const br = s(8, 4);
    if (/^(heic|heix|hevc|hevx|heim|heis)$/.test(br)) return 'image/heic';
    if (/^(mif1|msf1|heif)$/.test(br)) return 'image/heif';
  }
  return null;
}
const _rate = new Map();
// THERMOSYS_OCR_QUOTA_V2 : quota journalier persistant par compte (table ocr_usage, fonction Supabase consommer_quota_ocr)
const _dm = parseInt(process.env.OCR_DAILY_MAX, 10);
const DAILY_MAX = (_dm >= 1 && _dm <= 5000) ? _dm : 100;

function supaRpc(fn, args, token) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify(args || {});
    const r = https.request({
      hostname: SUPABASE_HOST, port: 443, path: '/rest/v1/rpc/' + fn, method: 'POST',
      headers: { 'apikey': SUPABASE_ANON, 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) }
    }, (rs) => {
      let d = '';
      rs.on('data', ch => d += ch);
      rs.on('end', () => { try { resolve({ status: rs.statusCode, json: JSON.parse(d) }); } catch (e) { resolve({ status: rs.statusCode, json: null }); } });
    });
    r.setTimeout(8000, () => r.destroy(new Error('timeout')));
    r.on('error', reject);
    r.write(body);
    r.end();
  });
}

function supaGet(p, token) {
  return new Promise((resolve, reject) => {
    const r = https.request({
      hostname: SUPABASE_HOST, port: 443, path: p, method: 'GET',
      headers: { 'apikey': SUPABASE_ANON, 'Authorization': 'Bearer ' + token }
    }, (rs) => {
      let d = '';
      rs.on('data', ch => d += ch);
      rs.on('end', () => { try { resolve({ status: rs.statusCode, json: JSON.parse(d) }); } catch (e) { resolve({ status: rs.statusCode, json: null }); } });
    });
    r.setTimeout(8000, () => r.destroy(new Error('timeout')));
    r.on('error', reject);
    r.end();
  });
}

function rateLimited(uid) {
  const now = Date.now();
  const arr = (_rate.get(uid) || []).filter(t => now - t < RATE_WINDOW_MS);
  if (arr.length >= RATE_MAX) { _rate.set(uid, arr); return true; }
  arr.push(now); _rate.set(uid, arr);
  if (_rate.size > 5000) { for (const [k, v] of _rate) { if (!v.some(t => now - t < RATE_WINDOW_MS)) _rate.delete(k); } }
  return false;
}


export default async function handler(req, res) {

  // ── Sécurité CORS ──────────────────────────────────────────────
  const _origin = String(req.headers['origin'] || '');
  if (ALLOWED_ORIGIN.test(_origin)) res.setHeader('Access-Control-Allow-Origin', _origin);
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST')
    return res.status(405).json({ error: 'Méthode non autorisée.' });

  try {
    // ── Clé API (variable Vercel — jamais exposée côté client) ────
    // THERMOSYS_AUTH_V1 : seuls les comptes connectes et approuves peuvent utiliser l'OCR
    const authHeader = String(req.headers['authorization'] || '');
    const token = authHeader.replace(/^Bearer\s+/i, '').trim();
    if (!token) return res.status(401).json({ error: 'Connexion requise / Login required / Se requiere iniciar sesión.' });
    let who;
    try { who = await supaGet('/auth/v1/user', token); }
    catch (e) { return res.status(503).json({ error: 'Verification du compte indisponible. Reessayez / Verificación de la cuenta no disponible, inténtelo de nuevo.' }); }
    if (who.status !== 200 || !who.json || !who.json.id)
      return res.status(401).json({ error: 'Session invalide ou expiree / Invalid or expired session / Sesión no válida o caducada.' });
    const uid = who.json.id;
    let prof;
    try { prof = await supaGet('/rest/v1/profiles?select=status,is_admin&id=eq.' + encodeURIComponent(uid), token); }
    catch (e) { return res.status(503).json({ error: 'Verification du compte indisponible. Reessayez / Verificación de la cuenta no disponible, inténtelo de nuevo.' }); }
    const row = (prof.status === 200 && Array.isArray(prof.json)) ? prof.json[0] : null;
    if (!row || !(row.status === 'approved' || row.is_admin === true))
      return res.status(403).json({ error: 'Compte non autorise / Account not authorized / Cuenta no autorizada.' });
    if (rateLimited(uid))
      return res.status(429).json({ error: 'Trop de demandes. Reessayez dans quelques minutes / Too many requests / Demasiadas solicitudes.' });

    const aiKey = process.env.GEMINI_API_KEY;
    if (!aiKey)
      return (console.error('[THERMOSYS OCR] GEMINI_API_KEY manquante'), res.status(500).json({ error: 'Service OCR non disponible, réessayez plus tard / OCR service unavailable, try again later / Servicio OCR no disponible, inténtelo más tarde.', code: 'ocr_config' }));

    // ── Récupération des données ───────────────────────────────────
    if (!req.body || typeof req.body !== 'object')
      return res.status(400).json({ error: 'Requête invalide / Invalid request / Solicitud no válida.' });
    const { imageBase64, mimeType, mode, lang } = req.body;
    if (req.body && typeof (req.body.imageBase64 || req.body.image) === 'string' && (req.body.imageBase64 || req.body.image).length > MAX_IMAGE_CHARS)
      return res.status(413).json({ error: 'Image trop volumineuse / Image too large / Imagen demasiado grande.' });
    const rawImage = imageBase64 || req.body.image;
    if (!rawImage)
      return res.status(400).json({ error: 'Aucune donnée image reçue.' });

    if (typeof rawImage !== 'string')
      return res.status(400).json({ error: 'Requête invalide / Invalid request / Solicitud no válida.' });

    // THERMOSYS_OCR_FORMAT_V1 : le contenu doit etre un PDF ou une image reconnue (signature des premiers octets), avant le quota et avant tout traitement
    const _b64 = rawImage.includes(',') ? rawImage.split(',')[1] : rawImage;
    const _kind = detectOcrMime(Buffer.from(String(_b64 || '').slice(0, 64), 'base64'));
    if (!_kind)
      return res.status(400).json({ error: 'Format non pris en charge (PDF, PNG, JPG, WEBP) / Unsupported format (PDF, PNG, JPG, WEBP) / Formato no admitido (PDF, PNG, JPG, WEBP).', code: 'format_invalid' });

    // THERMOSYS_OCR_QUOTA_V2 : quota journalier par compte (les administrateurs en sont exemptes)
    if (row.is_admin !== true) {
      let q;
      try { q = await supaRpc('consommer_quota_ocr', { p_max: DAILY_MAX }, token); }
      catch (e) { return res.status(503).json({ error: 'Verification du quota indisponible. Reessayez / Verificación de la cuota no disponible, inténtelo de nuevo.', code: 'quota_unavailable' }); }
      if (q.status !== 200 || typeof q.json !== 'boolean') {
        console.error('[THERMOSYS OCR] quota indisponible, statut ' + q.status);
        return res.status(503).json({ error: 'Verification du quota indisponible. Reessayez / Verificación de la cuota no disponible, inténtelo de nuevo.', code: 'quota_unavailable' });
      }
      if (q.json === false)
        return res.status(429).json({ error: 'Limite journalière de votre compte atteinte (' + DAILY_MAX + ' analyses par jour), réessayez demain / Daily limit for your account reached (' + DAILY_MAX + ' analyses per day), try again tomorrow / Límite diario de su cuenta alcanzado (' + DAILY_MAX + ' análisis por día), inténtelo mañana.', code: 'quota_user_daily' });
    }

    const base64Input = rawImage.includes(',') ? rawImage.split(',')[1] : rawImage;
    const inputBuffer = Buffer.from(base64Input, 'base64');

    // ── Pré-traitement Sharp (100 % en mémoire, aucun fichier disque) ──
    let processedBase64 = base64Input;
    let processedMime   = 'image/jpeg';

    try {
      if (mode === 'barcode' || mode === 'qrcode') {
        // ── Mode Code-barres / QR Code ────────────────────────────
        // Objectif : contraste extrême, noir et blanc pur, envoi rapide
        const buf = await sharp(inputBuffer)
          .resize({ width: 1200, withoutEnlargement: true })
          .greyscale()                          // niveaux de gris
          .normalize()                          // étirement de l'histogramme
          .sharpen({ sigma: 1.5 })              // netteté renforcée
          .threshold(128)                       // binarisation N/B pur
          .jpeg({ quality: 70, progressive: false })
          .toBuffer();
        processedBase64 = buf.toString('base64');

      } else {
        // ── Mode Plaque Signalétique / OCR Texte (par défaut) ─────
        // Objectif : lisibilité maximale des caractères, poids réduit
        const buf = await sharp(inputBuffer)
          .resize({ width: 1920, withoutEnlargement: true })
          .greyscale()                          // supprime les artefacts couleur
          .normalize()                          // améliore le contraste global
          .sharpen({ sigma: 0.8, m1: 1, m2: 3 }) // netteté fine pour les petits caractères
          .jpeg({ quality: 82, progressive: true, mozjpeg: true })
          .toBuffer();
        processedBase64 = buf.toString('base64');
      }
    } catch (sharpErr) {
      // Si Sharp échoue (format non supporté), on utilise l'image originale
      console.warn('[THERMOSYS] Sharp skipped:', sharpErr.message);
      processedBase64 = base64Input;
      processedMime   = _kind;
    }

    // ── Sélection du prompt selon le mode ─────────────────────────
    const prompts_fr = {
      extract:   'Effectue une extraction OCR stricte et exhaustive de tout le texte visible sur cette image de plaque signalétique industrielle. Liste chaque valeur avec son libellé exact.',
      diagnose:  'Analyse techniquement cette plaque signalétique HVAC. Identifie les données clés (puissance, réfrigérant, pression, courant) et signale toute anomalie ou incohérence technique.',
      conform:   'Contrôle la conformité réglementaire de cette plaque signalétique HVAC selon les normes EN 378, EN 60335, PED 2014/68/UE et F-Gas. Liste les points conformes et les non-conformités.',
      translate: 'Traduis techniquement en français tous les termes et abréviations visibles sur cette plaque signalétique. Fournis le terme original, sa traduction et son unité SI si applicable.',
      barcode:   'Lis et décode intégralement ce code-barres ou QR Code. Retourne toutes les données encodées, le format détecté (EAN-13, QR, Data Matrix, Code 128, etc.) et leur signification.',
      qrcode:    'Analyse et décode ce QR Code. Retourne le contenu complet, le type de données (URL, texte, vCard, etc.) et toute information pertinente encodée.'
    };
    const prompts_en = {
      extract:   'Perform a strict and exhaustive OCR extraction of all text visible on this industrial nameplate image. List each value with its exact label.',
      diagnose:  'Technically analyze this HVAC nameplate. Identify key data (power, refrigerant, pressure, current) and flag any technical anomaly or inconsistency.',
      conform:   'Check the regulatory compliance of this HVAC nameplate against the EN 378, EN 60335, PED 2014/68/EU and F-Gas standards. List compliant points and non-conformities.',
      translate: 'Technically translate into English all terms and abbreviations visible on this nameplate. Provide the original term, its translation, and its SI unit if applicable.',
      barcode:   'Read and fully decode this barcode or QR Code. Return all encoded data, the detected format (EAN-13, QR, Data Matrix, Code 128, etc.) and their meaning.',
      qrcode:    'Analyze and decode this QR Code. Return the full content, the data type (URL, text, vCard, etc.) and any relevant encoded information.'
    };
    // THERMOSYS_OCR_I18N_ES : prompts en espagnol
    const prompts_es = {
      extract:   'Realiza una extracción OCR estricta y exhaustiva de todo el texto visible en esta imagen de placa de características industrial. Enumera cada valor con su etiqueta exacta. Responde íntegramente en español.',
      diagnose:  'Analiza técnicamente esta placa de características HVAC. Identifica los datos clave (potencia, refrigerante, presión, corriente) y señala cualquier anomalía o incoherencia técnica. Responde íntegramente en español.',
      conform:   'Comprueba la conformidad reglamentaria de esta placa de características HVAC según las normas EN 378, EN 60335, PED 2014/68/UE y F-Gas. Enumera los puntos conformes y las no conformidades. Responde íntegramente en español.',
      translate: 'Traduce técnicamente al español todos los términos y abreviaturas visibles en esta placa de características. Indica el término original, su traducción y su unidad SI si procede. Responde íntegramente en español.',
      barcode:   'Lee y decodifica íntegramente este código de barras o código QR. Devuelve todos los datos codificados, el formato detectado (EAN-13, QR, Data Matrix, Code 128, etc.) y su significado. Responde íntegramente en español.',
      qrcode:    'Analiza y decodifica este código QR. Devuelve el contenido completo, el tipo de datos (URL, texto, vCard, etc.) y cualquier información relevante codificada. Responde íntegramente en español.'
    };
    const prompts = (lang === 'es') ? prompts_es : (lang === 'en') ? prompts_en : prompts_fr;
    const promptText = prompts[mode] || prompts.extract;

    // ── Construction de la requête Gemini 2.5 Flash ────────────────
    // Modele reglable depuis Vercel (Settings > Environment Variables) : GEMINI_MODEL, GEMINI_API_VERSION. Defauts : gemini-2.5-flash, v1.
    const okId = s => /^[A-Za-z0-9._-]{1,64}$/.test(s);
    const GEMINI_MODEL = okId((process.env.GEMINI_MODEL || '').trim()) ? process.env.GEMINI_MODEL.trim() : 'gemini-2.5-flash';
    const GEMINI_API_VERSION = okId((process.env.GEMINI_API_VERSION || '').trim()) ? process.env.GEMINI_API_VERSION.trim() : 'v1beta';
    console.log('[THERMOSYS OCR] modele : ' + GEMINI_MODEL + ' (' + GEMINI_API_VERSION + ')');
    const mt = parseInt(process.env.GEMINI_MAX_TOKENS, 10);
    const GEMINI_MAX_TOKENS = (mt >= 1024 && mt <= 32768) ? mt : 8192;
    // Modeles 2.5 Flash : la reflexion interne consomme le plafond de longueur et coupe la reponse ; inutile pour lire une plaque.
    const THINKING_OFF = GEMINI_API_VERSION === 'v1beta' && /^gemini-2\.5-flash/.test(GEMINI_MODEL) && (process.env.GEMINI_THINKING || '').trim().toLowerCase() !== 'on';
    const payload = JSON.stringify({
      contents: [{
        parts: [
          { text: promptText },
          { inlineData: { mimeType: processedMime, data: processedBase64 } }
        ]
      }],
      generationConfig: {
        temperature:     0.1,
        topP:            0.95,
        maxOutputTokens: GEMINI_MAX_TOKENS,
        ...(THINKING_OFF ? { thinkingConfig: { thinkingBudget: 0 } } : {})
      }
    });

    const options = {
      hostname: 'generativelanguage.googleapis.com',
      port:     443,
      path:     `/${GEMINI_API_VERSION}/models/${GEMINI_MODEL}:generateContent?key=${aiKey}`,
      method:   'POST',
      headers:  {
        'Content-Type':   'application/json',
        'Content-Length': Buffer.byteLength(payload)
      }
    };

    // ── Appel HTTPS natif vers Gemini avec retry automatique (503) ─
    const callGemini = () => new Promise((resolve, reject) => {
      const gReq = https.request(options, (gRes) => {
        let data = '';
        gRes.on('data',  chunk => data += chunk);
        gRes.on('end',   ()    => {
          if (gRes.statusCode >= 200 && gRes.statusCode < 300) {
            resolve(data);
          } else {
            const ge = new Error(`Gemini API Error (${gRes.statusCode}): ${data.substring(0, 200)}`);
            ge.status = gRes.statusCode; ge.body = data;
            reject(ge);
          }
        });
      });
      gReq.on('error', e => reject(e));
      gReq.write(payload);
      gReq.end();
    });

    const sleep = ms => new Promise(r => setTimeout(r, ms));
    let responseText;
    let lastError;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        responseText = await callGemini();
        break; // succès
      } catch (err) {
        lastError = err;
        // quota journalier du palier gratuit atteint : inutile de reessayer
        if (err.status === 429 && /PerDay|per day|daily/i.test(String(err.body || '')))
          return res.status(429).json({ error: 'Limite journalière de l\'OCR atteinte, réessayez demain / Daily OCR limit reached, try again tomorrow / Límite diario de OCR alcanzado, inténtelo mañana.', code: 'quota_daily' });
        const is503 = err.message.indexOf('503') !== -1;
        const is429 = err.message.indexOf('429') !== -1;
        if ((is503 || is429) && attempt < 3) {
          console.log(`[THERMOSYS OCR] Tentative ${attempt}/3 échouée (${is503?'503':'429'}) — retry dans ${attempt * 2}s`);
          await sleep(attempt * 2000); // 2s, 4s
        } else {
          if (err.status === 429)
            return res.status(429).json({ error: 'Service OCR momentanément saturé, réessayez dans une minute / OCR service busy, try again in a minute / Servicio OCR saturado, inténtelo en un minuto.', code: 'quota_minute' });
          throw err;
        }
      }
    }

    // ── Extraction de la réponse ───────────────────────────────────
    const parsed     = JSON.parse(responseText);
    const textResult = parsed?.candidates?.[0]?.content?.parts?.[0]?.text
                    || 'Aucun texte extrait. Vérifiez la qualité de l\'image.';

    const finish = (parsed && parsed.candidates && parsed.candidates[0] && parsed.candidates[0].finishReason) || '';
    if (finish && finish !== 'STOP') console.log('[THERMOSYS OCR] finishReason : ' + finish);
    // Filet de securite : supprime les repetitions (meme libelle deja vu avec la meme valeur, ou avec une valeur vide). Une valeur differente et lisible est conservee.
    const dedupeOcr = (txt) => {
      const isBlank = v => /^(\(vide\)|\(empty\)|\(illisible\)|\(unreadable\)|\(vac[ií]o\)|\(ilegible\)|\(\s*\)|[-–—.]*|kW|A|V|Hz|W|kg|MPa|bar|mm)$/i.test(v.trim());
      const reL = /^\s*\*?\s*(?:Libell[ée]|Label|Etiqueta)\s*:\s*(.+?)\s*$/i, reV = /^\s*\*?\s*(?:Valeur|Value|Valor)\s*:\s*(.*?)\s*$/i;
      const reK = /^\s*\*?\s*([^:*]{3,60}?)\s*:\s*(.*?)\s*$/;
      const isHead = x => /^\s*\*\*[^*]+\*\*\s*$/.test(x);
      let L = String(txt).split('\n').filter(x => !/^\s*```[A-Za-z]*\s*$/.test(x));
      // 1) phrase d'introduction de l'IA avant le premier element de la liste
      let s0 = 0; while (s0 < L.length && L[s0].trim() && !/^\s*\*/.test(L[s0])) s0++;
      if (s0 > 0 && s0 < L.length && /^\s*(Voici|Here is|Here are|Here's|Aqu[ií] (?:est[aá]|tienes|tiene)|A continuaci[oó]n|Bas[aá]ndose|Seg[uú]n la imagen|Based on|Bas[eé] sur|Sur la base|D'apr[eè]s|En se basant)/i.test(L[0]) || (/:\s*$/.test(L.slice(0, s0).join(' ').trim()) && L.slice(0, s0).join(' ').trim().split(/\s+/).length >= 6 && L.slice(0, s0).join(' ').length < 400)) L = L.slice(s0);
      // 2) paires Libelle/Valeur repetees
      const out = [], seen = new Map();
      for (let i = 0; i < L.length; i++) {
        const m = reL.exec(L[i]), v = (i + 1 < L.length) ? reV.exec(L[i + 1]) : null;
        if (m && v) {
          const key = m[1].toLowerCase(), val = v[1].toLowerCase();
          if (seen.has(key)) {
            const s = seen.get(key);
            if (s.has(val) || isBlank(val)) { i++; continue; }
            s.add(val);
          } else seen.set(key, new Set([val]));
          out.push(L[i], L[i + 1]); i++; continue;
        }
        out.push(L[i]);
      }
      // 3) lignes repetees : identiques (>= 12 car.) ou "LIBELLE : valeur vide" dont le libelle a deja une valeur
      const seenLine = new Set(), seenKey = new Set(), mid = [];
      for (const ln of out) {
        const lk = ln.trim().toLowerCase();
        if (!isHead(ln) && !reL.test(ln) && !reV.test(ln)) {
          if (lk.length >= 12) { if (seenLine.has(lk)) continue; seenLine.add(lk); }
          const k = reK.exec(ln);
          if (k) { const key = k[1].toLowerCase(); if (seenKey.has(key) && isBlank(k[2])) continue; seenKey.add(key); }
        }
        mid.push(ln);
      }
      // 4) titres de section sans contenu, lignes vides en double
      const res = [];
      for (let i = 0; i < mid.length; i++) {
        if (isHead(mid[i])) { let j = i + 1; while (j < mid.length && !mid[j].trim()) j++; if (j >= mid.length || isHead(mid[j])) continue; }
        if (!mid[i].trim() && res.length && !res[res.length - 1].trim()) continue;
        res.push(mid[i]);
      }
      return res.join('\n').replace(/^\s+|\s+$/g, '');
    };
    const cleaned = (/^Aucun texte extrait/.test(textResult) && lang === 'es') ? 'No se ha extraído ningún texto. Compruebe la calidad de la imagen.'
      : (/^Aucun texte extrait/.test(textResult) && lang === 'en') ? 'No text extracted. Check the image quality.'
      : dedupeOcr(textResult);
    const cut = (finish === 'MAX_TOKENS');
    const textOut = (cut && lang === 'es')
      ? cleaned + '\n\n⚠ Resultado incompleto (límite de longitud alcanzado): vuelva a ejecutar el análisis o fotografíe la placa en dos partes.'
      : cut
      ? cleaned + '\n\n⚠ Résultat incomplet (limite de longueur atteinte) : relancez l\'analyse ou photographiez la plaque en deux parties. / Incomplete result (length limit reached): run the analysis again or photograph the plate in two parts.'
      : cleaned;
    return res.status(200).json({ text: textOut, model: GEMINI_MODEL, finishReason: finish, truncated: cut });

  } catch (error) {
    console.error('[THERMOSYS OCR] Error:', error.message);
    return res.status(500).json({ error: 'Erreur du service OCR, réessayez / OCR service error, try again / Error del servicio OCR, inténtelo de nuevo.', code: 'ocr_error' });
  }
}

module.exports = handler;
