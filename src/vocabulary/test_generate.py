import json
import tempfile
import unittest
from pathlib import Path

from generate import HERE, generate, read_words


class VocabularyTests(unittest.TestCase):
    def test_components_and_links(self):
        words = {"Haus", "Boot", "Hausboot", "Hund", "Hütte", "Hundehütte", "Hundert"}
        pairs = {g["word"]: g["variants"] for g in generate(words)}
        self.assertEqual(pairs, {"Haus": ["Hausboot"], "Boot": ["Hausboot"],
                                 "Hund": ["Hundehütte"], "Hütte": ["Hundehütte"]})

    def test_csv(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "words.csv"
            path.write_text("\ufeffid;Lemma\n1;Eis\n2;Eis\n3;Bär\n4;klein\n", encoding="utf-8")
            self.assertEqual(read_words(path), {"Eis", "Bär"})

    def test_bundled_data(self):
        data = json.loads((HERE.parent / "data/words.json").read_text(encoding="utf-8"))
        self.assertEqual(generate(read_words(HERE / "nouns.txt")), data)
