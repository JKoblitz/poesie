"""Verteile gefilterte Wortpaare reproduzierbar auf gleich große Pakete."""

import argparse
import json
from pathlib import Path
from random import Random

from generate import WORK


def distribute(groups, size=100, seed=42):
    if size < 1:
        raise ValueError("Die Paketgröße muss positiv sein.")
    by_word = {}
    seen = set()
    for group in groups:
        for solution in group["variants"]:
            pair = (group["word"], solution)
            if pair in seen:
                raise ValueError(f"Doppeltes Wortpaar: {pair[0]} → {solution}")
            seen.add(pair)
            by_word.setdefault(group["word"], []).append(solution)
    if not seen:
        raise ValueError("Keine Wortpaare gefunden.")

    count = (len(seen) + size - 1) // size
    chunks = [{} for _ in range(count)]
    rng = Random(seed)
    words = sorted(by_word)
    rng.shuffle(words)
    # Fortlaufend reihum verteilen. Jede Gruppe besucht erst alle Pakete,
    # bevor ein Paket eine zweite Variante desselben Grundworts erhält.
    index = 0
    for word in words:
        variants = sorted(by_word[word])
        rng.shuffle(variants)
        for solution in variants:
            chunks[index].setdefault(word, []).append(solution)
            index = (index + 1) % count

    result = []
    for chunk in chunks:
        rows = [{"word": word, "variants": variants} for word, variants in chunk.items()]
        rng.shuffle(rows)
        result.append(rows)
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--size", type=int, default=100, help="Maximale Paarzahl je Paket")
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--output", type=Path, default=WORK / "chunks")
    args = parser.parse_args()
    groups = json.loads((WORK / "filtered.json").read_text(encoding="utf-8"))
    try:
        chunks = distribute(groups, args.size, args.seed)
    except ValueError as error:
        parser.error(str(error))
    if args.output.exists() and any(args.output.iterdir()):
        parser.error("Zielordner nicht leer. Bitte mit --output einen neuen Ordner wählen.")
    args.output.mkdir(parents=True, exist_ok=True)
    for i, chunk in enumerate(chunks, 1):
        path = args.output / f"chunk-{i:03}.json"
        path.write_text(json.dumps(chunk, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{len(chunks)} Pakete in {args.output}")


if __name__ == "__main__":
    main()
