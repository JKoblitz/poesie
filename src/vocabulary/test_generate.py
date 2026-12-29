import json
import tempfile
import unittest
from pathlib import Path

from combine import combine
from chunk_words import distribute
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
        self.assertEqual(data, combine(data))
        for row in data:
            self.assertTrue(row["word"].strip())
            self.assertTrue(row["variants"])
            for solution in row["variants"]:
                self.assertIn(row["word"].lower(), solution.lower())

    def test_combine(self):
        rows = [{"word": "Haus", "variants": ["Hausboot"]},
                {"word": "Haus", "variants": ["Baumhaus"]}]
        self.assertEqual(combine(rows), [{"word": "Haus", "variants": ["Hausboot", "Baumhaus"]}])
        rows.append({"word": "Boot", "variants": ["Hausboot"]})
        chunks = distribute(rows, size=1)
        self.assertEqual(len(chunks), 3)
        self.assertEqual(combine(chunks[0] + chunks[1] + chunks[2])[0], rows[2])
        for operation in (combine, distribute):
            with self.assertRaises(ValueError):
                operation(rows + rows[:1])
