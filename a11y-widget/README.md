# a11y-widget

Ein Bedienfeld, mit dem Besucher die Darstellung einer Webseite an ihre
Bedürfnisse anpassen können. Eine Datei, keine Abhängigkeiten, keine
Datenübertragung.

```html
<script src="a11y-widget/a11y-widget.js" defer></script>
```

Das ist alles. Unten rechts erscheint das international gebräuchliche
Barrierefreiheits-Symbol und öffnet das Bedienfeld.

## Was der Besucher einstellen kann

| Einstellung | Stufen |
|---|---|
| Textgröße | Normal / Groß / Größer / Maximal (bis 140 %) |
| Zeilenhöhe | Normal / Weit / Sehr weit (bis 2,1) |
| Zeichenabstand | Normal / Weit / Sehr weit (bis 0,14 em, WCAG 1.4.12) |
| Farbintensität | Normal / Gedämpft / Graustufen |
| Hoher Kontrast | Schwarz-Weiß-Gelb |
| Bewegung reduzieren | schaltet Animationen und Übergänge ab |
| Dyslexie-Schrift | OpenDyslexic |
| Seite vorlesen | Sprachausgabe des Browsers, mit Markierung des gelesenen Absatzes |

Zusätzlich erzwingt das Plugin einen sichtbaren Tastaturfokus – viele
Seiten blenden ihn über `outline: none` aus.

## Konfiguration

Alles über Attribute am `<script>`-Tag:

```html
<script src="a11y-widget/a11y-widget.js"
        data-target="#page"
        data-lang="de"
        data-position="bottom-right"
        data-accent="#1E56A0"
        data-features="text,lh,ls,sat,contrast,motion,font,speech"
        data-font-path="/assets/fonts/"
        data-storage-key="a11y-widget"
        data-pad="false"
        defer></script>
```

| Attribut | Vorgabe | Bedeutung |
|---|---|---|
| `data-target` | `body` | Wurzelelement für Kontrast- und Farbanpassung. **Siehe unten.** |
| `data-lang` | `<html lang>`, sonst `de` | `de` oder `en` |
| `data-position` | `bottom-right` | auch `bottom-left`, `top-right`, `top-left` |
| `data-accent` | `#1E56A0` | Akzentfarbe der Bedienelemente |
| `data-features` | alle | Liste der gewünschten Funktionen |
| `data-font-path` | `fonts/` neben dem Skript | Ordner mit `opendyslexic-400.woff2` und `-700.woff2` |
| `data-storage-key` | `a11y-widget` | Schlüssel im `localStorage` |
| `data-pad` | `false` | `true` fügt unten 5 rem Platz an, damit die Schaltfläche nichts verdeckt |
| `data-focus` | `true` | `false`, wenn die Seite einen eigenen Fokusstil behalten soll |

### Wichtig: `data-target` richtig setzen

Die Einstellung „Farbintensität" arbeitet mit `filter`. Ein `filter` macht
das Element zum Bezugsrahmen für `position: fixed` darin. Zeigt `data-target`
auf `body` und die Seite hat eigene fixierte Elemente (Sticky-Header,
Cookie-Banner), scrollen diese mit, sobald der Filter aktiv ist.

Deshalb: `data-target` auf einen Inhalts-Wrapper zeigen lassen, der die
fixierten Elemente **nicht** enthält.

```html
<body>
  <header class="sticky">…</header>
  <div id="page">…</div>          <!-- data-target="#page" -->
</body>
```

Das Bedienfeld selbst ist davon nie betroffen: Es hängt außerhalb von
`<body>` direkt am `<html>`-Element und liegt in einem Shadow DOM.

## Technische Eigenschaften

- **Keine Abhängigkeiten.** Reines ES5-kompatibles JavaScript, rund 25 KB
  unkomprimiert.
- **Shadow DOM.** Das Bedienfeld bringt eigene Styles mit. Seiten-CSS kann
  es nicht verändern, und es verändert kein Seiten-CSS.
- **Kein Datenabfluss.** Die Auswahl liegt im `localStorage` des Besuchers.
  Es gibt keine Netzwerkaufrufe außer der Schriftdatei, die lokal liegt.
  Damit ist das Plugin ohne Einwilligung einsetzbar: Es speichert
  ausschließlich eine vom Besucher selbst getroffene Einstellung.
- **Verträgt strenge Content-Security-Policy.** Alle Styles kommen über
  das CSSOM (`CSSStyleSheet.replaceSync` und `adoptedStyleSheets`), nicht
  über `<style>`-Blöcke oder `style`-Attribute. Damit funktioniert das
  Plugin auch unter `style-src 'self'` ohne `'unsafe-inline'` – getestet.
  Ältere Browser ohne `adoptedStyleSheets` fallen auf ein `<style>`-Element
  zurück; `A11yWidget.sheetMode` sagt, welcher Weg aktiv ist.
- **Kein Flackern.** Gespeicherte Einstellungen werden angewandt, sobald das
  Skript läuft, nicht erst beim Aufbau des Bedienfelds.
- **Respektiert das Betriebssystem.** `prefers-reduced-motion` wirkt auch
  ohne eigene Auswahl.
- **Tastatur.** Escape schließt, Tab bleibt im geöffneten Bedienfeld, der
  Fokus kehrt zur Schaltfläche zurück.

## Schnittstelle

```js
A11yWidget.get()                  // alle Einstellungen als Objekt
A11yWidget.get('contrast')        // 'normal' | 'high'
A11yWidget.set('text', '2')
A11yWidget.toggle('contrast')
A11yWidget.reset()
A11yWidget.open() / .close()
A11yWidget.read() / .stopReading()
```

## Das Plugin ist kein Ersatz für Barrierefreiheit

Solche Bedienfelder haben zu Recht einen zweifelhaften Ruf, weil sie oft
verkauft werden, um eine unzugängliche Seite zu kaschieren. Das funktioniert
nicht. Konformität nach BITV 2.0 oder WCAG entsteht im Markup: sinnvolle
Überschriften-Hierarchie, Landmarken, Textalternativen, ausreichende
Farbkontraste, Bedienbarkeit per Tastatur.

Dieses Plugin ergänzt eine bereits zugängliche Seite um Komfort für
Besucher, die größere Schrift, mehr Kontrast oder weniger Bewegung
brauchen. Es ersetzt keinen Screenreader und keine Prüfung.

## Browser

Automatisiert geprüft in Chromium (158) auf 15 Geräte-Profilen von
320 px bis 2560 px, zusätzlich gegen eine absichtlich feindliche
Wirtsseite, gegen drei CSP-Stufen und mit gesperrtem `localStorage`.
Firefox und WebKit stehen noch aus.
Die Vorlesefunktion braucht
`speechSynthesis`; fehlt sie, wird der Punkt deaktiviert angezeigt statt
zu scheitern. Ohne Shadow-DOM-Unterstützung fällt das Bedienfeld auf
normales DOM zurück.

## Nebenwirkungen auf die Wirtsseite

Zwei Regeln wirken bewusst immer, nicht erst nach einer Auswahl:

- `prefers-reduced-motion` des Betriebssystems schaltet Animationen ab.
  Das entspricht WCAG 2.3.3 und sollte so sein.
- Ein sichtbarer Fokusring wird erzwungen. Abschaltbar mit
  `data-focus="false"`, falls die Seite einen eigenen guten Fokusstil hat.

## Lizenz

Code: MIT.
OpenDyslexic: SIL Open Font License 1.1, siehe `fonts/OpenDyslexic-LICENSE.txt`.
