# Poesie für Höhlenmenschen · Designmanifest

**Ein Handy pro Spielrunde am Tisch.** Wer erklärt, schaut aufs Display. Alle anderen schauen sich an. Nur beim Finale liegt das Handy in der Mitte.

## Ankommen und weiterspielen

- **Fortsetzen** steht bei offenem Spiel vor **Neues Spiel**. Erst nach Bestätigung ersetzt eine neue Partie die laufende.
- Jedes Gerät spielt unabhängig. Pro Browserprofil speichert die App die aktuelle Partie in IndexedDB, ohne Konto oder Server. Nach jeder Aktion sichert sie Spielphase, Namen, Reihenfolge, Kartenstapel, aktuelle Karte, Zeit und Wertungen samt Korrekturen. Die Worthistorie überdauert einzelne Partien.
- Ein Tabwechsel verdeckt die Wörter. Die Uhr läuft bis zum gespeicherten Endzeitpunkt weiter. Nach dem Wiederöffnen erscheint entweder **Weiter aufdecken** mit Restzeit oder die Zugbilanz.

**Zwei Karten pro zusammengesetztem Wort** sind möglich. „Baum → Baumhaus“ und „Haus → Baumhaus“ zählen getrennt. Der erste Durchgang mischt alle Lösungen mit je einem zufällig gewählten Grundwort. Der zweite bringt die übrigen Paare. Danach wird neu gemischt.

## Einrichten

Personenzahl wählen, Namen bei Bedarf ändern, Modus und Rundenzahl festlegen. **1, 2, 3, eigene Anzahl oder endlos**. Eine Runde umfasst genau einen Zug pro Person. Fünf Personen und zwei Runden ergeben zehn Züge.

- **Teams** ab vier Personen. Zwei möglichst gleich große Teams, freie Zuordnung. Abwechseln, solange beide noch Züge haben. Bei ungerader Zahl beginnt das größere Team. Es wechselt durch, wer dessen zusätzlichen Zug übernimmt. Bei ungleicher Zugzahl zählt der Schnitt pro gespieltem Zug, sonst die Summe. Vor dem Start zeigen, welche Wertung gilt.
- **Alle gegen alle** ab zwei Personen. Im Duell spielt die erste Person als Mammut und die zweite als Bison. Reihum erklärt eine Person, alle anderen raten. Nur die erklärende Person erhält die Kartenwertung. Wer richtig rät, muss weder Punkte erfassen noch seinen Namen auswählen.
- **Zusammen** ab zwei Personen. Alle sammeln gemeinsam Punkte. Rekorde gelten für dieselbe Gruppengröße, Rundenzahl und Einstellung der Erzählaufgaben.

## Erklären

**Handy an Lea · Runde 2 von 3** zeigt noch keine Wörter. Erst **Poesie starten** deckt die Karte auf und startet 90 Sekunden. Jede Runde hat für alle dieselbe Aufgabe, etwa „Beschreibe nur, wozu es dient“ oder „Erzähl aus Sicht des Dings“. Die Wörter der Karte bleiben tabu. Für eine freie Runde gibt es **Ohne Zusatzaufgabe**.

Eine große Karte, oben das Grundwort, unten die Zusammensetzung. Uhr und **⋯** bleiben sichtbar. Pro Karte zählt genau eine Wertung.

| Geste | Vorschau | Beim Loslassen |
| --- | --- | --- |
| Nach oben ziehen | Obere Hälfte hebt sich, **+1** | Grundwort zählt |
| Nach unten ziehen | Untere Hälfte hebt sich, **+3** | Zusammensetzung zählt |
| Zur Mitte zurückziehen | Vorschau verschwindet | Karte bleibt |

Erstes Tippen zeigt **Wegwerfen (−1)**. Ein zweiter Tipp auf die Karte binnen einer Sekunde bestätigt. Wischen oder Abwarten bricht ab. Große antippbare Pfeile bieten dieselben Wertungen ohne Wischen. Eine kurze Punkteanimation begleitet die nächste Karte, ohne die Eingabe zu blockieren.

**⋯** verdeckt die Karte und pausiert die Uhr. **Rückgängig** nimmt die letzte Wertung zurück und bringt die Karte wieder. **Spiel beenden** führt nach Bestätigung zur Auswertung. Abbrechen setzt den Zug mit der übrigen Zeit fort.

## Weitergeben und auflösen

Bei null endet die Eingabe. Die letzte offene Karte zählt zunächst null Punkte und steht unter **Korrigieren** ganz oben. Die Bilanz zeigt +1 in Gelb, +3 in Grün und −1 in Rot auf vertieften Zeilen. Ein kurzer Ton und **Zeit um!** leiten zur Bilanz über. **7 gelöst · 2 verworfen** und die Aufteilung nach Kartenwerten bleiben bis zur Übergabe korrigierbar. Danach folgt verdeckt der nächste Name mit **Poesie starten**.

Nach dem letzten Zug oder vorzeitigem Ende zählen alle bestätigten Aktionen. Bei unvollständiger Runde das Ergebnis als Zwischenstand kennzeichnen. Erst **Ergebnis zeigen** startet das Finale. Balken und Zahlen laufen von null zum Endstand, auch ins Minus. Im Duell erscheinen die beiden Maskottchen mit den Namen der Spielenden, ab drei Personen eine Rangliste bei „Alle gegen alle“. Gleichstände bleiben sichtbar. Das Auszählen ist überspringbar.

## Gestaltung

