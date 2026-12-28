"""Erzeuge Wortpaare aus einer UTF-8-Liste oder einer Substantiv-CSV."""

import argparse
import csv
import json
from collections import defaultdict
from pathlib import Path
from unicodedata import normalize

HERE = Path(__file__).resolve().parent
WORK = HERE.parents[1] / "work"
LINKS = ("", "s", "es", "n", "en", "e", "er", "ens")


def read_words(path, column=None):
    with path.open(encoding="utf-8-sig", newline="") as stream:
        if path.suffix.lower() == ".csv":
            sample = stream.readline()
            stream.seek(0)
            rows = csv.DictReader(stream, delimiter=";" if sample.count(";") > sample.count(",") else ",")
            fields = {key.strip().lower(): key for key in rows.fieldnames or []}
            choices = [column.lower()] if column else ["lemma", "nominativ singular", "word", "wort"]
            field = next((fields[key] for key in choices if key in fields), None)
            if not field:
                raise ValueError(f"Bitte --column angeben. Spalten: {rows.fieldnames}")
            values = (row.get(field) or "" for row in rows)
        else:
            values = stream
        words = {normalize("NFC", value.strip()) for value in values}
    return {word for word in words if word.isalpha() and word.istitle()}


def generate(words):
    groups = defaultdict(set)
    for compound in words:
        # Nur trennen, wenn beide Teile selbst als Substantiv vorkommen.
        for i in range(2, len(compound) - 1):
            left = compound[:i]
            if left not in words:
                continue
            tail = compound[i:]
            for link in LINKS:
                if not tail.startswith(link):
                    continue
                right = tail[len(link):].capitalize()
                if len(right) >= 2 and right in words:
                    groups[left].add(compound)
                    groups[right].add(compound)
    return [{"word": word, "variants": sorted(groups[word])} for word in sorted(groups)]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, nargs="?", default=HERE / "nouns.txt")
    parser.add_argument("--column", help="CSV-Spalte mit den Grundformen")
    parser.add_argument("-o", "--output", type=Path)
    args = parser.parse_args()
    output = args.output or WORK / "sample.json"
    try:
        groups = generate(read_words(args.source, args.column))
        if not groups:
            parser.error("Keine Wortpaare gefunden. Eingabe und Schreibweise prüfen.")
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_text(json.dumps(groups, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    except (OSError, ValueError, csv.Error) as error:
        parser.error(str(error))
    print(f"{len(groups)} Grundwörter, {sum(len(g['variants']) for g in groups)} Paare → {output}")


if __name__ == "__main__":
    main()
