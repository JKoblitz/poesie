# /// script
# requires-python = ">=3.10"
# dependencies = ["wordfreq==3.1.1"]
# ///
"""Wortvorschläge prüfen. Mit uv run starten oder --offline verwenden."""

import argparse
import csv
import json
from collections import Counter, defaultdict
from functools import lru_cache
from unicodedata import normalize

from generate import HERE, WORK, read_words

SHORT = {"Ei", "Öl", "Po"}


def valid(word):
    return (len(word) >= 3 or word in SHORT) and word.isalpha() and word.istitle()


def lexicon(rows, trusted=()):
    nouns = {w for w in trusted if valid(w)}
    forms = defaultdict(set)
    for row in rows:
        # Mehrdeutige Wörter wie Hund auch dann zulassen, wenn es einen
        # separaten Nachnamen mit gleicher Schreibweise gibt.
        word = normalize("NFC", row["lemma"].strip())
        if row["pos"] != "Substantiv" and word not in trusted:
            continue
        if not valid(word):
            continue
        nouns.add(word)
        for key, value in row.items():
            if key.startswith(("nominativ plural", "genitiv singular")) and value:
                form = normalize("NFC", value.strip())
                if form.startswith(word) and form[len(word):] in {"s", "es", "n", "en", "e", "er", "ens"}:
                    forms[form].add(word)
    return nouns, forms


# Das Fugen-s gehört hier nicht zum zweiten Wort. Die üblichen
# Plural- und Genitivformen reichen für diese Zerlegungen nicht aus.
CURATED_SPLITS = {
    "Arbeitstier": ("Arbeit", "Tier"),
    "Aussichtsturm": ("Aussicht", "Turm"),
    "Gesundheitsamt": ("Gesundheit", "Amt"),
    "Gewohnheitstier": ("Gewohnheit", "Tier"),
    "Ordnungsamt": ("Ordnung", "Amt"),
    "Realitätscheck": ("Realität", "Check"),
}


def splits(word, nouns, forms):
    if word in CURATED_SPLITS:
        left, right = CURATED_SPLITS[word]
        if left in nouns and right in nouns:
            yield left, right
        return
    for i in range(2, len(word) - 1):
        stem, right = word[:i], word[i:].capitalize()
        if right not in nouns:
            continue
        if stem in nouns:
            # Haus + Boot vor dem Genitiv Hau-s + Boot bevorzugen.
            yield stem, right
            continue
        for left in forms.get(stem, ()):
            if left in nouns:
                yield left, right


def select(groups, nouns, forms, frequency, min_base=3.5, min_solution=2.0, known=None):
    proposed = defaultdict(set)
    counts = Counter()
    for group in groups:
        base = normalize("NFC", group["word"])
        for variant in group["variants"]:
            word = normalize("NFC", variant)
            if base in proposed[word]:
                counts["identische Paare"] += 1
            proposed[word].add(base)

    selected = defaultdict(list)
    for word, bases in sorted(proposed.items()):
        if word not in nouns:
            counts["kein zulässiges Lösungswort"] += 1
            continue
        if len(word) > 16:
            counts["zu lang"] += 1
            continue
        if frequency and frequency(word) < min_solution:
            counts["seltene Lösung"] += 1
            continue
        options = set(splits(word, nouns, forms))
        if len(options) != 1:
            counts["keine eindeutige Zerlegung"] += 1
            continue
        left, right = options.pop()
        if known is not None and not {left, right} <= known:
            counts["außerhalb der Offline-Liste"] += 1
            continue
        if frequency and min(frequency(left), frequency(right)) < min_base:
            counts["seltener Bestandteil"] += 1
            continue
        matching = {left, right} & bases
        if not matching:
            counts["unpassendes Grundwort"] += 1
            continue
        for base in matching:
            selected[base].append(word)
            counts["Wortpaare"] += 1
        counts["eindeutige Lösungen"] += 1
    return [{"word": k, "variants": selected[k]} for k in sorted(selected)], counts


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--offline", action="store_true", help="Nur bekannte Bestandteile, ohne Häufigkeitsdaten")
    parser.add_argument("--min-base", type=float, default=3.5)
    parser.add_argument("--min-solution", type=float, default=2.0)
    args = parser.parse_args()
    frequency = None
    if not args.offline:
        try:
            from wordfreq import zipf_frequency
        except ImportError:
            parser.error("Bitte uv run src/vocabulary/filter_words.py oder --offline verwenden.")

        @lru_cache(maxsize=None)
        def frequency(word):
            return zipf_frequency(word, "de")

    trusted = read_words(HERE / "nouns.txt")
    with (WORK / "nouns.csv").open(encoding="utf-8-sig", newline="") as stream:
        nouns, forms = lexicon(csv.DictReader(stream), trusted)
    groups = json.loads((WORK / "candidates.json").read_text(encoding="utf-8"))
    known = None
    if args.offline:
        print("Offline-Auswahl ohne Häufigkeitsmessung")
        known = trusted | set((HERE / "common.txt").read_text(encoding="utf-8").split())
    result, counts = select(groups, nouns, forms, frequency, args.min_base, args.min_solution, known)
    for reason, count in counts.items():
        print(f"{reason}: {count}")
    if not result:
        parser.error("Keine Treffer. Bestehende Ausgabe bleibt erhalten.")
    target = WORK / ("filtered-offline.json" if args.offline else "filtered.json")
    target.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{len(result)} Grundwörter → {target}")


if __name__ == "__main__":
    main()
