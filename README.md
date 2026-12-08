# Primus-Koch-Grundschule Hohenpeißenberg

Statische Informationsseite der Primus-Koch-Grundschule Hohenpeißenberg.

Die Seite ist eine **reine Informationsseite**. Die gesamte Elternkommunikation
– Krankmeldungen, Befreiungen, Planung der Elternabende, Information über
Unterrichtsausfall – läuft über die Eltern-Plattform **[edoop](https://eltern.edoop.de/)**
und ist von der Seite aus verlinkt.

## Aufbau

```
index.html              Die komplette Seite (eine Datei)
assets/
  css/style.css         Kompiliertes Tailwind-CSS (wird erzeugt, s. u.)
  css/fonts.css         @font-face-Definitionen für die lokalen Schriften
  css/skiplink.css      Sprungmarke zum Inhalt
  fonts/*.woff2         Inter & Nunito, lokal gehostet
  favicon.svg
a11y-widget/            Barrierefreiheits-Bedienfeld als eigenständiges
                        Plugin – auch außerhalb dieses Projekts nutzbar,
                        siehe a11y-widget/README.md
briefe/                 Elternbriefe als PDF (siehe briefe/README.md)
src/input.css           Quelldatei für den Tailwind-Build
tailwind.config.js      Farben und Schriften der Schule
```

## Datenschutz

Die Seite lädt **keine externen Ressourcen**. Keine CDNs, keine Google Fonts,
keine Karten, keine Skripte von Dritten, keine Cookies, kein Tracking.
Alle Schriften liegen unter `assets/fonts/`.

Geprüft mit einem Browser ohne Netzwerkzugang: die Seite rendert vollständig,
es geht kein einziger externer Request hinaus.

Die E-Mail-Adresse des Sekretariats steht nach Vorgabe der Schulleitung
**bewusst nicht als `mailto:`-Link** auf der Seite (Spam-Schutz).

## Barrierefreiheit

Maßgeblich ist die BITV 2.0. Geprüft mit axe-core (WCAG 2.1 A + AA und
Best Practices): **0 Verstöße** – im Normalzustand, bei geöffnetem
Bedienfeld und im Modus mit hohem Kontrast und vergrößerter Schrift.

Die Seite selbst ist barrierefrei aufgebaut, nicht erst durch das
Bedienfeld: Sprungmarke zum Inhalt, Landmarken (`header`, `nav`, `main`,
`footer`), sichtbarer Tastaturfokus, beschriftete Bedienelemente,
Dialoge mit `role="dialog"`, Fokusführung, Escape und Fokus-Rückgabe.

Das Bedienfeld ist als eigenständiges Plugin ausgelagert
(`a11y-widget/`) und wird mit einer Zeile eingebunden:

```html
<script src="a11y-widget/a11y-widget.js"
        data-target="#page, [role=&quot;dialog&quot;]" defer></script>
```

Über die Schaltfläche unten rechts kann der Besucher anpassen:

| Einstellung | Stufen |
|---|---|
| Textgröße | Normal / Groß / Größer / Maximal (bis 140 %) |
| Zeilenhöhe | Normal / Weit / Sehr weit (bis 2,1) |
| Zeichenabstand | Normal / Weit / Sehr weit (bis 0,14 em) |
| Farbintensität | Normal / Gedämpft / Graustufen |
| Hoher Kontrast | Schwarz-Weiß-Gelb |
| Bewegung reduzieren | schaltet Animationen und Übergänge ab |
| Dyslexie-Schrift | OpenDyslexic |
| Seite vorlesen | Sprachausgabe des Browsers, Deutsch |

Die Auswahl liegt im `localStorage` des Besuchers, wird nicht übertragen
und ist über „Alles zurücksetzen" wieder löschbar. `prefers-reduced-motion`
des Betriebssystems wird auch ohne Auswahl respektiert.

Wichtig: Das Bedienfeld ist eine Komfortfunktion, kein Ersatz für
Barrierefreiheit und kein Ersatz für einen Screenreader. Die Konformität
entsteht durch das Markup darunter.

### Testumfang

Geprüft auf 15 Geräte-Profilen von 320 px (Galaxy Fold) bis 2560 px,
Hoch- und Querformat, jeweils auf horizontalen Überlauf, Größe der
Tippflächen (WCAG 2.5.8), Erreichbarkeit des Bedienfelds und axe-Befunde.
Ergebnis: durchgängig ohne Befund.

Tippflächen: Alle Schaltflächen und Links erreichen mindestens 24 × 24 px.
Einzige Ausnahme ist der Verweis auf das Eltern-Portal im Kontaktblock –
er steht als Inline-Link in einem Satz und fällt damit unter die
ausdrückliche Ausnahme von WCAG 2.5.8.

Farbkontraste: Das helle Schulgrün `#6B9E23` erreicht mit weißer Schrift
nur 3,2:1 und ist daher überall dort, wo Text darauf steht, durch
`greenDark` `#4E7516` (5,4:1) ersetzt. Es bleibt als Akzentfarbe für
große Überschriften erhalten, wo 3:1 genügt.

## Entwicklung

Voraussetzung: Node.js.

```bash
npm install          # einmalig
npm run build        # assets/css/style.css neu erzeugen
npm run watch        # während der Arbeit mitlaufen lassen
```

Wichtig: Nach jeder Änderung an den CSS-Klassen in `index.html` muss
`npm run build` laufen, sonst fehlen die neuen Klassen in `style.css`.
Die erzeugte Datei `assets/css/style.css` ist mit eingecheckt, damit die
Seite ohne Build-Schritt ausgeliefert werden kann.

### Lokal ansehen

```bash
python3 -m http.server 8777
# http://127.0.0.1:8777/
```

## Offene Punkte

- **Impressum, Datenschutzerklärung und Erklärung zur Barrierefreiheit
  sind Platzhalter.** Die endgültigen Texte sind nach den Vorgaben des
  Datenschutzbeauftragten für Schulen in Bayern zu erstellen und vor der
  Veröffentlichung abzustimmen. Die Erklärung zur Barrierefreiheit nach
  § 12 BITV 2.0 braucht zusätzlich Stand der Prüfung, Angabe nicht
  barrierefreier Inhalte, eine Melde-Möglichkeit und den Hinweis auf die
  Schlichtungsstelle.
- **E-Mail-Adresse prüfen:** Auf der Seite steht derzeit
  `sekretariat [at] grundschule-hohenpeissenberg.de`. Die tatsächliche
  Adresse ist zu bestätigen.
- **Inhalte** (Termine, Beiträge, Elternbriefe) sind Beispieldaten aus dem
  Entwurf und müssen durch echte Inhalte ersetzt werden.
- **Pflege durch die Verwaltung:** Diese statische Version wird von Hand
  gepflegt. Für das eigenständige Hochladen von Terminen, Fotos und
  Elternbriefen durch das Sekretariat ist ein Redaktionssystem (WordPress)
  vorgesehen – in einem späteren Schritt.

## Ziel-Hosting

Produktiv soll die Seite unter <https://www.grundschule-hohenpeissenberg.de>
beim bisherigen Anbieter (netclusive) laufen. Die GitHub-Pages-Ausgabe dient
nur als Vorschau zur Abstimmung.
