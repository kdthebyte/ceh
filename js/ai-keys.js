/* Shared AI settings for the AI interviewer (interview.js), the chat tutor (chat.js) and the
   News page briefing (page-news.js).
   Two providers, both used with the VISITOR'S OWN key (a public site must never contain a key):
   - Google Gemini, free tier: key from Google AI Studio, called directly at generativelanguage.googleapis.com
   - Anthropic Claude, paid:   key from the Claude Console, called with the official SDK in js/vendor/
   Storage: localStorage 'ceh-atlas-ai' = { model, key?, gkey? } (keys only when "Remember" is ticked),
            otherwise sessionStorage 'ceh-atlas-ai-key' (Claude) and 'ceh-atlas-ai-gkey' (Gemini).
            localStorage 'ceh-atlas-ai-gx' = Gemini models that ran out today (so "Gemini Auto" skips them).
   "Gemini Auto" tries the free models in order and moves to the next one when a model's free quota is
   used up, is busy or is not offered to this key. Free limits are set by Google per Google Cloud project,
   reset at midnight US Pacific time and change often; the numbers in the notes below are rough. */
(() => {
  const A = window.ATLAS;
  const AIK = 'ceh-atlas-ai';
  const local = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const sess = {
    get(k) { try { return sessionStorage.getItem(k) || ''; } catch (e) { return ''; } },
    set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} },
    del(k) { try { sessionStorage.removeItem(k); } catch (e) {} }
  };

  const AUTO = 'gemini-auto';
  const MODELS = [
    { id: AUTO, p: 'google', name: 'Gemini Auto', note: 'free · recommended · switches model by itself when one runs out' },
    { id: 'gemini-4-hydrogen', p: 'google', name: 'Gemini 4 Hydrogen', note: 'free · newest and smartest · small daily limit' },
    { id: 'gemini-3.8-flash', p: 'google', name: 'Gemini 3.8 Flash', note: 'free · strong · about 20 a day' },
    { id: 'gemini-3.5-flash-lite', p: 'google', name: 'Gemini 3.5 Flash-Lite', note: 'free · fast · about 500 a day' },
    { id: 'gemini-3.1-flash-lite', p: 'google', name: 'Gemini 3.1 Flash-Lite', note: 'free · fast · about 500 a day' },
    { id: 'claude-haiku-5-5', p: 'anthropic', name: 'Claude Haiku 5.5', note: 'paid · under ₹1 per interview' },
    { id: 'claude-sonnet-5-5', p: 'anthropic', name: 'Claude Sonnet 5.5', note: 'paid · about ₹10-15 per interview' },
    { id: 'claude-opus-5-5', p: 'anthropic', name: 'Claude Opus 5.5', note: 'paid · best · about ₹20-30 per interview' }
  ];
  /* Order Gemini Auto tries. "smart" = best grading first (interviews, briefings); "fast" = quickest first (chat). */
  const ORDER = {
    smart: ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'],
    fast: ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-4-hydrogen']
  };
  const EXTRA_NAMES = { 'gemini-3.6-flash': 'Gemini 3.6 Flash' };
  const PROVIDERS = {
    google: { name: 'Google Gemini', short: 'Gemini', tag: 'Free tier', host: 'generativelanguage.googleapis.com', slot: 'gkey', sk: AIK + '-gkey', placeholder: 'Paste your Gemini API key (starts with AIza)' },
    anthropic: { name: 'Anthropic Claude', short: 'Claude', tag: 'Paid', host: 'api.anthropic.com', slot: 'key', sk: AIK + '-key', placeholder: 'sk-ant-...' }
  };
  const DEFAULT = AUTO;
  const providerOf = id => (/^gemini/.test(id) ? 'google' : 'anthropic');
  const modelOf = id => MODELS.find(m => m.id === id);
  function cfg() {
    const c = Object.assign({ model: DEFAULT, key: '', gkey: '' }, local.get(AIK, {}) || {});
    if (!modelOf(c.model)) c.model = DEFAULT;
    return c;
  }
  const keyFor = p => { const P = PROVIDERS[p], c = cfg(); return c[P.slot] || sess.get(P.sk); };
  const remembered = p => !!cfg()[PROVIDERS[p].slot];
  const write = c => { const o = { model: c.model }; if (c.key) o.key = c.key; if (c.gkey) o.gkey = c.gkey; local.set(AIK, o); };
  /* Save the model and (optionally) a new key for that model's provider. An empty key keeps the saved one. */
  function save({ model, key, remember }) {
    const c = cfg(), p = providerOf(model), P = PROVIDERS[p];
    if (modelOf(model)) c.model = model;
    const k = (key || '').trim() || keyFor(p);
    if (k) { if (remember) { c[P.slot] = k; sess.del(P.sk); } else { c[P.slot] = ''; sess.set(P.sk, k); } }
    if (key && p === 'google') clearMarks();
    write(c);
    return !!k;
  }
  function setModel(model) { const c = cfg(); if (modelOf(model)) { c.model = model; write(c); } }
  function forget(p) { const c = cfg(); c[PROVIDERS[p].slot] = ''; sess.del(PROVIDERS[p].sk); write(c); if (p === 'google') clearMarks(); }
  const modelName = id => (modelOf(id) || { name: EXTRA_NAMES[id] || id }).name;
  const options = (sel, only) => ['google', 'anthropic'].filter(p => !only || p === only).map(p =>
    `<optgroup label="${PROVIDERS[p].name} · ${PROVIDERS[p].tag.toLowerCase()}">${MODELS.filter(m => m.p === p).map(m => `<option value="${m.id}"${m.id === sel ? ' selected' : ''}>${m.name} · ${m.note}</option>`).join('')}</optgroup>`).join('');

  /* ---------- free-quota bookkeeping for Gemini Auto ---------- */
  const GX = AIK + '-gx';
  /* next midnight US Pacific time, when Google resets "requests per day" */
  function nextReset() {
    const now = new Date();
    try {
      const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', hourCycle: 'h23', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(now);
      const g = t => +((parts.find(x => x.type === t) || {}).value || 0);
      const left = ((23 - (g('hour') % 24)) * 3600 + (59 - g('minute')) * 60 + (60 - g('second'))) * 1000;
      return now.getTime() + left;
    } catch (e) { return now.getTime() + 12 * 3600e3; }
  }
  const resetText = () => { try { return new Date(nextReset()).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); } catch (e) { return 'midnight US Pacific time'; } };
  function marks() {
    const o = local.get(GX, {}) || {}, now = Date.now();
    let changed = false;
    Object.keys(o).forEach(k => { if (!o[k] || !(o[k].until > now)) { delete o[k]; changed = true; } });
    if (changed) local.set(GX, o);
    return o;
  }
  function mark(model, why) {
    const o = marks();
    const until = why === 'daily' ? nextReset() : why === 'minute' ? Date.now() + 65e3 : Date.now() + 2 * 864e5;
    o[model] = { until, why };
    local.set(GX, o);
  }
  function clearMarks() { local.set(GX, {}); }
  /* which free models Auto can still use today, in the order it will try them */
  const usable = prefer => { const mk = marks(); return ORDER[prefer === 'fast' ? 'fast' : 'smart'].filter(m => !mk[m]); };

  /* ---------- Gemini REST client (generateContent / streamGenerateContent / models.list) ---------- */
  const ROOT = 'https://generativelanguage.googleapis.com/v1beta/';
  const BASE = ROOT + 'models/';
  class GeminiError extends Error {
    constructor(status, body) {
      const e = (body && body.error) || {};
      super(e.message || (status ? 'HTTP ' + status : 'Gemini error'));
      this.name = 'GeminiError';
      this.status = status || e.code || 0;
      this.code = e.status || '';
      const det = JSON.stringify(e.details || []);
      this.reason = ((e.details || []).find(d => d && d.reason) || {}).reason || '';
      this.daily = /PerDay/i.test(det) || /per day/i.test(this.message);
      this.zero = /limit: ?0\b/.test(this.message) || /"quotaValue":"0"/.test(det);
    }
  }
  /* what kind of failure this is, for Auto switching and for the message shown to the learner */
  function kind(e) {
    if (!e) return 'other';
    if (e.name === 'AbortError') return 'abort';
    if (e.all) return 'all';
    if (!(e instanceof GeminiError)) return 'net';
    const m = e.message || '';
    if (e.reason === 'API_KEY_INVALID' || /api key not valid|api_key_invalid|api key expired/i.test(m)) return 'key';
    if (/location is not supported|not supported in your (country|region)|user location/i.test(m)) return 'region';
    if (e.status === 429) return e.zero ? 'zero' : e.daily ? 'daily' : 'minute';
    if (e.status === 404) return 'missing';
    if (e.status === 403) return 'forbidden';
    if (e.status === 400 && /thinking/i.test(m)) return 'thinking';
    if (e.status >= 500) return 'busy';
    return 'other';
  }
  const toContents = msgs => msgs.map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: String(m.content) }] }));
  const textOf = j => {
    const c = j && j.candidates && j.candidates[0];
    const parts = (c && c.content && c.content.parts) || [];
    return parts.filter(p => typeof p.text === 'string' && !p.thought).map(p => p.text).join('');
  };
  async function post(url, key, body, signal) {
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify(body), signal });
    if (!res.ok) { let j = null; try { j = await res.json(); } catch (e) {} throw new GeminiError(res.status, j); }
    return res;
  }
  /* Thinking: "low" gives better grading for a small wait. Flash-Lite and 3.6 Flash also accept "minimal" (fastest),
     used for chat. Gemini 4 and 3.8 Flash reject "minimal". Unknown models get no thinking setting at all. */
  const THINKS = /^gemini-(4-hydrogen|3\.8-flash|3\.6-flash|3\.5-flash-lite|3\.1-flash-lite)$/;
  const thinkLevel = (model, fast) => (fast && /flash-lite$|^gemini-3\.6-flash$/.test(model) ? 'minimal' : 'low');
  const request = (o, model) => {
    const b = { contents: toContents(o.messages) };
    if (o.system) b.systemInstruction = { parts: [{ text: o.system }] };
    const gc = {};
    if (o.json) gc.responseMimeType = 'application/json';
    if (o.maxTokens) gc.maxOutputTokens = o.maxTokens;
    if (!o.noThink && THINKS.test(model)) gc.thinkingConfig = { thinkingLevel: thinkLevel(model, o.fast) };
    if (Object.keys(gc).length) b.generationConfig = gc;
    return b;
  };
  /* One answer from one model. Returns { text, finish, blocked }. */
  async function generateOne(o, model) {
    const res = await post(BASE + encodeURIComponent(model) + ':generateContent', o.key, request(o, model), o.signal);
    const j = await res.json();
    const c = j.candidates && j.candidates[0];
    return { text: textOf(j), finish: (c && c.finishReason) || '', blocked: (j.promptFeedback && j.promptFeedback.blockReason) || '' };
  }
  /* Streaming answer (server-sent events) from one model. onText(fullTextSoFar) runs for every chunk. */
  async function streamOne(o, model) {
    const res = await post(BASE + encodeURIComponent(model) + ':streamGenerateContent?alt=sse', o.key, request(o, model), o.signal);
    let text = '', finish = '', blocked = '';
    const take = raw => {
      let j; try { j = JSON.parse(raw); } catch (e) { return; }
      if (j.error) { const er = new GeminiError(j.error.code, j); er.partial = !!text; throw er; }
      const t = textOf(j);
      if (t) { text += t; o.onText && o.onText(text); }
      const c = j.candidates && j.candidates[0];
      if (c && c.finishReason) finish = c.finishReason;
      if (j.promptFeedback && j.promptFeedback.blockReason) blocked = j.promptFeedback.blockReason;
    };
    if (!res.body || !res.body.getReader) {
      String(await res.text()).split(/\r?\n\r?\n/).forEach(ev => { const d = ev.split(/\r?\n/).filter(l => l.startsWith('data:')).map(l => l.slice(5).trim()).join('\n'); if (d) take(d); });
      return { text, finish, blocked };
    }
    const reader = res.body.getReader(), dec = new TextDecoder();
    let buf = '', data = [];
    const line = l => { if (l === '') { if (data.length) { take(data.join('\n')); data = []; } } else if (l.startsWith('data:')) data.push(l.slice(5).replace(/^ /, '')); };
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let i;
      while ((i = buf.indexOf('\n')) >= 0) { line(buf.slice(0, i).replace(/\r$/, '')); buf = buf.slice(i + 1); }
    }
    if (buf) line(buf.replace(/\r$/, ''));
    line('');
    return { text, finish, blocked };
  }
  /* Main entry. o = { key, model, system, messages, json, stream, onText, signal, prefer: 'smart'|'fast', fast, maxTokens, onSwitch }
     With model "gemini-auto" it walks the free models and skips any that ran out today.
     Returns { text, finish, blocked, model } (model = the one that answered). */
  async function call(o) {
    const auto = o.model === AUTO;
    let list = auto ? usable(o.prefer) : [o.model];
    if (!list.length) list = ORDER[o.prefer === 'fast' ? 'fast' : 'smart'].slice(0, 1).concat(ORDER.smart.slice(-1)); // all marked: try once more
    let last = null, tried = 0;
    for (const m of list) {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const r = await (o.stream ? streamOne : generateOne)(Object.assign({}, o, { noThink: attempt > 0 }), m);
          r.model = m;
          A.ai.lastModel = m;
          return r;
        } catch (e) {
          const k = kind(e);
          if (k === 'thinking' && attempt === 0) continue; // this model does not like the thinking setting: ask again without it
          if (!auto || e.partial || ['abort', 'key', 'region', 'net', 'other', 'thinking'].includes(k)) throw e;
          mark(m, k === 'daily' ? 'daily' : (k === 'minute' || k === 'busy') ? 'minute' : 'long');
          last = e; tried++;
          if (o.onSwitch) { const nx = list[list.indexOf(m) + 1]; if (nx) o.onSwitch(m, nx, k); }
          break;
        }
      }
    }
    const quotaOnly = last && ['daily', 'zero', 'minute'].includes(kind(last));
    const err = new GeminiError(last ? last.status : 429, { error: { message: last ? last.message : 'No free Gemini model is left today.' } });
    err.all = quotaOnly; err.tried = tried; err.lastKind = kind(last);
    throw err;
  }
  /* Kept for older callers: plain single-model calls through the same Auto logic. */
  const generate = o => call(Object.assign({}, o, { stream: false }));
  const stream = o => call(Object.assign({}, o, { stream: true }));

  /* Checks a key: lists the models it can use (free, does not touch the daily quota),
     then sends one tiny request on a Flash-Lite model to prove the free tier works for this key. */
  async function test(key, signal) {
    const res = await fetch(ROOT + 'models?pageSize=1000', { headers: { 'x-goog-api-key': key }, signal });
    if (!res.ok) { let j = null; try { j = await res.json(); } catch (e) {} throw new GeminiError(res.status, j); }
    const j = await res.json();
    const names = (j.models || []).map(m => String(m.name || '').replace(/^models\//, ''));
    const all = ORDER.smart;
    const have = all.filter(id => names.includes(id));
    if (have.length) { clearMarks(); all.filter(id => !have.includes(id)).forEach(id => mark(id, 'long')); }
    const r = await call({ key, model: AUTO, prefer: 'fast', fast: true, maxTokens: 200, messages: [{ role: 'user', content: 'Reply with just the word OK.' }], signal });
    return { models: have, listed: names.length, answered: r.model, reply: (r.text || '').trim().slice(0, 40) };
  }

  /* Plain-English explanation of a failed Gemini call. hard = later calls will fail the same way. */
  function explain(e) {
    const k = kind(e), m = (e && e.message) || '';
    if (k === 'abort') return { msg: 'Stopped.', hard: false };
    if (k === 'net') return { msg: 'Could not reach Google\'s Gemini API. Check your internet connection, VPN or ad-blocker.', hard: false };
    if (k === 'all') return { msg: `You have used today's free Gemini requests on every free model. They come back at about ${resetText()} (your time). Until then the offline coach checks your answers.`, hard: true };
    if (k === 'key') return { msg: 'Google rejected this API key. Copy it again from Google AI Studio (aistudio.google.com/apikey) and paste it in the AI settings.', hard: true };
    if (k === 'region') return { msg: 'Google does not offer the Gemini API in your location.', hard: true };
    if (k === 'zero') return { msg: 'This Gemini model has no free quota on your key. Pick "Gemini Auto" in the AI settings: it uses the models your key can use.', hard: true };
    if (k === 'daily') return { msg: `You have used today's free requests for this Gemini model. Pick "Gemini Auto" (it moves to another free model by itself), or wait for the reset at about ${resetText()} your time.`, hard: true };
    if (k === 'minute') return { msg: 'Gemini\'s free tier allows only a few requests per minute. Wait a minute and try again.', hard: false };
    if (k === 'forbidden') return { msg: 'This key is not allowed to use the Gemini API (403). Create a new key in Google AI Studio, or check the key\'s restrictions.', hard: true };
    if (k === 'missing') return { msg: 'This Gemini model is not available for your key (404). Pick "Gemini Auto" in the AI settings.', hard: true };
    if (k === 'busy') return { msg: `Gemini is busy or having problems (${e.status}). Try again in a minute.`, hard: false };
    return { msg: `Gemini error${e && e.status ? ' ' + e.status : ''}: ${m.slice(0, 220)}`, hard: false };
  }
  const BLOCK = 'Gemini\'s safety filter stopped this reply. Try rephrasing it as "how does it work and how do I detect or prevent it".';
  /* the model that actually answered last (Gemini Auto picks one), else the chosen model */
  const usedName = () => { const c = cfg().model, m = A.ai.lastModel; return modelName(m && (m === c || (c === AUTO && providerOf(m) === 'google')) ? m : c); };

  A.ai = { AIK, AUTO, MODELS, ORDER, PROVIDERS, providerOf, modelOf, modelName, cfg, keyFor, remembered, save, setModel, forget, options,
    activeKey: () => keyFor(providerOf(cfg().model)),
    lastModel: null, usedName,
    gemini: { call, generate, stream, test, explain, kind, usable, marks, clearMarks, resetText, GeminiError, BLOCK } };
})();
