(function () {
  'use strict';

  var MAX_CHARS = 30;
  var LANGS = ['zh', 'en', 'ja'];
  var KEY = 'xiruermuzi-lang';
  var ZH_REGIONS = ['CN', 'HK', 'TW', 'MO'];
  var JA_REGIONS = ['JP'];

  var form = document.getElementById('searchForm');
  var input = document.getElementById('charInput');
  var btn = document.getElementById('searchBtn');
  var resultsEl = document.getElementById('results');
  var messageEl = document.getElementById('message');
  var modal = document.getElementById('modal');
  var modalBody = document.getElementById('modalBullets');
  var modalTitle = document.getElementById('modalTitle');
  var modalClose = document.getElementById('modalClose');
  var diagEl = document.getElementById('langDiag');

  var byChar = new Map();
  var pyIndex = new Map();
  var variants = { map: {}, std: {}, simp: {} };
  var I18N = null;
  var LANG = 'zh';
  var LAST = '';
  var STATS = { chars: 0, readings: 0 };
  var TONE_MARKS = ['¯（ā）', 'ˆ（â）', 'ˋ（à）', '´（á）', '˘（ă）'];
  var TONE_VALUES = ['44', '21', '53', '35', '23'];
  var TONE_EXAMPLES = ['西 si1', '秦 cin2', '古 gu3', '大 da4', '八 baq5'];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function isHan(ch) {
    var o = ch.codePointAt(0);
    return (o >= 0x3400 && o <= 0x4DBF) || (o >= 0x4E00 && o <= 0x9FFF) ||
      (o >= 0xF900 && o <= 0xFAFF) || (o >= 0x20000 && o <= 0x2A6DF) ||
      (o >= 0x2A700 && o <= 0x2EBEF) || (o >= 0x30000 && o <= 0x3134F) ||
      (o >= 0x2F800 && o <= 0x2FA1F);
  }

  function fold(s) {
    return String(s).toLowerCase()
      .replace(/û/g, 'u').replace(/î/g, 'i').replace(/é/g, 'e')
      .replace(/ü/g, 'u').replace(/ê/g, 'e');
  }

  function pack() {
    return (I18N && I18N.langs[LANG]) || (I18N && I18N.langs.zh) || {};
  }

  function t(key, vars) {
    var v = pack()[key];
    if (Array.isArray(v)) return v;
    if (v == null) return '';
    return vars ? String(v).replace(/\{(\w+)\}/g, function (_, k) {
      return vars[k] != null ? vars[k] : '';
    }) : v;
  }

  /* ───────── 資料載入與索引 ───────── */
  function loadData() {
    return Promise.all([
      fetch('data/xiru.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }),
      fetch('data/variants.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }),
      fetch('data/i18n.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    ]).then(function (out) {
      var records = out[0];
      variants = out[1];
      I18N = out[2];
      var readings = 0;
      records.forEach(function (rec) {
        byChar.set(rec.character, rec);
        readings += rec.readings.length;
        rec.readings.forEach(function (r, idx) {
          addPy(r.pinyin, rec.character, idx);
          addPy(r.pinyin + r.tone, rec.character, idx);
          addPy(fold(r.pinyin), rec.character, idx);
          addPy(fold(r.pinyin) + r.tone, rec.character, idx);
        });
      });
      STATS.chars = records.length;
      STATS.readings = readings;
    });
  }

  function addPy(key, ch, idx) {
    if (!key) return;
    var list = pyIndex.get(key);
    if (!list) { pyIndex.set(key, [{ ch: ch, i: idx }]); return; }
    for (var k = 0; k < list.length; k++) {
      if (list[k].ch === ch && list[k].i === idx) return;
    }
    list.push({ ch: ch, i: idx });
  }

  /* ───────── 語言判定 ───────── */
  function applyLang(lang, persist) {
    if (LANGS.indexOf(lang) < 0) lang = 'zh';
    LANG = lang;
    document.documentElement.lang = lang === 'en' ? 'en' : (lang === 'ja' ? 'ja' : 'zh-Hant');
    if (I18N) {
      var d = pack();
      document.title = d.docTitle || document.title;
      document.getElementById('titleA').textContent = d.h1a || '';
      document.getElementById('titleB').textContent = d.h1b || '';
      document.getElementById('subtitle').textContent = d.subtitle || '';
      input.setAttribute('placeholder', d.placeholder || '');
      btn.textContent = d.search || '';
      var chips = document.getElementById('chips');
      chips.innerHTML = '<span class="chips-label">' + esc(d.chipsLabel || '') + '</span>' +
        (d.chips || []).map(function (ch) {
          return '<button type="button" class="chip" data-q="' + esc(ch) + '">' + esc(ch) + '</button>';
        }).join('');
      document.getElementById('legend').innerHTML = (d.legend || []).map(function (x) {
        return '<span class="item">' + esc(x) + '</span>';
      }).join('');
      document.getElementById('meta').innerHTML =
        '<span>' + esc((d.metaChars || '').replace('{n}', STATS.chars)) + '</span>' +
        '<span>' + esc((d.metaReadings || '').replace('{m}', STATS.readings)) + '</span>' +
        '<span>' + esc(d.metaCompat || '') + '</span>';
      document.getElementById('schemeText').textContent = d.schemeBar || '';
      document.getElementById('schemeMore').textContent = d.schemeMore || '';
      document.getElementById('aboutTitle').textContent = d.aboutTitle || '';
      document.getElementById('aboutBody').textContent = d.aboutBody || '';
      document.getElementById('aboutLinksLabel').textContent = d.modalLinks || '';
      document.getElementById('linkScheme').textContent = d.linkScheme || '';
      document.getElementById('linkIme').textContent = d.linkIme || '';
      document.getElementById('footerNote').textContent = d.footerNote || '';
      document.getElementById('langSwitcher').setAttribute('aria-label', d.langMenu || '');
      modalClose.setAttribute('aria-label', d.modalClose || 'Close');
      if (modal.classList.contains('open')) buildModal();
    }
    var sw = document.getElementById('langSwitcher').querySelectorAll('button');
    for (var i = 0; i < sw.length; i++) {
      sw[i].setAttribute('aria-pressed', sw[i].getAttribute('data-lang') === lang ? 'true' : 'false');
    }
    if (persist) { try { localStorage.setItem(KEY, lang); } catch (e) {} }
    if (LAST) doSearch(LAST, false);
  }

  // 系統語言：中文（簡繁及各變體）→ zh；日語 → ja；其餘交給 IP 判定，IP 無結果則英文兜底。
  function sysLang() {
    var ls = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || ''];
    for (var i = 0; i < ls.length; i++) {
      var l = String(ls[i] || '').toLowerCase();
      if (/^zh(-|_|$)/.test(l)) return 'zh';
      if (/^ja(-|_|$)/.test(l)) return 'ja';
    }
    return null;
  }

  function regionLang(code) {
    var c = String(code || '').toUpperCase();
    if (ZH_REGIONS.indexOf(c) >= 0) return 'zh';
    if (JA_REGIONS.indexOf(c) >= 0) return 'ja';
    return 'en';
  }

  function ipLang(cb) {
    var done = false;
    function fin(c) { if (done) return; done = true; cb(c); }
    try {
      var x = new XMLHttpRequest();
      x.open('GET', 'https://api.country.is/', true);
      x.timeout = 1800;
      x.onload = function () {
        try { var j = JSON.parse(x.responseText); fin(j && j.country); } catch (e) { fin(null); }
      };
      x.onerror = x.ontimeout = function () {
        try {
          var y = new XMLHttpRequest();
          y.open('GET', 'https://www.cloudflare.com/cdn-cgi/trace', true);
          y.timeout = 1800;
          y.onload = function () {
            var m = /(?:^|\n)loc=([A-Za-z]{2})/.exec(y.responseText || '');
            fin(m ? m[1] : null);
          };
          y.onerror = y.ontimeout = function () { fin(null); };
          y.send();
        } catch (e2) { fin(null); }
      };
      x.send();
    } catch (e) { fin(null); }
  }

  function langDiag(info) {
    try { if (window.console) console.info('[xiruermuzi-lang]', info); } catch (e) {}
    if (!/[?&]lang=debug/i.test(location.search)) return;
    diagEl.hidden = false;
    var parts = [];
    for (var k in info) parts.push(k + '=' + info[k]);
    diagEl.textContent = (t('diagPrefix') || '') + parts.join(' · ');
  }

  function initLang() {
    var forced = null;
    try {
      var q = /[?&]lang=([^&#]+)/i.exec(location.search);
      if (q) {
        var raw = decodeURIComponent(q[1]).toLowerCase();
        if (raw === 'auto') { try { localStorage.removeItem(KEY); } catch (e) {} }
        else if (/^(zh|hant|zh-hant|zh-hans|cn)$/.test(raw)) forced = 'zh';
        else if (/^(ja|jp|jpn)$/.test(raw)) forced = 'ja';
        else if (/^(en|eng)$/.test(raw)) forced = 'en';
      }
    } catch (e) {}
    if (forced) { applyLang(forced, false); langDiag({ reason: 'url', lang: forced }); return; }

    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    if (saved && LANGS.indexOf(saved) >= 0) {
      applyLang(saved, false);
      langDiag({ reason: 'manual', lang: saved });
      return;
    }

    var sys = sysLang();
    if (sys) {
      applyLang(sys, false);
      langDiag({ reason: 'system', lang: sys, languages: (navigator.languages || [navigator.language || '']).join(',') });
      return;
    }

    var host = location.hostname;
    var online = location.protocol !== 'file:' && host && host !== 'localhost' && host !== '127.0.0.1' && host !== '::1';
    var isBot = /bot|crawler|spider|slurp|yandex|baiduspider|googlebot|bingbot/i.test(navigator.userAgent || '');
    if (online && !isBot) {
      ipLang(function (country) {
        var lang = country ? regionLang(country) : 'en';
        applyLang(lang, false);
        langDiag({ reason: 'ip', country: country || '-', lang: lang, languages: (navigator.languages || [navigator.language || '']).join(',') });
      });
    } else {
      applyLang('en', false);
      langDiag({ reason: 'offline', lang: 'en' });
    }
  }

  /* ───────── 渲染 ───────── */
  function toneName(n) {
    var names = t('tones');
    return (Array.isArray(names) && names[n - 1]) ? names[n - 1] : '';
  }

  function renderReading(r) {
    var h = '<div class="reading' + (r.derived ? ' derived' : '') + '"><div class="read-main">';
    h += '<span class="py" title="' + esc(t('labelPinyin')) + '">' + esc(r.pinyin) +
      '<span class="tn">' + esc(r.tone) + '</span></span>';
    h += '<span class="ipa" title="' + esc(t('labelIpa')) + '">[' + esc(r.ipa) +
      '<sup>' + esc(r.value) + '</sup>]</span>';
    h += '<span class="xiru" title="' + esc(t('labelXiru')) + '：' +
      esc((r.initial === 'Ø' ? 'Ø' : r.initial) + ' + ' + r.final) + '">' + esc(r.xiru) + '</span>';
    h += '</div><div class="read-sub">';
    h += '<span class="tag tone-tag">' + esc(toneName(r.tone)) + ' ' + esc(r.value) + '</span>';
    if (r.half) h += '<span class="tag half-tag">' + esc(t('labelHalf')) + '</span>';
    if (r.derived) {
      var tip = [r.src, r.note].filter(Boolean).join(' · ');
      h += '<span class="tag ai-tag" title="' + esc(tip) + '">' + esc(t('labelAI')) + '</span>';
    }
    if (r.fanqie) h += '<span class="kv">' + esc(t('labelFanqie')) + ' <b>' + esc(r.fanqie) + '</b></span>';
    h += '<span class="kv">' + esc(t('labelXiaoyun')) + ' <b>' + esc(r.final) + '</b></span>';
    if (r.she) h += '<span class="kv">' + esc(t('labelShe')) + ' <b>' + esc(r.she) + '</b></span>';
    if (r.derived && r.note) h += '<span class="kv ai-note">' + esc(r.note) + '</span>';
    h += '</div></div>';
    return h;
  }

  function renderCard(ch, readings, queryChar) {
    var std = variants.std && variants.std[ch];
    var simp = variants.simp && variants.simp[ch];
    var h = '<section class="char-card"><div class="char-head">';
    h += '<div class="glyph" lang="zh-Hant">' + esc(ch) + '</div>';
    h += '<div class="head-info"><div class="head-title"><span class="head-char">' + esc(ch) +
      '</span></div><div class="head-forms">';
    if (queryChar && queryChar !== ch) {
      h += '<span class="form-tag">' + esc(t('labelQueryChar')) + ' <b>' + esc(queryChar) + '</b></span>';
    }
    if (std && std !== ch) {
      h += '<span class="form-tag">' + esc(t('labelStd')) + ' <b>' + esc(std) + '</b></span>';
    }
    if (simp && simp !== ch) {
      h += '<span class="form-tag">' + esc(t('labelSimp')) + ' <b>' + esc(simp) + '</b></span>';
    }
    h += '</div></div></div><div class="readings">';
    readings.forEach(function (r) { h += renderReading(r); });
    h += '</div></section>';
    return h;
  }

  function renderMissing(ch) {
    return '<div class="missing-card"><span class="mchar">' + esc(ch) + '</span>' +
      esc((t('msgMissing') || '').replace('{ch}', ch)) + '</div>';
  }

  function setMessage(text, cls) {
    messageEl.textContent = text || '';
    messageEl.className = 'message' + (cls ? ' ' + cls : '');
  }

  function doCharSearch(chars, rawInput, updateUrl) {
    var seenHeads = new Set();
    var html = '';
    chars.forEach(function (orig) {
      var ch = orig;
      try { ch = orig.normalize('NFKC'); } catch (e) {}
      var heads = (variants.map && variants.map[ch]) || (byChar.has(ch) ? [ch] : []);
      if (!heads || !heads.length) {
        html += renderMissing(ch);
        return;
      }
      heads.forEach(function (head) {
        if (seenHeads.has(head)) return;
        var rec = byChar.get(head);
        if (!rec) return;
        seenHeads.add(head);
        html += renderCard(head, rec.readings, ch);
      });
    });
    resultsEl.innerHTML = html;
    if (updateUrl) {
      try { history.replaceState(null, '', location.pathname + '?q=' + encodeURIComponent(rawInput)); } catch (e) {}
    }
  }

  function doPinyinSearch(raw, updateUrl) {
    var q = raw.trim().toLowerCase().replace(/[\s'·]+/g, '');
    var entries = pyIndex.get(q) || pyIndex.get(fold(q)) || null;
    if (!entries) {
      setMessage((t('msgPinyinNone') || '').replace('{q}', q) + ' ' + (t('msgPinyinHint') || ''), 'info');
      resultsEl.innerHTML = '';
      if (updateUrl) {
        try { history.replaceState(null, '', location.pathname + '?q=' + encodeURIComponent(raw.trim())); } catch (e) {}
      }
      return;
    }
    var grouped = new Map();
    entries.forEach(function (e) {
      var set = grouped.get(e.ch);
      if (!set) { set = new Set(); grouped.set(e.ch, set); }
      set.add(e.i);
    });
    setMessage((t('msgPinyinHeader') || '').replace('{q}', q).replace('{n}', grouped.size), 'info');
    var html = '';
    grouped.forEach(function (idxSet, ch) {
      var rec = byChar.get(ch);
      if (!rec) return;
      var readings = [];
      idxSet.forEach(function (i) { if (rec.readings[i]) readings.push(rec.readings[i]); });
      if (readings.length) html += renderCard(ch, readings, null);
    });
    resultsEl.innerHTML = html;
    if (updateUrl) {
      try { history.replaceState(null, '', location.pathname + '?q=' + encodeURIComponent(raw.trim())); } catch (e) {}
    }
  }

  function doSearch(raw, updateUrl) {
    LAST = raw || '';
    var text = String(raw || '').trim();
    if (!text) { setMessage(t('msgEmpty'), 'error'); resultsEl.innerHTML = ''; return; }
    var chars = [];
    var latin = false;
    var seen = new Set();
    var arr = Array.from(text);
    for (var i = 0; i < arr.length; i++) {
      var ch = arr[i];
      if (isHan(ch)) {
        if (!seen.has(ch)) { seen.add(ch); chars.push(ch); }
      } else if (/[A-Za-z0-9À-ÿĀ-ſ]/.test(ch)) {
        latin = true;
      }
    }
    if (chars.length && latin) { setMessage(t('msgMixed'), 'error'); resultsEl.innerHTML = ''; return; }
    if (chars.length) {
      if (chars.length > MAX_CHARS) {
        setMessage((t('msgTooMany') || '').replace('{n}', MAX_CHARS), 'error');
        resultsEl.innerHTML = '';
        return;
      }
      setMessage('', '');
      doCharSearch(chars, text, updateUrl);
    } else {
      doPinyinSearch(text, updateUrl);
    }
  }

  /* ───────── 音系浮窗 ───────── */
  function buildModal() {
    var d = pack();
    modalTitle.textContent = d.modalTitle || '';
    document.getElementById('modalLead').textContent = d.modalLead || '';
    modalBody.innerHTML = (d.modalBullets || []).map(function (x) {
      return '<li>' + esc(x) + '</li>';
    }).join('');
    var tones = d.tones || [];
    var html = '<table><thead><tr><th>' + esc(d.thTone) + '</th><th>' + esc(d.thMark) +
      '</th><th>' + esc(d.thValue) + '</th><th>' + esc(d.thNumber) + '</th><th>' +
      esc(d.thExample) + '</th></tr></thead><tbody>';
    for (var i = 0; i < 5; i++) {
      html += '<tr><td>' + esc(tones[i] || '') + '</td><td>' + esc(TONE_MARKS[i]) +
        '</td><td>' + esc(TONE_VALUES[i]) + '</td><td>' + esc(i + 1) + '</td><td>' +
        esc(TONE_EXAMPLES[i]) + '</td></tr>';
    }
    html += '</tbody></table>';
    document.getElementById('toneTable').innerHTML = html;
    document.getElementById('modalLinks').innerHTML =
      esc(d.modalLinks || '') +
      ' <a href="https://github.com/SiqYin/siqyin-pinyin-xiruermuzi" target="_blank" rel="noopener">' +
      esc(d.linkScheme) + '</a> ｜ <a href="https://github.com/SiqYin/mingmohanyu-shurufa" target="_blank" rel="noopener">' +
      esc(d.linkIme) + '</a>';
  }

  function openModal() {
    buildModal();
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }

  /* ───────── 事件 ───────── */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    doSearch(input.value, true);
  });

  document.getElementById('chips').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.chip') : null;
    if (!b) return;
    input.value = b.getAttribute('data-q') || b.textContent;
    doSearch(input.value, true);
  });

  document.getElementById('langSwitcher').addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button') : null;
    if (!b) return;
    var lang = b.getAttribute('data-lang');
    if (lang && LANGS.indexOf(lang) >= 0) applyLang(lang, true);
  });

  document.getElementById('schemeOpen').addEventListener('click', openModal);
  modalClose.addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) {
    if (e.target && e.target.getAttribute && e.target.getAttribute('data-close') !== null) closeModal();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });

  /* ───────── 啟動 ───────── */
  loadData().then(function () {
    initLang();
    var q = null;
    try {
      var m = /[?&]q=([^&#]*)/.exec(location.search);
      if (m) q = decodeURIComponent(m[1].replace(/\+/g, ' '));
    } catch (e) {}
    if (q) {
      input.value = q;
      doSearch(q, false);
    }
  }).catch(function (err) {
    setMessage('資料載入失敗：' + err, 'error');
  });
})();
