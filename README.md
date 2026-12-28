# Poesie für Höhlenmenschen

Mobile Wortvorschau für den eigenen Wortschatz. Python 3.10+ genügt.

## Lokal starten

Im Projektordner ausführen und [die Vorschau](http://localhost:8000/) öffnen.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory src
```

## Wörter erzeugen

- `src/app/` enthält die statische Vorschau. Die Auswahl gilt bis zum Neuladen.
- `src/vocabulary/nouns.txt` enthält eigene Beispiele, pro Zeile ein Substantiv. Beide Bestandteile und das zusammengesetzte Wort eintragen.
- `src/vocabulary/generate.py` erzeugt `src/data/words.json`. Änderungen an der JSON-Datei werden beim Generieren überschrieben.

```sh
python3 src/vocabulary/generate.py
python3 -m unittest discover -s src/vocabulary
```

## Größere Listen ausprobieren

Eine lokale UTF-8-Datei mit Grundformen oder CSV (Komma oder Semikolon) verwenden. Beispiel für [german-nouns](https://github.com/gambolputty/german-nouns) (CC BY-SA 4.0, nicht mitgeliefert). Für abweichende Spaltennamen `--column "Spaltenname"` angeben.

```sh
python3 src/vocabulary/generate.py nouns.csv -o candidates.json
```

Der Generator prüft beide Teile gegen das Wörterbuch und berücksichtigt häufige Fugen wie in Hund-e-hütte. Stammänderungen wie bei Bücherregal erkennt er nicht zuverlässig. Auch zufällige Zerlegungen sind möglich. Vor der Übernahme größerer Listen Spielbarkeit, Quellen und Lizenz prüfen.

## Nächste Schritte

1. Kandidaten nach Bekanntheit und Erklärbarkeit sortieren und freigeben.
2. Spielverlauf und Wiederholungsschutz über mehrere Abende speichern.
3. Eigene Rundensteuerung, Gesten und Teamwertung entwickeln.
4. Offline-Nutzung und Installation auf dem iPhone testen.

## Wortvorschläge in einem Schritt

Im Projektordner mit Internetzugang ausführen. Die CSV wird nur bei Bedarf geladen. Eine bereits vorhandene Datei namens nouns.csv wird weiterverwendet.

```sh
python3 src/vocabulary/candidates.py
```

Die Vorschläge landen in `candidates.json`. Die Vorschau verwendet weiterhin nur die geprüfte `src/data/words.json`. Bei Übernahme von german-nouns die Quelle, Lizenz und Änderungen dokumentieren und die Weitergabebedingungen beachten.

## GitHub Pages

Im Repository unter Settings → Pages → Build and deployment → Source die Option GitHub Actions wählen. Der Workflow in `.github/workflows/pages.yml` läuft bei Push auf main oder manuell über Actions. Er veröffentlicht ausschließlich die Startseite, JS, CSS und die geprüfte Wortliste. Die App verwendet relative URLs und funktioniert daher auch unter /poesie/. Vue und npm sind für die Vorschau nicht erforderlich.