Eine gemütliche Höhle mit kantig gemalten Felsen, warmem Feuerschein und Ockerzeichnungen am Rand rahmt die Spielansicht. Die Wörter stehen in dunkler Schrift auf einer hellen, zweigeteilten Sandsteintafel. Knöpfe wirken wie kleine, behauene Steintafeln. Die Flächen hinter Text bleiben ruhig. Petrol und Rostrot kennzeichnen die Teams immer zusammen mit Namen und Symbol. Große Wörter, ruhige Flächen und klare Kontraste haben Vorrang. Die Entwürfe verwenden Team Mammut (Petrol) und Team Bison (Rostrot). Namen lassen sich bearbeiten und Teams neu mischen.

Die ganze Steintafel folgt dem Finger. Der passende Punkteknopf leuchtet auf, bis man loslässt oder zur Mitte zurückkehrt. In den letzten zehn Sekunden wird die Sanduhr rot und pulsiert. Bei reduzierter Bewegung bleibt die Farbwarnung ohne Puls und Werte erscheinen direkt. Das Lagerfeuer bleibt vorerst ein stilles Bild.

[Regelreferenz der Originalausgabe](https://gamers-hq.de/media/pdf/09/30/75/Poesie-fur-Neandertaler_Regel_DE.pdf) für die Zeitvorgabe. Spielmodi und Wertung beschreiben unsere eigene Variante.

## Skalierbare Steinplatten

Eine SVG für alle Größen. Das 9-Slice-Raster der [Vorlage](src/assets/ui/steinplatte.svg) hat bei 360 × 360 px Hilfslinien auf beiden Achsen bei 56 und 304 px. Markante Brüche sitzen in den festen Ecken. Die Kanten dehnen sich längs, die Mitte bleibt ruhig. Text, Trennlinien und Symbole liegen separat darüber. Der Innenabstand beträgt seitlich 34 bis 40 px, oben 40 px und unten 48 px. Auf niedrigen Displays hat die Wortkarte oben 34 px und unten 38 px Platz. Die Höhe folgt dem Inhalt. Bei langen Teams scrollt die Seite.

Größenprobe mit vier und zehn Personen (`design/steinplatte.html`, lokal) im Browser öffnen und Schnittlinien einblenden.

## Steinbuttons

Die [SVG](src/assets/ui/steinbutton.svg) bleibt eine Graustufengrafik auf 200 × 64 px. Beim Illustrator-Export die Zeichenfläche mit festen Maßen beibehalten. Die 9-Slice-Schnittlinien liegen bei x = 24 und 176 sowie y = 24 und 40. Ecken bleiben fest, die Kanten wachsen längs und die Mitte in beide Richtungen. Die SVG liegt als `border-image` über der Grundfarbe. `mix-blend-mode: multiply` lässt Weiß in der Grundfarbe erscheinen und dunkelt graue Flächen ab.

[CSS](src/assets/ui/steinbutton.css) bestimmt die Außenkontur, Steinfarbe (`--stein`), Textfarbe (`--schrift`) und Zustände. Petrol markiert die Hauptaktion, Rostrot die Nebenaktion, Sand eine neutrale Auswahl. Beim Drücken senkt sich der Stein um 4 px. Die Farbprobe (`design/buttons.html`, lokal) zeigt auch kleine Symbolbuttons.

## Höhlenkulisse

Die [Kulisse](src/assets/scene/hoehle.css) verwendet dieselbe Illustration oben und unten. Eingang und Wandmalereien sitzen am Seitenanfang, der Boden am Seitenende. Dazwischen wächst die dunkle Wand mit dem Inhalt. Das freigestellte Lagerfeuer bleibt statisch und lässt sich mit `.ohne-feuer` ausblenden. Die Vorschau (`design/hoehle.html`, lokal) zeigt die Übergabe, zwei Listenlängen und die leere Höhle.

## Maskottchen

Die Vorschau (`design/maskottchen.html`, lokal) zeigt die sechs transparenten WebP-Dateien aus `src/assets/mascots/`. Die Köpfe stehen neben den Teamnamen. Auf der Startseite schaut das Mammut von links zum Bison rechts. Erst nach dem Auszählen erscheint das siegreiche Tier mit Krone. Die Handabdrücke bleiben in der jeweiligen Teamfarbe.

## Schriftzug

Der Startbildschirm zeigt das [Logo](src/assets/branding/logo.webp) über den beiden Maskottchen. Die aus grobem Sandstein gehauenen Buchstaben und die beiden Knochen bilden eine transparente Grafik. Die Breite passt sich dem Bildschirm an, das Seitenverhältnis bleibt erhalten.

## Typografie

Freckle Face (400) für Überschriften und Buttons. Fredoka (500) für Hinweise und Regeln, Fredoka (700) für Spielwörter, Timer und Punkte. Lange Wörter können über die Breitenachse von Fredoka schmaler gesetzt werden. Beide Schriften liegen lokal als WOFF2 mit Lizenztexten unter [src/assets/fonts](src/assets/fonts/fonts.css). Quelle sind die Latin-Dateien von @fontsource/freckle-face und @fontsource-variable/fredoka, jeweils Version 6.0.0.

## Symbole

Die Iconprobe (`design/icons.html`, lokal) zeigt die einzelnen SVGs auf einem 32er-Raster. Über [icons.css](src/assets/icons/icons.css) erben sie die Textfarbe. Die drei Spielmodi zeigen zwei getrennte Gruppen, eine gemeinsame Runde oder ein Paar. Symbole neben Text erhalten `aria-hidden="true"`, reine Symbolbuttons einen zugänglichen Namen.
