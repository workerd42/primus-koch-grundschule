/*!
 * a11y-widget – Barrierefreiheits-Einstellungen für beliebige Webseiten
 * Version 1.0.0 · Lizenz: MIT
 *
 * Einbindung:
 *   <script src="a11y-widget/a11y-widget.js" defer></script>
 *
 * Optionale Attribute am <script>-Tag:
 *   data-lang="de|en"          Sprache der Oberfläche (Vorgabe: <html lang> oder de)
 *   data-target="#page"        Wurzelelement für Farb- und Kontrastanpassung
 *                              (Vorgabe: body). Siehe Hinweis in der README.
 *   data-position="bottom-right|bottom-left|top-right|top-left"
 *   data-accent="#1E56A0"      Akzentfarbe der Bedienelemente
 *   data-font-path="…/fonts/"  Ordner mit opendyslexic-400/700.woff2
 *                              (Vorgabe: Unterordner fonts/ neben dieser Datei)
 *   data-features="text,lh,ls,sat,contrast,motion,font,speech"
 *   data-storage-key="a11y"    Schlüssel im localStorage
 *   data-focus="false"         sichtbaren Fokusring nicht erzwingen
 *   data-pad="true"            unten Platz lassen für die Schaltfläche
 *
 * Es werden keine Daten übertragen. Die Auswahl liegt ausschließlich im
 * localStorage des Besuchers.
 */
