"""Erstelle die Spieldatei aus allen freigegebenen Wortpaketen."""

import json
from collections import defaultdict

from generate import HERE, WORK


def combine(rows):
    groups = defaultdict(list)
    seen = set()
    for row in rows:
        for solution in row["variants"]:
            pair = (row["word"], solution)
            if pair in seen:
                raise ValueError(f"Doppeltes Wortpaar: {pair[0]} → {solution}")
            seen.add(pair)
            groups[row["word"]].append(solution)
    if not groups:
        raise ValueError("Keine spielbaren Wörter gefunden.")
    return [{"word": word, "variants": groups[word]} for word in sorted(groups)]


def main():
    folder = WORK / "chunks" / "playable"
    files = sorted(folder.glob("chunk-*.json"))
    rows = (row for path in files for row in json.loads(path.read_text(encoding="utf-8")))
    data = combine(rows)
    target = HERE.parent / "data" / "words.json"
    target.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{len(files)} Pakete, {len(data)} Grundwörter → {target}")


if __name__ == "__main__":
    main()
