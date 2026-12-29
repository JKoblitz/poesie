# Poesie für Höhlenmenschen

[Designmanifest](DESIGN.md)

Mobiles Wortspiel für Teams ab vier Personen sowie „Alle gegen alle“ und „Zusammen“ ab zwei Personen. Jede Person erklärt 90 Sekunden lang. Optionale Erzählaufgaben wechseln jede Runde.

Spielstand, Kartenstapel und gemeinsame Rekorde bleiben in IndexedDB im jeweiligen Browserprofil. Das Löschen der Websitedaten setzt sie zurück. Beim Tabwechsel läuft die Zeit weiter. Über das Menü lässt sich der Zug pausieren.

## Lokal starten

Im Projektordner ausführen und [das Spiel](http://127.0.0.1:8000/) öffnen.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory src
```

## Auf dem iPhone

Die veröffentlichte Startseite in Safari öffnen. Über „Teilen“ → „Zu Home-Bildschirm hinzufügen“ die Option „Als Web-App öffnen“ aktivieren und „Hinzufügen“ wählen. Zum Laden der App wird weiterhin eine Internetverbindung benötigt.

## Ordnerstruktur

- `src/index.html` und `src/app/` enthalten das Spiel. Vue 3.5.24 liegt mit MIT-Lizenz in `src/app/vendor/`. Ein Build ist nicht erforderlich.
- `src/woerter.html` öffnet die separate Wortvorschau.
- `tests/game.test.mjs` prüft die Spielregeln mit `node --test tests/game.test.mjs`.
- `src/data/words.json` ist die gemeinsame Wortliste für die lokale App und GitHub Pages.
- `src/vocabulary/` enthält Python-Skripte, Tests und kleine Wortlisten.
- `work/` enthält nur lokale Arbeitsdaten. Git ignoriert diesen Ordner. Die App läuft ohne ihn.

## Spielwortschatz aktualisieren

Die freigegebenen Paare jedes Pakets liegen in `work/chunks/playable/chunk-*.json`, die Bewertungen in `work/chunks/reviewed/`. Die ursprünglichen Pakete liegen direkt unter `work/chunks/`. Die alte Testliste liegt in `work/archive/`.

Zum Aktualisieren alle freigegebenen Pakete lokal bereithalten. Der folgende Befehl ersetzt die gesamte Spieldatei. Bei identischen Wortpaaren oder leerer Auswahl bricht er vor dem Schreiben ab.

```sh
python3 src/vocabulary/combine.py
python3 -m unittest discover -s src/vocabulary
```

Die Wortliste basiert auf [german-nouns von gambolputty](https://github.com/gambolputty/german-nouns) aus dem deutschen Wiktionary und eigenen Ergänzungen. Die Substantive wurden zerlegt, nach Häufigkeit gefiltert, als Spielpaare ausgewählt und gruppiert. Die bearbeitete Wortliste steht unter [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

## Neue Vorschläge vorbereiten

```sh
python3 src/vocabulary/candidates.py
uv run src/vocabulary/filter_words.py
python3 src/vocabulary/chunk_words.py
```

Das erste Skript lädt bei Bedarf `work/nouns.csv` und schreibt `work/candidates.json`. Der letzte Schritt mischt die gefilterten Vorschläge reproduzierbar in Pakete mit bis zu 100 Paaren. Vorhandene Pakete bleiben geschützt. Für eine neue Mischung etwa `--size 100 --seed 7 --output work/alternative` ergänzen.

Für kleine Testlisten schreibt `python3 src/vocabulary/generate.py` standardmäßig nach `work/sample.json`. Eigene TXT- oder CSV-Dateien können als erstes Argument übergeben werden.

uv installiert wordfreq beim ersten Lauf in einer separaten Umgebung. In `work/filtered.json` können beide Bestandteile einer Lösung als Grundwort vorkommen. „Baum → Baumhaus“ und „Haus → Baumhaus“ zählen als zwei verschiedene Karten. Die Zipf-Grenzen lassen sich mit `--min-base 3.5` (beide Bestandteile) und `--min-solution 2.0` (Lösung) anpassen. Höhere Werte filtern strenger. Häufigkeit ist nur ein Näherungswert für Bekanntheit.

Der Filter nutzt gewöhnliche Substantive und die eigene Startliste als vertrauenswürdige Ergänzung. Unter drei Buchstaben bleiben nur Ei, Öl und Po. Lösungen dürfen höchstens 16 Zeichen haben. Bei gleicher Trennstelle gewinnt eine direkte Zusammensetzung vor einer gebeugten Form. Fugen werden anhand von Plural und Genitiv geprüft. Mehrdeutige Trennstellen werden verworfen. Dadurch können auch gute Paare verloren gehen.

Ohne Paketinstallation erzeugt `python3 src/vocabulary/filter_words.py --offline` eine separate `work/filtered-offline.json`. Beide Teile müssen dann in nouns.txt oder common.txt stehen. Seltene Zusammensetzungen können dabei erhalten bleiben. Beide Ausgaben sind lokale Vorschläge und werden nicht automatisch veröffentlicht.

## GitHub Pages

Im Repository unter Settings → Pages → Build and deployment → Source die Option GitHub Actions wählen. Der Workflow in `.github/workflows/pages.yml` läuft bei Push auf main oder manuell über Actions. Er veröffentlicht Spiel, Wortvorschau, lokale Assets und die geprüfte Wortliste. Die App verwendet relative URLs und funktioniert daher auch unter /poesie/. Vue und npm sind für die Vorschau nicht erforderlich.