(function () {
  'use strict';

  if (window.A11yWidget) return;          /* nur einmal einbinden */

  /* ====================================================================== */
  /* Konfiguration                                                          */
  /* ====================================================================== */

  var script = document.currentScript || (function () {
    var all = document.getElementsByTagName('script');
    return all[all.length - 1];
  })();

  function attr(name, fallback) {
    var v = script && script.getAttribute('data-' + name);
    return (v === null || v === undefined || v === '') ? fallback : v;
  }

  function scriptDir() {
    if (!script || !script.src) return '';
    return script.src.replace(/[^/]*$/, '');
  }

  var CFG = {
    lang:       attr('lang', (document.documentElement.lang || 'de').slice(0, 2).toLowerCase()),
    target:     attr('target', 'body'),
    position:   attr('position', 'bottom-right'),
    accent:     attr('accent', '#1E56A0'),
    fontPath:   attr('font-path', scriptDir() + 'fonts/'),
    storageKey: attr('storage-key', 'a11y-widget'),
    features:   attr('features', 'text,lh,ls,sat,contrast,motion,font,speech').split(',').map(function (f) {
      return f.trim();
    })
  };
  if (CFG.lang !== 'en') CFG.lang = 'de';

  /* data-target darf mehrere Selektoren enthalten, durch Komma getrennt.
     Ungültige Selektoren werden verworfen, damit eine Tippfehler-Angabe
     nicht die ganze Seite lahmlegt. */
  CFG.targets = CFG.target.split(',').map(function (t) { return t.trim(); })
    .filter(function (t) {
      if (!t) return false;
      try { document.querySelector(t); return true; }
      catch (e) {
        if (window.console) console.warn('[a11y-widget] Ungültiger data-target-Selektor: ' + t);
        return false;
      }
    });
  if (!CFG.targets.length) CFG.targets = ['body'];

  /* Baut aus "html[attr] " + " rest" eine Regel pro Ziel. */
  function sel(prefix, suffix) {
    return CFG.targets.map(function (t) { return prefix + ' ' + t + (suffix || ''); }).join(',');
  }

  function enabled(f) { return CFG.features.indexOf(f) > -1; }

  /* ====================================================================== */
  /* Texte                                                                  */
  /* ====================================================================== */

  var I18N = {
    de: {
      open: 'Barrierefreiheit: Darstellung anpassen',
      title: 'Darstellung anpassen',
      intro: 'Ihre Auswahl gilt nur für dieses Gerät und wird für Ihren nächsten Besuch gespeichert.',
      close: 'Einstellungen schließen',
      text: 'Textgröße', lh: 'Zeilenhöhe', ls: 'Zeichenabstand', sat: 'Farbintensität',
      more: 'Weitere Einstellungen',
      contrast: 'Hoher Kontrast', motion: 'Bewegung reduzieren', font: 'Dyslexie-Schrift',
      speech: 'Seite vorlesen', speechStop: 'Vorlesen beenden',
      reset: 'Alles zurücksetzen',
      note: 'Diese Einstellungen ersetzen keinen Screenreader. Die Seite bleibt mit NVDA, JAWS oder VoiceOver bedienbar.',
      on: 'An', off: 'Aus', running: 'Läuft', na: 'n. v.',
      noSpeech: 'Ihr Browser unterstützt die Sprachausgabe nicht.',
      changed: 'Darstellung geändert.', wasReset: 'Alle Einstellungen zurückgesetzt.',
      steps: {
        text: ['Normal', 'Groß', 'Größer', 'Maximal'],
        lh:   ['Normal', 'Weit', 'Sehr weit'],
        ls:   ['Normal', 'Weit', 'Sehr weit'],
        sat:  ['Normal', 'Gedämpft', 'Graustufen']
      },
      speechLang: 'de-DE'
    },
    en: {
      open: 'Accessibility: adjust display',
      title: 'Adjust display',
      intro: 'Your choice applies to this device only and is saved for your next visit.',
      close: 'Close settings',
      text: 'Text size', lh: 'Line height', ls: 'Letter spacing', sat: 'Colour intensity',
      more: 'More settings',
      contrast: 'High contrast', motion: 'Reduce motion', font: 'Dyslexia font',
      speech: 'Read page aloud', speechStop: 'Stop reading',
      reset: 'Reset everything',
      note: 'These settings are not a replacement for a screen reader. The page remains usable with NVDA, JAWS or VoiceOver.',
      on: 'On', off: 'Off', running: 'Reading', na: 'n/a',
      noSpeech: 'Your browser does not support speech synthesis.',
      changed: 'Display changed.', wasReset: 'All settings reset.',
      steps: {
        text: ['Normal', 'Large', 'Larger', 'Maximum'],
        lh:   ['Normal', 'Wide', 'Very wide'],
        ls:   ['Normal', 'Wide', 'Very wide'],
        sat:  ['Normal', 'Muted', 'Greyscale']
      },
      speechLang: 'en-GB'
    }
  };
  var T = I18N[CFG.lang];

  /* ====================================================================== */
  /* Zustand                                                                */
  /* ====================================================================== */

  var SETTINGS = {
    text:     { attr: 'data-a11y-text',     values: ['0', '1', '2', '3'] },
    lh:       { attr: 'data-a11y-lh',       values: ['0', '1', '2'] },
    ls:       { attr: 'data-a11y-ls',       values: ['0', '1', '2'] },
    sat:      { attr: 'data-a11y-sat',      values: ['normal', 'muted', 'gray'] },
    contrast: { attr: 'data-a11y-contrast', values: ['normal', 'high'] },
    motion:   { attr: 'data-a11y-motion',   values: ['normal', 'reduce'] },
    font:     { attr: 'data-a11y-font',     values: ['normal', 'dyslexic'] }
  };

  var root = document.documentElement;
  var state = {};

  function load() {
    var stored = {};
    try { stored = JSON.parse(localStorage.getItem(CFG.storageKey) || '{}') || {}; }
    catch (e) { stored = {}; }
    Object.keys(SETTINGS).forEach(function (k) {
      var allowed = SETTINGS[k].values;
      /* Eine abgeschaltete Funktion hat kein Bedienelement. Ein alter
         gespeicherter Wert liesse sich dann nicht mehr rückgängig machen. */
      state[k] = (enabled(k) && allowed.indexOf(stored[k]) > -1) ? stored[k] : allowed[0];
    });
  }

  function save() {
    try { localStorage.setItem(CFG.storageKey, JSON.stringify(state)); }
    catch (e) { /* privater Modus: gilt dann nur für diesen Seitenaufruf */ }
  }

  function apply() {
    Object.keys(SETTINGS).forEach(function (k) {
      var def = SETTINGS[k];
      if (state[k] === def.values[0]) root.removeAttribute(def.attr);
      else root.setAttribute(def.attr, state[k]);
    });
  }

  /* ====================================================================== */
  /* CSS für die Seite (nicht für das Bedienfeld – das liegt im Shadow DOM) */
  /* ====================================================================== */

  function pageCss() {
    var TXT = ':is(p,li,dd,dt,blockquote,figcaption,label,span,a,h1,h2,h3,h4)';
    var HC  = 'html[data-a11y-contrast="high"]';
    return [
      '@font-face{font-family:"A11yOpenDyslexic";font-style:normal;font-weight:400;font-display:swap;',
      'src:url("' + CFG.fontPath + 'opendyslexic-400.woff2") format("woff2")}',
      '@font-face{font-family:"A11yOpenDyslexic";font-style:normal;font-weight:700;font-display:swap;',
      'src:url("' + CFG.fontPath + 'opendyslexic-700.woff2") format("woff2")}',

      /* Sichtbarer Tastaturfokus - viele Seiten blenden ihn aus */
      'html[data-a11y-focus] :focus-visible{outline:3px solid ' + CFG.accent + ' !important;outline-offset:2px !important}',

      /* Schriftgroesse */
      'html[data-a11y-text="1"]{font-size:112.5%}',
      'html[data-a11y-text="2"]{font-size:125%}',
      'html[data-a11y-text="3"]{font-size:140%}',

      /* Zeilenhoehe */
      sel('html[data-a11y-lh="1"]', ' ' + TXT) + '{line-height:1.7 !important}',
      sel('html[data-a11y-lh="2"]', ' ' + TXT) + '{line-height:2.1 !important}',

      /* Zeichen- und Wortabstand (WCAG 1.4.12) */
      sel('html[data-a11y-ls="1"]', ' ' + TXT) + '{letter-spacing:.08em !important;word-spacing:.12em !important}',
      sel('html[data-a11y-ls="2"]', ' ' + TXT) + '{letter-spacing:.14em !important;word-spacing:.2em !important}',

      /* Dyslexie-Schrift */
      sel('html[data-a11y-font="dyslexic"]') + ',' +
        sel('html[data-a11y-font="dyslexic"]', ' *:not(svg):not(svg *)') +
        '{font-family:"A11yOpenDyslexic","Comic Sans MS",Verdana,sans-serif !important}',

      /* Farbintensitaet */
      sel('html[data-a11y-sat="muted"]') + '{filter:saturate(.5)}',
      sel('html[data-a11y-sat="gray"]') + '{filter:grayscale(1)}',

      /* Bewegung reduzieren */
      'html[data-a11y-motion="reduce"] *,html[data-a11y-motion="reduce"] *::before,html[data-a11y-motion="reduce"] *::after' +
        '{animation-duration:.001ms !important;animation-iteration-count:1 !important;transition-duration:.001ms !important;scroll-behavior:auto !important}',

      /* Betriebssystem-Einstellung auch ohne eigene Auswahl beachten */
      '@media (prefers-reduced-motion: reduce){*,*::before,*::after{' +
        'animation-duration:.001ms !important;animation-iteration-count:1 !important;' +
        'transition-duration:.001ms !important}html{scroll-behavior:auto !important}}',

      /* Hoher Kontrast */
      'html[data-a11y-contrast="high"]{background:#000 !important}',
      sel(HC) + '{background:#000 !important;color:#fff !important}',
      sel(HC, ' *:not(svg):not(svg *)') +
        '{background-color:transparent !important;background-image:none !important;color:#fff !important;' +
        'border-color:#fff !important;box-shadow:none !important;text-shadow:none !important}',
      sel(HC, ' :is(a,button,summary,[role="button"])') + '{color:#ffea00 !important;text-decoration:underline}',
      sel(HC, ' :is(img,video,svg)') + '{background:#fff !important;border-radius:4px}',
      sel(HC, ' :is(a,button) > svg') + '{background:transparent !important;stroke:#ffea00 !important}',
      'html[data-a11y-contrast="high"] :focus-visible{outline-color:#ffea00 !important}',

      /* Markierung des vorgelesenen Abschnitts */
      '.a11y-widget-reading{outline:3px dashed ' + CFG.accent + ' !important;outline-offset:3px !important;background:#fff6d8 !important;color:#111 !important}',

      /* Platz, damit die Schaltflaeche nichts verdeckt - nur mit data-pad="true" */
      'html[data-a11y-pad] body{padding-bottom:5rem}',

      '@media print{#a11y-widget-root{display:none !important}}'
    ].join('');
  }

  /* ====================================================================== */
  /* Stylesheets einbauen                                                   */
  /* ====================================================================== */

  /* Über CSSOM statt über ein <style>-Element: Eine strenge
     Content-Security-Policy (style-src 'self') blockiert eingebettete
     <style>-Blöcke und style-Attribute, nicht aber per CSSOM erzeugte
     Regeln. Nur so funktioniert das Plugin auch auf Seiten mit CSP. */
  function installSheet(target, css) {
    try {
      if (typeof CSSStyleSheet !== 'undefined' &&
          'replaceSync' in CSSStyleSheet.prototype &&
          'adoptedStyleSheets' in target) {
        var sheet = new CSSStyleSheet();
        sheet.replaceSync(css);
        target.adoptedStyleSheets = target.adoptedStyleSheets.concat([sheet]);
        return 'cssom';
      }
    } catch (e) { /* Rückfall unten */ }

    var el = document.createElement('style');
    el.textContent = css;
    var parent = (target === document) ? (document.head || document.documentElement) : target;
    parent.appendChild(el);
    return 'style-element';
  }

  /* ====================================================================== */
  /* Oberfläche (Shadow DOM, damit Seiten-CSS nichts kaputt macht)          */
  /* ====================================================================== */

  function panelCss() { return '' +
    ':host{all:initial}' +
    '.wrap{--accent:' + CFG.accent + '}' +
    '*{box-sizing:border-box;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
    '.fab{position:fixed;z-index:2147483646;width:3.5rem;height:3.5rem;border-radius:999px;' +
      'background:var(--accent);color:#fff;display:flex;align-items:center;justify-content:center;' +
      'box-shadow:0 10px 25px -5px rgba(0,0,0,.45);border:2px solid #fff;cursor:pointer;padding:0}' +
    '.fab:hover{filter:brightness(.9)}' +
    '.fab:focus-visible{outline:3px solid #fff;outline-offset:3px}' +
    '.fab svg{width:2rem;height:2rem;display:block}' +
    '.panel{position:fixed;z-index:2147483647;width:min(23rem,calc(100vw - 2rem));' +
      'max-height:min(34rem,calc(100vh - 7.5rem));overflow-y:auto;background:#fff;color:#1f2937;' +
      'border:2px solid #1f2937;border-radius:1rem;box-shadow:0 25px 50px -12px rgba(0,0,0,.5);' +
      'padding:1.1rem;font-size:15px;line-height:1.5}' +
    '.panel[hidden]{display:none}' +
    '.pos-bottom-right .fab,.pos-bottom-right .panel{right:1rem}' +
    '.pos-bottom-left  .fab,.pos-bottom-left  .panel{left:1rem}' +
    '.pos-top-right    .fab,.pos-top-right    .panel{right:1rem}' +
    '.pos-top-left     .fab,.pos-top-left     .panel{left:1rem}' +
    '.pos-bottom-right .fab,.pos-bottom-left .fab{bottom:1rem}' +
    '.pos-bottom-right .panel,.pos-bottom-left .panel{bottom:5.25rem}' +
    '.pos-top-right .fab,.pos-top-left .fab{top:1rem}' +
    '.pos-top-right .panel,.pos-top-left .panel{top:5.25rem}' +
    '.head{display:flex;align-items:center;justify-content:space-between;gap:.5rem;margin-bottom:.25rem}' +
    'h2{font-size:1.05rem;font-weight:800;margin:0}' +
    '.intro{font-size:.8rem;color:#4b5563;margin:0 0 .9rem}' +
    '.close{border:1px solid #d1d5db;background:#fff;border-radius:.5rem;width:2rem;height:2rem;' +
      'font-size:1rem;line-height:1;cursor:pointer;color:#374151;flex-shrink:0}' +
    '.close:hover{background:#f3f4f6}' +
    '.group{margin-bottom:.9rem}' +
    '.label{display:block;font-weight:700;font-size:.82rem;margin-bottom:.35rem;color:#111827}' +
    '.options{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:.3rem}' +
    '.options button{padding:.45rem .3rem;border:1px solid #d1d5db;background:#fff;border-radius:.5rem;' +
      'font-size:.78rem;font-weight:600;color:#374151;cursor:pointer}' +
    '.options button:hover{background:#f3f4f6}' +
    '.options button[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:#fff}' +
    '.toggle{display:flex;align-items:center;justify-content:space-between;gap:.75rem;width:100%;' +
      'padding:.55rem .65rem;border:1px solid #d1d5db;background:#fff;border-radius:.6rem;font-size:.85rem;' +
      'font-weight:600;color:#374151;cursor:pointer;text-align:left;margin-bottom:.4rem}' +
    '.toggle:hover{background:#f3f4f6}' +
    '.toggle[disabled]{opacity:.55;cursor:not-allowed}' +
    '.state{font-size:.72rem;font-weight:700;padding:.15rem .5rem;border-radius:999px;' +
      'background:#e5e7eb;color:#4b5563;flex-shrink:0}' +
    '.toggle[aria-pressed="true"]{border-color:var(--accent);background:#eef4fb;color:#17407a}' +
    '.toggle[aria-pressed="true"] .state{background:var(--accent);color:#fff}' +
    '.reset{width:100%;margin-top:.3rem;padding:.6rem;border:1px solid #d1d5db;background:#f9fafb;' +
      'border-radius:.6rem;font-size:.82rem;font-weight:700;color:#374151;cursor:pointer}' +
    '.reset:hover{background:#f3f4f6}' +
    '.note{font-size:.72rem;color:#6b7280;margin:.7rem 0 0}' +
    'button:focus-visible,.close:focus-visible{outline:3px solid var(--accent);outline-offset:2px}' +
    '.sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;' +
      'clip:rect(0,0,0,0);white-space:nowrap;border:0}';
  }

  var ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">' +
    '<path d="M12 2a2.2 2.2 0 1 1 0 4.4A2.2 2.2 0 0 1 12 2zm9 5.2-6.1 1v4.1l2.2 8.1a1.1 1.1 0 0 1-2.1.6L13 14.4h-2l-2 6.6a1.1 1.1 0 0 1-2.1-.6l2.2-8.1V8.2L3 7.2a1 1 0 0 1 .3-2l5.8.9a17 17 0 0 0 5.8 0l5.8-.9a1 1 0 0 1 .3 2z"/></svg>';

  /* ====================================================================== */
  /* Vorlesefunktion                                                        */
  /* ====================================================================== */

  var speech = { supported: 'speechSynthesis' in window, active: false, marked: null };

  function clearMark() {
    if (speech.marked) { speech.marked.classList.remove('a11y-widget-reading'); speech.marked = null; }
  }

  function stopReading() {
    if (!speech.supported) return;
    speech.active = false;
    window.speechSynthesis.cancel();
    clearMark();
    sync();
  }

  function startReading() {
    if (!speech.supported) return;
    window.speechSynthesis.cancel();

    var scope = document.querySelector('main') ||
                document.querySelector(CFG.targets[0]) || document.body;
    var parts = [];
    Array.prototype.forEach.call(scope.querySelectorAll('h1,h2,h3,p,li,figcaption'), function (el) {
      if (el.closest('#a11y-widget-root')) return;
      var r = el.getBoundingClientRect();
      if (!r.width && !r.height) return;
      var text = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (text.length > 1) parts.push({ el: el, text: text });
    });
    if (!parts.length) return;

    speech.active = true;
    sync();

    var i = 0;
    (function next() {
      clearMark();
      if (!speech.active || i >= parts.length) { speech.active = false; sync(); return; }
      var part = parts[i++];
      part.el.classList.add('a11y-widget-reading');
      speech.marked = part.el;
      var u = new SpeechSynthesisUtterance(part.text);
      u.lang = T.speechLang;
      u.rate = 0.95;
      u.onend = next;
      u.onerror = next;
      window.speechSynthesis.speak(u);
    })();
  }

  /* ====================================================================== */
  /* Aufbau                                                                 */
  /* ====================================================================== */

  var host, shadow, wrap, fab, panel, live;

  function segment(key, label, steps) {
    var h = '<div class="group"><span class="label" id="lbl-' + key + '">' + label + '</span>' +
            '<div class="options" role="group" aria-labelledby="lbl-' + key + '">';
    SETTINGS[key].values.forEach(function (v, i) {
      h += '<button type="button" data-key="' + key + '" data-value="' + v + '" aria-pressed="false">' +
           steps[i] + '</button>';
    });
    return h + '</div></div>';
  }

  function toggleRow(key, label) {
    return '<button type="button" class="toggle" data-toggle="' + key + '" aria-pressed="false">' +
           '<span class="lbl">' + label + '</span><span class="state">' + T.off + '</span></button>';
  }

  function build() {
    host = document.createElement('div');
    host.id = 'a11y-widget-root';
    /* Außerhalb von <body> einhängen: so wirkt ein Farbfilter auf body
       nicht auf das Bedienfeld und position:fixed bleibt am Viewport. */
    (document.documentElement || document.body).appendChild(host);

    shadow = host.attachShadow ? host.attachShadow({ mode: 'open' }) : null;
    var mount = shadow || host;

    installSheet(mount, panelCss());

    wrap = document.createElement('div');
    wrap.className = 'wrap pos-' + CFG.position;
    mount.appendChild(wrap);

    fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'fab';
    fab.id = 'a11y-fab';
    fab.setAttribute('aria-expanded', 'false');
    fab.setAttribute('aria-controls', 'a11y-panel');
    fab.setAttribute('aria-label', T.open);
    fab.title = T.open;
    fab.innerHTML = ICON;

    panel = document.createElement('div');
    panel.className = 'panel';
    panel.id = 'a11y-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', T.title);
    panel.hidden = true;

    var html = '<div class="head"><h2>' + T.title + '</h2>' +
               '<button type="button" class="close" aria-label="' + T.close + '">&#10005;</button></div>' +
               '<p class="intro">' + T.intro + '</p>';

    if (enabled('text')) html += segment('text', T.text, T.steps.text);
    if (enabled('lh'))   html += segment('lh',   T.lh,   T.steps.lh);
    if (enabled('ls'))   html += segment('ls',   T.ls,   T.steps.ls);
    if (enabled('sat'))  html += segment('sat',  T.sat,  T.steps.sat);

    var more = '';
    if (enabled('contrast')) more += toggleRow('contrast', T.contrast);
    if (enabled('motion'))   more += toggleRow('motion',   T.motion);
    if (enabled('font'))     more += toggleRow('font',     T.font);
    if (enabled('speech'))   more += '<button type="button" class="toggle" id="speak" aria-pressed="false">' +
                                     '<span class="lbl">' + T.speech + '</span><span class="state">' + T.off + '</span></button>';
    if (more) html += '<div class="group"><span class="label">' + T.more + '</span>' + more + '</div>';

    html += '<button type="button" class="reset">' + T.reset + '</button>' +
            '<p class="note">' + T.note + '</p>';

    panel.innerHTML = html;
    wrap.appendChild(fab);
    wrap.appendChild(panel);

    live = document.createElement('div');
    live.className = 'sr';
    live.setAttribute('aria-live', 'polite');
    wrap.appendChild(live);

    if (enabled('speech') && !speech.supported) {
      var sp = panel.querySelector('#speak');
      sp.disabled = true;
      sp.title = T.noSpeech;
      sp.querySelector('.state').textContent = T.na;
    }
  }

  function sync() {
    if (!panel) return;
    Array.prototype.forEach.call(panel.querySelectorAll('.options button'), function (b) {
      b.setAttribute('aria-pressed', state[b.dataset.key] === b.dataset.value ? 'true' : 'false');
    });
    Array.prototype.forEach.call(panel.querySelectorAll('[data-toggle]'), function (b) {
      var on = state[b.dataset.toggle] !== SETTINGS[b.dataset.toggle].values[0];
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.querySelector('.state').textContent = on ? T.on : T.off;
    });
    var sp = panel.querySelector('#speak');
    if (sp && !sp.disabled) {
      sp.setAttribute('aria-pressed', speech.active ? 'true' : 'false');
      sp.querySelector('.state').textContent = speech.active ? T.running : T.off;
      sp.querySelector('.lbl').textContent = speech.active ? T.speechStop : T.speech;
    }
  }

  function announce(msg) {
    if (!live) return;
    live.textContent = msg;
    setTimeout(function () { live.textContent = ''; }, 1200);
  }

  function set(key, value) {
    if (!SETTINGS[key] || SETTINGS[key].values.indexOf(value) === -1) return;
    state[key] = value;
    apply(); save(); sync(); announce(T.changed);
  }

  function toggle(key) {
    var v = SETTINGS[key].values;
    set(key, state[key] === v[0] ? v[1] : v[0]);
  }

  function reset() {
    stopReading();
    Object.keys(SETTINGS).forEach(function (k) { state[k] = SETTINGS[k].values[0]; });
    apply(); save(); sync(); announce(T.wasReset);
  }

  function openPanel() {
    panel.hidden = false;
    fab.setAttribute('aria-expanded', 'true');
    var first = panel.querySelector('button');
    if (first) first.focus();
  }

  function closePanel(returnFocus) {
    panel.hidden = true;
    fab.setAttribute('aria-expanded', 'false');
    if (returnFocus !== false) fab.focus();
  }

  function wire() {
    fab.addEventListener('click', function () {
      if (panel.hidden) openPanel(); else closePanel();
    });

    panel.addEventListener('click', function (e) {
      var opt = e.target.closest('.options button');
      if (opt) return set(opt.dataset.key, opt.dataset.value);
      var tgl = e.target.closest('[data-toggle]');
      if (tgl) return toggle(tgl.dataset.toggle);
      if (e.target.closest('#speak')) return speech.active ? stopReading() : startReading();
      if (e.target.closest('.close')) return closePanel();
      if (e.target.closest('.reset')) return reset();
    });

    /* Tastatur: Escape schließt, Tab bleibt im Bedienfeld */
    document.addEventListener('keydown', function (e) {
      if (panel.hidden) return;
      if (e.key === 'Escape') { closePanel(); return; }
      if (e.key !== 'Tab') return;
      var items = Array.prototype.filter.call(
        panel.querySelectorAll('button'), function (b) { return !b.disabled; });
      if (!items.length) return;
      var current = (shadow && shadow.activeElement) || document.activeElement;
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && current === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && current === last) { e.preventDefault(); first.focus(); }
    });

    /* Klick außerhalb schließt */
    document.addEventListener('click', function (e) {
      if (panel.hidden) return;
      var path = e.composedPath ? e.composedPath() : [];
      if (path.indexOf(host) > -1) return;
      closePanel(false);
    });

    window.addEventListener('beforeunload', function () {
      if (speech.supported) window.speechSynthesis.cancel();
    });
  }

  /* ====================================================================== */
  /* Start                                                                  */
  /* ====================================================================== */

  load();
  apply();                          /* so früh wie möglich, damit nichts springt */
  if (attr('focus', 'true') !== 'false') root.setAttribute('data-a11y-focus', '');
  if (attr('pad', 'false') === 'true') root.setAttribute('data-a11y-pad', '');

  var sheetMode = installSheet(document, pageCss());

  function init() {
    build();
    wire();
    sync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  /* Kleine öffentliche Schnittstelle */
  window.A11yWidget = {
    version: '1.1.0',
    config: CFG,
    sheetMode: sheetMode,
    get: function (k) { return k ? state[k] : JSON.parse(JSON.stringify(state)); },
    set: set,
    toggle: toggle,
    reset: reset,
    open: function () { if (panel) openPanel(); },
    close: function () { if (panel) closePanel(false); },
    read: startReading,
    stopReading: stopReading
  };
})();
