# Review: svelte5-chessground

Geprüft am 26.09.2026. Ausgangspunkt: `main`, Commit `87c7750`, Paketversion 1.1.1, Chessground 9.2.1. Der Auftrag war die Prüfung und Absicherung des Svelte-Wrappers, insbesondere seiner Größenprobleme. Die Änderungen sind lokal; es wurde nichts veröffentlicht.

## Ergebnis

Das Größenproblem war reproduzierbar. Außerdem gab es funktionale Lücken bei reaktiven Props, veraltete Typen und noch keine ausführbaren Tests. Die Fehler wurden behoben; Initialisierung und Aktualisierung benutzen nun dieselbe Konfigurationsabbildung. Der eigentliche Wrapper bleibt klein und enthält keine Schachregeln.

| Befund im Ausgangscode | Reproduktion / Auswirkung | Korrektur |
| --- | --- | --- |
| `min-width/min-height: 200px` plus `max-height: 100%` widersprechen der quadratischen Darstellung | 120px-Container ergibt ein zu großes Brett; 400px breiter, kurzer Container ergibt 400 × 200px | Quadrat nach Breite ohne Mindestgröße; explizites `fit="contain"` für beidseitig begrenzte Container |
| Updatefunktion berücksichtigt nur einen Teil der Props | `coordinates=false` lässt Koordinaten sichtbar; Callbackwechsel kommt nicht an | Gemeinsame Abbildung aller unterstützten Props, DOM-Neuaufbau für strukturelle Optionen |
| Updates senden unveränderte FEN erneut | Nach `api.move('e2','e4')` setzt ein Orientierungswechsel die Anfangsstellung zurück | Wertvergleich und nur geänderte Konfiguration; manuelle Zeichnungen bleiben bei anderen Updates erhalten |
| Entfernen optionaler Props wird übersprungen | Alte Callbacks, Auswahl, Markierungen und Zugkonfiguration bleiben wirksam | Gezieltes Löschen bzw. Zurücksetzen auf die Chessground-Standardwerte; `movableColor={undefined}` deaktiviert Züge |
| API-Bindung bleibt nach Unmount erhalten | Elternkomponente besitzt Referenz auf zerstörtes Brett | Eigene Instanz im Mount-Cleanup zerstören und passende Bindung leeren |
| Schnittstelle passt nicht zur Paketabhängigkeit | `Mobility` fehlt in 9.2.1; mehrere Props werden upstream nicht ausgewertet | Typen direkt aus dem installierten `Config`; drei nicht unterstützte Props entfernt; Zeichenlöschoption auf `eraseOnClick` abgebildet |
| HTML-Attribute werden angenommen, aber ignoriert | `class`, `style`, `id` und ARIA-Attribute kommen nicht am DOM an | Typisierter äußerer Container; interne Chessground-Klassen bleiben unabhängig |
| Feste Koordinatenabstände im Standard-CSS | Auf kleinen Brettern liegt unter anderem die h-Beschriftung außerhalb des Bretts | Relative Positionierung innerhalb der Felder; beide Orientierungen getestet |
| Keine Tests und vier Typfehler | `vitest --run`: keine Tests; `svelte-check`: 4 Fehler, 21 Warnungen | Unit-/SSR- und Browser-Suites, bereinigte Demos und Check-Konfiguration |
| Veröffentlichungsworkflow prüft nicht und verwirft das Lockfile | Tag kann ungeprüfte, neu aufgelöste Abhängigkeiten veröffentlichen | `npm ci` und vorgeschaltete vollständige CI-Prüfung |

Die ersten sechs Regressionstests wurden tatsächlich gegen eine gesicherte Kopie des alten Codes ausgeführt: alle sechs fehlgeschlagen. Gegen die Korrekturen bestanden dieselben Tests. Das ist keine aus der neuen Implementierung abgeleitete Erfolgsbehauptung.

## Nachweise

