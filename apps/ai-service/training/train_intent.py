"""Latih dan evaluasi model intent dengan `python training/train_intent.py`."""
import argparse
import sys
from collections.abc import Callable
from dataclasses import dataclass
from pathlib import Path
from statistics import mean

import joblib
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, f1_score
from sklearn.model_selection import StratifiedGroupKFold
from sklearn.pipeline import FeatureUnion, Pipeline

ROOT = Path(__file__).resolve().parents[1]  # apps/ai-service
sys.path.insert(0, str(ROOT))
from app.preprocessing import normalize_text, normalize_text_v2  # noqa: E402
from augment import augment_df  # noqa: E402

ap = argparse.ArgumentParser()
ap.add_argument("--data", type=Path, default=ROOT.parents[1] / "data-science" / "datasets" / "intent")
ap.add_argument("--train", default="intent_train.csv")
ap.add_argument("--val", default="intent_validation.csv")
ap.add_argument("--test", default="intent_test.csv")
a = ap.parse_args()


def baca(nama):
    return pd.read_csv(a.data / nama, encoding="utf-8-sig")


train, val = baca(a.train), baca(a.val)


@dataclass(frozen=True)
class Konfigurasi:
    normalisasi: Callable[[str], str]
    ngram_kata: tuple[int, int] = (1, 2)
    ngram_karakter: bool = False
    augmentasi: bool = False
    bobot_karakter: float = 1.0


def buat(konfigurasi):
    kata = TfidfVectorizer(
        preprocessor=konfigurasi.normalisasi,
        ngram_range=konfigurasi.ngram_kata,
    )
    if konfigurasi.ngram_karakter:
        karakter = TfidfVectorizer(
            preprocessor=konfigurasi.normalisasi,
            analyzer="char_wb",
            ngram_range=(2, 5),
        )
        fitur = FeatureUnion(
            [("kata", kata), ("char", karakter)],
            transformer_weights={"char": konfigurasi.bobot_karakter},
        )
    else:
        fitur = kata
    return Pipeline([("tfidf", fitur), ("clf", LogisticRegression(max_iter=2000))])


def latih(data, konfigurasi):
    if konfigurasi.augmentasi:
        data = augment_df(data)
    return buat(konfigurasi).fit(data["text"], data["intent"])


VARIAN = {
    "TF-IDF unigram + LR": Konfigurasi(normalize_text, ngram_kata=(1, 1)),
    "TF-IDF unigram-bigram + LR": Konfigurasi(normalize_text),
    "v2 angka-huruf": Konfigurasi(normalize_text_v2),
    "v2 + char n-gram": Konfigurasi(normalize_text_v2, ngram_karakter=True),
    "v2 + char + augmentasi": Konfigurasi(normalize_text_v2, ngram_karakter=True, augmentasi=True),
    "v2 + char n-gram (bobot 0.5)": Konfigurasi(normalize_text_v2, ngram_karakter=True, bobot_karakter=0.5),
}

def macro_f1_grouped_cv(data, konfigurasi, pembagian_cv):
    skor = []
    for pembagian in pembagian_cv:
        prediksi = pd.Series(index=data.index, dtype=object)
        for indeks_latih, indeks_validasi in pembagian:
            model = latih(data.iloc[indeks_latih], konfigurasi)
            prediksi.iloc[indeks_validasi] = model.predict(data.iloc[indeks_validasi]["text"])
        skor.append(f1_score(data["intent"], prediksi, average="macro"))
    return mean(skor)


pembagian_cv = []
n_splits = 5
if "group_id" in train and train.groupby("intent")["group_id"].nunique().min() >= n_splits:
    for seed in (42, 2026, 17):
        splitter = StratifiedGroupKFold(n_splits=n_splits, shuffle=True, random_state=seed)
        pembagian_cv.append(list(splitter.split(train, train["intent"], train["group_id"])))

model_kandidat = {}
skor_validasi = {}
skor_cv = {}
for nama, konfigurasi in VARIAN.items():
    kandidat = latih(train, konfigurasi)
    model_kandidat[nama] = kandidat
    skor_validasi[nama] = f1_score(val["intent"], kandidat.predict(val["text"]), average="macro")
    if pembagian_cv:
        skor_cv[nama] = macro_f1_grouped_cv(train, konfigurasi, pembagian_cv)

# Gunakan CV per skenario sebagai pembeda ketika skor validasi seri.
terbaik = max(skor_validasi, key=lambda nama: (round(skor_validasi[nama], 6), skor_cv.get(nama, 0)))
model = latih(pd.concat([train, val], ignore_index=True), VARIAN[terbaik])

test = baca(a.test)
print("| Varian | Macro F1 grouped CV | Macro F1 validasi | Macro F1 uji (sebelum latih ulang) |")
print("| :--- | ---: | ---: | ---: |")
for nama, kandidat in model_kandidat.items():
    cv = f"{skor_cv[nama]:.3f}" if nama in skor_cv else "-"
    skor_uji = f1_score(test["intent"], kandidat.predict(test["text"]), average="macro")
    print(f"| {nama} | {cv} | {skor_validasi[nama]:.3f} | {skor_uji:.3f} |")

print("\nVarian terpilih (validasi lalu grouped CV):", terbaik)

pred = model.predict(test["text"])
proba = model.predict_proba(test["text"]).max(axis=1)
print(f"\nMacro F1 model final pada data uji: {f1_score(test['intent'], pred, average='macro'):.3f}")
print("Laporan per kelas (uji model final):")
print(classification_report(test["intent"], pred, digits=3, zero_division=0))
mask = (test["intent"] != pred).to_numpy()
salah = test[mask].assign(prediksi=pred[mask], confidence=proba[mask].round(2))
print(f"Salah prediksi: {len(salah)} dari {len(test)}")
print(salah[["id", "text", "intent", "prediksi", "confidence"]].to_string(index=False))

(ROOT / "models").mkdir(exist_ok=True)
joblib.dump(model, ROOT / "models" / "intent_model.joblib")
print("\nModel tersimpan di models/intent_model.joblib")
