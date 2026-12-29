import unittest

from filter_words import lexicon, select


class FilterTests(unittest.TestCase):
    def setUp(self):
        names = {"Aachen": "Substantiv,Toponym", "Beckenbauer": "Nachname,Substantiv",
                 "Hund": "Eigenname,Substantiv"}
        words = "Aa Aas Ei Öl Po Hund Hütte Haus Boot Aasgeier Geier Eieruhr Uhr Hundehütte Hausboot"
        rows = [{"lemma": k, "pos": v} for k, v in names.items()]
        for w in words.split():
            rows.append({"lemma": w, "pos": "Substantiv",
                         "nominativ plural": {"Hund": "Hunde", "Ei": "Eier"}.get(w, "")})
        self.nouns, self.forms = lexicon(rows)

    def test_names_and_short_words(self):
        self.assertFalse({"Aa", "Aachen", "Beckenbauer"} & self.nouns)
        self.assertTrue({"Ei", "Öl", "Po", "Hund"} <= self.nouns)

    def test_wrong_base_and_duplicates(self):
        groups = [{"word": "Aa", "variants": ["Aasgeier"]},
                  {"word": "Boot", "variants": ["Hausboot"]},
                  {"word": "Haus", "variants": ["Hausboot", "Hausboot"]}]
        result, counts = select(groups, self.nouns, self.forms, None)
        self.assertEqual(result, groups[1:2] + [{"word": "Haus", "variants": ["Hausboot"]}])
        self.assertEqual(counts["identische Paare"], 1)

    def test_fugen_s(self):
        groups = [{"word": w, "variants": ["Aussichtsturm"]} for w in ("Aussicht", "Sturm", "Turm")]
        result, _ = select(groups, {"Aussicht", "Sturm", "Turm", "Aussichtsturm"}, {}, None)
        self.assertEqual([g["word"] for g in result], ["Aussicht", "Turm"])

    def test_attested_links_and_ambiguity(self):
        groups = [{"word": "Hund", "variants": ["Hundehütte", "Hundshütte"]},
                  {"word": "Ei", "variants": ["Eieruhr"]}]
        result, _ = select(groups, self.nouns | {"Hundshütte"}, self.forms, None)
        self.assertEqual([x["variants"] for x in result], [["Eieruhr"], ["Hundehütte"]])
        result, _ = select(groups, self.nouns | {"Ehütte"}, self.forms, None)
        self.assertEqual(len(result), 1)
        result, _ = select([{"word": "Haus", "variants": ["Hausboot"]}],
                           self.nouns | {"Hau"}, {"Haus": {"Hau"}}, None)
        self.assertEqual(result[0]["word"], "Haus")

    def test_frequency_for_all_three_words(self):
        groups = [{"word": "Haus", "variants": ["Hausboot"]}]
        for rare in ("Haus", "Boot", "Hausboot", None):
            result, _ = select(groups, self.nouns, self.forms, lambda w: 1 if w == rare else 4)
            self.assertEqual(bool(result), rare is None)