- Node 22.14.0, installierter Svelte-/Vite-Stand aus dem Lockfile; Playwright 1.61.1.
- `npm run check`: **0 Fehler, 0 Warnungen**.
- `npm run test:unit`: **10 Tests bestanden**, darunter Serverrendering ohne `window`/`document`, Defaults, alle Options-/Callbackfamilien, false/0, Entfernen, FEN-Deltas, Animation und Schutz übergebener Maps vor Upstream-Mutationen.
- `npm run build`: Demo-Produktionsbuild und Svelte-Paket erfolgreich; `publint`: **All good**.
- `npx playwright test --project=chromium --project=webkit --project=mobile-webkit`: **56 bestanden, 1 beabsichtigt übersprungen**. Der übersprungene Test ist Maus-Drag im Touch-Profil; Touch-Züge werden separat ausgeführt. Die Browserfixture importiert den gebauten Paketexport und dessen CSS, nicht die Svelte-Quelldatei.
- **19 Browserszenarien**: kleine/kurze/breite Container, Contain, Flex, Grid, fraktionelle Größen, Verbergen/Anzeigen, Positionsermittlung nach Resize, Klassen/ARIA, legale Klick-/Touch-Züge, Drag nach Flip/Resize, Darstellungsoptionen, Koordinaten, Entfernen von Zustand/Callbacks, unveränderte FEN/Zeichnungen, wiederholte Mounts, API-Cleanup und exakt ausgeglichene Document-/Window-Listener.
- `npm run test:package`: erwartete Exporte, Typen, CSS und Lizenz im npm-Archiv; keine Tests oder Quell-Demos. **14 Dateien** im Paket.
- `npm audit --omit=dev`: **0 gemeldete Schwachstellen** für Laufzeitabhängigkeiten zum Prüfzeitpunkt; keine vollständige Sicherheitsprüfung.
- Demo zusätzlich bei 1080px und 390px visuell geprüft. Auf Handybreite 240 × 240, 120 × 120 und 296 × 296px, kein horizontaler Überlauf. Echter Zug e2–e4 und Koordinatenschalter in der Hauptdemo funktionieren ohne Browserfehler. [Mobile Aufnahme](docs/sizing-mobile.png).

## Offene Grenzen vor einer Veröffentlichung

**Firefox:** Die Suite ist eingerichtet, konnte auf diesem Mac aber nicht abgenommen werden. Der heruntergeladene Firefox startet bereits eine leere Testseite nicht: macOS meldet Fehler beim Start des Inhalts-/Grafikprozesses (`sandbox_extension_issue_file_to_process`, `RenderCompositorSWGL`). Ein einzelner Prozess, Headless-/Fenstermodus und ein isolierter Test ohne interne Inhaltssandbox änderten dies nicht. Kein Firefox-Erfolg behauptet. Die neue Linux-CI enthält Firefox; sie wurde in dieser Sitzung nicht remote ausgelöst. Deshalb ist auch ein vollständiger `npm run verify` über alle vier Profile noch nicht grün nachgewiesen.

**ResizeObserver in Chessground 9.2.1:** `src/events.ts` der Abhängigkeit erzeugt beim DOM-Neuaufbau einen Observer, ohne dessen Handle an `destroy()` weiterzugeben. Der Wrapper kann ihn über die öffentliche API nicht gezielt trennen. Document-/Window-Listener und die eigene Instanz sind geprüft bereinigt; ein vollständiger Nachweis über die Lebensdauer aller internen Observer bzw. langfristigen Heap-Verbrauch fehlt. Dies sollte upstream behoben/überprüft werden. Es wurde dafür weder die globale Browser-API ersetzt noch eine eigene Chessground-Kopie eingeführt.

**Integration:** Der neue äußere `.chessground`-Container und die entfernten, bislang wirkungslosen Props sind beim nächsten Release zu erwähnen. CSS, das `.cg-wrap` als direkten Eltern-Kind-Nachfahren voraussetzt, muss angepasst werden. Bestehende Consumer wie Chess Analytics wurden in diesem Auftrag nicht umgestellt oder separat getestet. Die Paketversion bleibt 1.1.1; keine Versionsnummer, kein Tag und keine npm-Veröffentlichung wurden erzeugt.

**Funktionsgrenze:** Vollständige FEN, legale Züge, Promotion und Spielstatus bleiben Sache der aufrufenden Schachbibliothek. Ein normaler JavaScript-Map ist nicht von sich aus Svelte-reaktiv. Strukturwechsel während eines laufenden Drags und echte physische Mobilgeräte wurden nicht abgenommen. Benutzerdefinierte Themes werden durch die Standard-CSS-Tests nicht abgedeckt.

## Quellen

Primär geprüft: sämtliche Dateien unter `src/lib`, Demos, Paket-/TypeScript-/Vite-Konfiguration, bisheriger Publishing-Workflow und die installierten Chessground-9.2.1-Quellen (`config.ts`, `api.ts`, `events.ts`, `chessground.ts`, `wrap.ts`, `render.ts`, `state.ts`). Ergänzend die offiziellen [Svelte-Lebenszyklusregeln](https://svelte.dev/docs/svelte/lifecycle-hooks), [Effect-Dokumentation](https://svelte.dev/docs/svelte/$effect) und das [Chessground-Projekt](https://github.com/lichess-org/chessground). Der aktuelle Upstream-Master wurde nicht mit der tatsächlich installierten npm-Version gleichgesetzt.
