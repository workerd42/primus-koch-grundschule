/* ==========================================================================
   Barrierefreiheits-Einstellungen
   Setzt Attribute am <html>-Element und merkt sich die Auswahl im
   localStorage des Besuchers. Es werden keine Daten übertragen.
   ========================================================================== */
(function () {
  'use strict';

  var KEY = 'pkg-a11y';
  var root = document.documentElement;

  /* Welche Einstellungen es gibt und welche Werte sie annehmen können.
     Der erste Wert ist immer die Standardeinstellung. */
  var SETTINGS = {
    text:     { attr: 'data-a11y-text',     values: ['0', '1', '2', '3'] },
    lh:       { attr: 'data-a11y-lh',       values: ['0', '1', '2'] },
    ls:       { attr: 'data-a11y-ls',       values: ['0', '1', '2'] },
    contrast: { attr: 'data-a11y-contrast', values: ['normal', 'high'] },
    motion:   { attr: 'data-a11y-motion',   values: ['normal', 'reduce'] },
    font:     { attr: 'data-a11y-font',     values: ['normal', 'dyslexic'] },
    sat:      { attr: 'data-a11y-sat',      values: ['normal', 'muted', 'gray'] }
  };

  var state = {};

  /* ---------- Speichern und Laden ---------------------------------------- */

  function load() {
    var stored = {};
    try {
      stored = JSON.parse(localStorage.getItem(KEY) || '{}') || {};
    } catch (e) {
      stored = {};
    }
    Object.keys(SETTINGS).forEach(function (key) {
      var allowed = SETTINGS[key].values;
      var value = stored[key];
      state[key] = allowed.indexOf(value) > -1 ? value : allowed[0];
    });
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      /* Privater Modus oder Speicher voll: Einstellung gilt dann nur
         für diesen Seitenaufruf. Kein Grund abzubrechen. */
    }
  }

  function apply() {
    Object.keys(SETTINGS).forEach(function (key) {
      var def = SETTINGS[key];
      if (state[key] === def.values[0]) {
        root.removeAttribute(def.attr);
      } else {
        root.setAttribute(def.attr, state[key]);
      }
    });
  }

  function set(key, value) {
    if (!SETTINGS[key] || SETTINGS[key].values.indexOf(value) === -1) return;
    state[key] = value;
    apply();
    save();
    sync();
    announce();
  }

  function toggle(key) {
    var v = SETTINGS[key].values;
    set(key, state[key] === v[0] ? v[1] : v[0]);
  }

  /* ---------- Vorlesefunktion -------------------------------------------- */

  var speech = {
    supported: 'speechSynthesis' in window,
    active: false,
    marked: null
  };

  function clearMark() {
    if (speech.marked) {
      speech.marked.classList.remove('a11y-reading');
      speech.marked = null;
    }
  }

  function stopReading() {
    if (!speech.supported) return;
    window.speechSynthesis.cancel();
    speech.active = false;
    clearMark();
    sync();
  }

  function startReading() {
    if (!speech.supported) return;
    window.speechSynthesis.cancel();

    var main = document.getElementById('inhalt') || document.body;
    var nodes = main.querySelectorAll('h1, h2, h3, p, li');
    var parts = [];
    Array.prototype.forEach.call(nodes, function (el) {
      if (el.closest('.a11y-panel')) return;
      if (el.offsetParent === null) return;           /* ausgeblendet */
      var text = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (text.length > 1) parts.push({ el: el, text: text });
    });
    if (!parts.length) return;

    speech.active = true;
    sync();

    var i = 0;
    function next() {
      clearMark();
      if (!speech.active || i >= parts.length) {
        speech.active = false;
        sync();
        return;
      }
      var part = parts[i++];
      part.el.classList.add('a11y-reading');
      speech.marked = part.el;

      var u = new SpeechSynthesisUtterance(part.text);
      u.lang = 'de-DE';
      u.rate = 0.95;
      u.onend = next;
      u.onerror = next;
      window.speechSynthesis.speak(u);
    }
    next();
  }

  function toggleReading() {
    if (speech.active) stopReading();
    else startReading();
  }

  /* ---------- Bedienfeld aufbauen ---------------------------------------- */

  var panel, fab, liveRegion;

  var ICON =
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">' +
    '<path d="M12 2a2.2 2.2 0 1 1 0 4.4A2.2 2.2 0 0 1 12 2zm9 5.2-6.1 1v4.1l2.2 8.1a1.1 1.1 0 0 1-2.1.6L13 14.4h-2l-2 6.6a1.1 1.1 0 0 1-2.1-.6l2.2-8.1V8.2L3 7.2a1 1 0 0 1 .3-2l5.8.9a17 17 0 0 0 5.8 0l5.8-.9a1 1 0 0 1 .3 2z"/>' +
    '</svg>';

  function segment(key, label, options) {
    var html = '<div class="a11y-group"><span class="a11y-label" id="lbl-' + key + '">' + label + '</span>' +
               '<div class="a11y-options" role="group" aria-labelledby="lbl-' + key + '">';
    options.forEach(function (o) {
      html += '<button type="button" data-key="' + key + '" data-value="' + o.value + '" aria-pressed="false">' +
              o.label + '</button>';
    });
    return html + '</div></div>';
  }

  function switchRow(key, label) {
    return '<button type="button" class="a11y-toggle" data-toggle="' + key + '" aria-pressed="false">' +
           '<span>' + label + '</span><span class="a11y-state">Aus</span></button>';
  }

  function build() {
    fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'a11y-fab';
    fab.id = 'a11y-fab';
    fab.setAttribute('aria-expanded', 'false');
    fab.setAttribute('aria-controls', 'a11y-panel');
    fab.innerHTML = ICON + '<span class="sr-only-text">Barrierefreiheit: Darstellung anpassen</span>';
    fab.title = 'Barrierefreiheit: Darstellung anpassen';

    panel = document.createElement('div');
    panel.className = 'a11y-panel';
    panel.id = 'a11y-panel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Barrierefreiheit: Darstellung anpassen');
    panel.hidden = true;

    panel.innerHTML =
      '<div class="a11y-head">' +
        '<h2>Darstellung anpassen</h2>' +
        '<button type="button" class="a11y-close" aria-label="Einstellungen schließen">&#10005;</button>' +
      '</div>' +
      '<p class="a11y-intro">Ihre Auswahl gilt nur für dieses Gerät und wird für Ihren nächsten Besuch gespeichert.</p>' +

      segment('text', 'Textgröße', [
        { value: '0', label: 'Normal' }, { value: '1', label: 'Groß' },
        { value: '2', label: 'Größer' }, { value: '3', label: 'Maximal' }
      ]) +
      segment('lh', 'Zeilenhöhe', [
        { value: '0', label: 'Normal' }, { value: '1', label: 'Weit' }, { value: '2', label: 'Sehr weit' }
      ]) +
      segment('ls', 'Zeichenabstand', [
        { value: '0', label: 'Normal' }, { value: '1', label: 'Weit' }, { value: '2', label: 'Sehr weit' }
      ]) +
      segment('sat', 'Farbintensität', [
        { value: 'normal', label: 'Normal' }, { value: 'muted', label: 'Gedämpft' }, { value: 'gray', label: 'Graustufen' }
      ]) +

      '<div class="a11y-group">' +
        '<span class="a11y-label">Weitere Einstellungen</span>' +
        switchRow('contrast', 'Hoher Kontrast') +
        switchRow('motion', 'Bewegung reduzieren') +
        switchRow('font', 'Dyslexie-Schrift') +
        '<button type="button" class="a11y-toggle" id="a11y-speak" aria-pressed="false">' +
          '<span>Seite vorlesen</span><span class="a11y-state">Aus</span></button>' +
      '</div>' +

      '<button type="button" class="a11y-reset">Alles zurücksetzen</button>' +
      '<p class="a11y-note">Diese Einstellungen ersetzen keinen Screenreader. Die Seite ist auch mit NVDA, JAWS oder VoiceOver bedienbar.</p>';

    liveRegion = document.createElement('div');
    liveRegion.className = 'sr-only-text';
    liveRegion.setAttribute('aria-live', 'polite');

    document.body.appendChild(fab);
    document.body.appendChild(panel);
    document.body.appendChild(liveRegion);

    if (!speech.supported) {
      var sp = panel.querySelector('#a11y-speak');
      sp.disabled = true;
      sp.querySelector('.a11y-state').textContent = 'n. v.';
      sp.title = 'Ihr Browser unterstützt die Sprachausgabe nicht.';
    }
  }

  /* ---------- Oberfläche mit dem Zustand abgleichen ----------------------- */

  function sync() {
    if (!panel) return;
    Array.prototype.forEach.call(panel.querySelectorAll('.a11y-options button'), function (b) {
      b.setAttribute('aria-pressed', state[b.dataset.key] === b.dataset.value ? 'true' : 'false');
    });
    Array.prototype.forEach.call(panel.querySelectorAll('[data-toggle]'), function (b) {
      var key = b.dataset.toggle;
      var on = state[key] !== SETTINGS[key].values[0];
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.querySelector('.a11y-state').textContent = on ? 'An' : 'Aus';
    });
    var sp = panel.querySelector('#a11y-speak');
    if (sp && !sp.disabled) {
      sp.setAttribute('aria-pressed', speech.active ? 'true' : 'false');
      sp.querySelector('.a11y-state').textContent = speech.active ? 'Läuft' : 'Aus';
      sp.querySelector('span').textContent = speech.active ? 'Vorlesen beenden' : 'Seite vorlesen';
    }
  }

  function announce() {
    if (!liveRegion) return;
    liveRegion.textContent = 'Darstellung geändert.';
    setTimeout(function () { liveRegion.textContent = ''; }, 1200);
  }

  /* ---------- Öffnen, Schließen, Tastatur --------------------------------- */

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
      var opt = e.target.closest('.a11y-options button');
      if (opt) { set(opt.dataset.key, opt.dataset.value); return; }

      var tgl = e.target.closest('[data-toggle]');
      if (tgl) { toggle(tgl.dataset.toggle); return; }

      if (e.target.closest('#a11y-speak')) { toggleReading(); return; }
      if (e.target.closest('.a11y-close')) { closePanel(); return; }

      if (e.target.closest('.a11y-reset')) {
        stopReading();
        Object.keys(SETTINGS).forEach(function (k) { state[k] = SETTINGS[k].values[0]; });
        apply(); save(); sync();
        liveRegion.textContent = 'Alle Einstellungen zurückgesetzt.';
        return;
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !panel.hidden) closePanel();
    });

    document.addEventListener('click', function (e) {
      if (panel.hidden) return;
      if (panel.contains(e.target) || fab.contains(e.target)) return;
      closePanel(false);
    });

    /* Laufende Sprachausgabe beim Verlassen der Seite beenden */
    window.addEventListener('beforeunload', function () {
      if (speech.supported) window.speechSynthesis.cancel();
    });
  }

  /* ---------- Start ------------------------------------------------------- */

  load();
  apply();            /* vor dem Aufbau, damit die Seite nicht springt */

  function init() {
    build();
    wire();
    sync();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
