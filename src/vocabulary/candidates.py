"""Lade german-nouns und erzeuge eine separate Liste zur Durchsicht."""

import json
from urllib.request import urlopen

from generate import HERE, WORK, generate, read_words

URL = "https://raw.githubusercontent.com/gambolputty/german-nouns/main/german_nouns/nouns.csv"


def main():
    WORK.mkdir(exist_ok=True)
    source = WORK / "nouns.csv"
    try:
        if not source.exists():
            print("Lade german-nouns (CC BY-SA 4.0) …")
            with urlopen(URL, timeout=60) as response:
                data = response.read()
            with source.open("xb") as file:
                file.write(data)
        words = read_words(source)
        if not words:
            raise ValueError("Keine Substantive in nouns.csv gefunden.")
        words.update(read_words(HERE / "nouns.txt"))
        groups = generate(words)
        if not groups:
            raise ValueError("Keine Paare gefunden. Bitte CSV prüfen.")
        target = WORK / "candidates.json"
        target.write_text(json.dumps(groups, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"{len(groups)} Grundwörter, {sum(len(g['variants']) for g in groups)} Paare → {target}")
    except (OSError, ValueError) as error:
        raise SystemExit(f"Import fehlgeschlagen: {error}") from error


if __name__ == "__main__":
    main()
