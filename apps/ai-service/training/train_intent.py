import argparse
import json
import sys
from collections.abc import Callable
from dataclasses import dataclass, replace
from pathlib import Path
from shutil import get_terminal_size
from statistics import mean
from textwrap import fill

import joblib
import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, f1_score, recall_score
from sklearn.model_selection import StratifiedGroupKFold
from sklearn.pipeline import FeatureUnion, Pipeline

ROOT = Path(__file__).resolve().parents[1]  # apps/ai-service
sys.path.insert(0, str(ROOT))
from app.preprocessing import (  # noqa: E402
    normalize_text,
    normalize_text_v2,
    normalize_text_v3,
    normalize_text_v3_tanya,
    normalize_text_v4,
    normalize_text_v5,
)
from augment import augment_df  # noqa: E402

ap = argparse.ArgumentParser()
ap.add_argument("--data", type=Path, default=ROOT.parents[1] / "data-science" / "datasets" / "intent")
ap.add_argument("--train", default="intent_train.csv")
ap.add_argument("--val", default="intent_validation.csv")
ap.add_argument("--test", default="intent_test.csv")
perbandingan = ap.add_mutually_exclusive_group()
perbandingan.add_argument("--compare-v3", action="store_true", help="Bandingkan v2 dan v3 dengan CV per skenario dan validasi.")
perbandingan.add_argument("--compare-v5", action="store_true", help="Bandingkan v4 dan v5 dengan CV per skenario dan validasi.")
ap.add_argument(
    "--maks-tanya", type=float, default=0.20,
    help="Batas porsi pesan yang boleh diminta konfirmasi saat memilih ambang (default 0.20).",
)
a = ap.parse_args()


def baca(nama):
    return pd.read_csv(a.data / nama, encoding="utf-8-sig")


train, val = baca(a.train), baca(a.val)
if a.compare_v3 or a.compare_v5:
    versi_perbandingan = "v5" if a.compare_v5 else "v3"
    if any("group_id" not in data or data["group_id"].isna().any() for data in (train, val)):
        ap.error(f"Data latih dan validasi memerlukan group_id untuk perbandingan {versi_perbandingan}.")
    if not set(train["group_id"]).isdisjoint(val["group_id"]):
        ap.error("Skenario data latih dan validasi harus terpisah.")


@dataclass(frozen=True)
class Konfigurasi:
    normalisasi: Callable[[str], str]
    ngram_kata: tuple[int, int] = (1, 2)
    ngram_karakter: bool = False
    augmentasi: bool = False
    bobot_karakter: float = 1.0
    C: float = 1.0
    sublinear_tf: bool = False


def buat(konfigurasi):
    kata = TfidfVectorizer(
        preprocessor=konfigurasi.normalisasi,
        ngram_range=konfigurasi.ngram_kata,
        sublinear_tf=konfigurasi.sublinear_tf,
    )
    if konfigurasi.ngram_karakter:
        karakter = TfidfVectorizer(
            preprocessor=konfigurasi.normalisasi,
            analyzer="char_wb",
            ngram_range=(2, 5),
            sublinear_tf=konfigurasi.sublinear_tf,
        )
        fitur = FeatureUnion(
            [("kata", kata), ("char", karakter)],
            transformer_weights={"char": konfigurasi.bobot_karakter},
        )
    else:
        fitur = kata
    clf = LogisticRegression(C=konfigurasi.C, max_iter=2000)
    return Pipeline([("tfidf", fitur), ("clf", clf)])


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
    # v3 dan v4 selalu ikut supaya bisa terpilih menjadi model final.
    "v3 + char + augmentasi": Konfigurasi(normalize_text_v3, ngram_karakter=True, augmentasi=True),
    "v4 + char + augmentasi": Konfigurasi(normalize_text_v4, ngram_karakter=True, augmentasi=True),
    # Penyetelan v4: regularisasi (C) dan sublinear_tf.
    "v4 + char + aug + sublinear": Konfigurasi(
        normalize_text_v4, ngram_karakter=True, augmentasi=True, sublinear_tf=True,
    ),
}
for c in (3, 10, 30):
    VARIAN[f"v4 + char + aug (C={c})"] = Konfigurasi(
        normalize_text_v4, ngram_karakter=True, augmentasi=True, C=c,
    )
    VARIAN[f"v4 + char + aug + sublinear (C={c})"] = Konfigurasi(
        normalize_text_v4, ngram_karakter=True, augmentasi=True, C=c, sublinear_tf=True,
    )
    VARIAN[f"v5 + char + aug + sublinear (C={c})"] = Konfigurasi(
        normalize_text_v5, ngram_karakter=True, augmentasi=True, C=c, sublinear_tf=True,
    )

if a.compare_v3:
    VARIAN["v3 + char + augmentasi + token tanya"] = Konfigurasi(
        normalize_text_v3_tanya, ngram_karakter=True, augmentasi=True,
    )
elif a.compare_v5:
    baseline = VARIAN["v4 + char + aug (C=10)"]
    VARIAN = {"v4": baseline, "v5": replace(baseline, normalisasi=normalize_text_v5)}


def macro_f1_grouped_cv(data, konfigurasi, pembagian_cv):
    skor = []
    for pembagian in pembagian_cv:
        prediksi = pd.Series(index=data.index, dtype=object)
        for indeks_latih, indeks_validasi in pembagian:
            model = latih(data.iloc[indeks_latih], konfigurasi)
            prediksi.iloc[indeks_validasi] = model.predict(data.iloc[indeks_validasi]["text"])
        skor.append(f1_score(data["intent"], prediksi, average="macro"))
    return mean(skor)


def kumpulkan_oof(data, konfigurasi, pembagian_cv):
    """Confidence dan ketepatan prediksi out-of-fold dari semua pembagian CV."""
    conf, benar = [], []
    for pembagian in pembagian_cv:
        for indeks_latih, indeks_validasi in pembagian:
            model = latih(data.iloc[indeks_latih], konfigurasi)
            bagian = data.iloc[indeks_validasi]
            proba = model.predict_proba(bagian["text"])
            prediksi = model.classes_[proba.argmax(axis=1)]
            conf.extend(proba.max(axis=1))
            benar.extend(prediksi == bagian["intent"].to_numpy())
    return np.array(conf), np.array(benar, dtype=bool)


def pilih_ambang(conf, benar, maks_tanya):
    """Ambang tertinggi yang menanyakan konfirmasi paling banyak `maks_tanya` dari semua pesan."""
    kandidat = np.round(np.arange(0.40, 0.951, 0.01), 2)
    layak = [t for t in kandidat if (conf < t).mean() <= maks_tanya]
    return float(max(layak)) if layak else float(kandidat[0])


def cetak_tabel_ambang(judul, conf, benar, ambang):
    salah = ~benar
    print(f"\n{judul}")
    print("| Ambang | Pesan yang ditanya | Salah yang tertangkap | Akurasi yang tidak ditanya |")
    print("| ---: | ---: | ---: | ---: |")
    for tau in ambang:
        ditanya = conf < tau
        tertangkap = (ditanya & salah).sum() / salah.sum() if salah.any() else float("nan")
        akurasi = benar[~ditanya].mean() if (~ditanya).any() else float("nan")
        print(f"| {tau:.2f} | {ditanya.mean():.1%} | {tertangkap:.1%} | {akurasi:.1%} |")


def laporkan_prediksi(data, model, prediksi, split):
    proba = model.predict_proba(data["text"]).max(axis=1)
    print(f"\nLaporan per kelas ({split}):")
    print(classification_report(data["intent"], prediksi, digits=3, zero_division=0).rstrip())
    mask = (data["intent"] != prediksi).to_numpy()
    salah = data.loc[mask, ["id", "text", "intent"]].assign(
        prediksi=prediksi[mask], confidence=proba[mask].round(2),
    )
    print(f"\nSalah prediksi  {len(salah)} dari {len(data)}")
    if not salah.empty:
        print("ID | Label asli -> Prediksi | Confidence")
        lebar_pesan = min(get_terminal_size().columns, 80)
        for pesan in salah.itertuples(index=False):
            print(f"\n{pesan.id} | {pesan.intent} -> {pesan.prediksi} | {pesan.confidence:.2f}")
            print(fill(pesan.text, width=lebar_pesan, initial_indent="  ", subsequent_indent="  "))


pembagian_cv = []
n_splits = 5
if "group_id" in train and train.groupby("intent")["group_id"].nunique().min() >= n_splits:
    for seed in (42, 2026, 17):
        splitter = StratifiedGroupKFold(n_splits=n_splits, shuffle=True, random_state=seed)
        pembagian_cv.append(list(splitter.split(train, train["intent"], train["group_id"])))
if (a.compare_v3 or a.compare_v5) and not pembagian_cv:
    ap.error(f"Perbandingan {versi_perbandingan} memerlukan minimal {n_splits} skenario per kelas pada data latih.")

model_kandidat = {}
prediksi_validasi = {}
skor_validasi = {}
skor_cv = {}
for nama, konfigurasi in VARIAN.items():
    kandidat = latih(train, konfigurasi)
    model_kandidat[nama] = kandidat
    prediksi_validasi[nama] = kandidat.predict(val["text"])
    skor_validasi[nama] = f1_score(val["intent"], prediksi_validasi[nama], average="macro")
    if pembagian_cv:
        skor_cv[nama] = macro_f1_grouped_cv(train, konfigurasi, pembagian_cv)


def skor_gabungan(nama):
    """Rata-rata grouped CV dan validasi. Dengan banyak varian, validasi saja terlalu mudah kebetulan."""
    if nama in skor_cv:
        return round((skor_cv[nama] + skor_validasi[nama]) / 2, 6)
    return round(skor_validasi[nama], 6)


terbaik = max(skor_validasi, key=lambda nama: (skor_gabungan(nama), skor_validasi[nama]))

if a.compare_v3:
    print("| Varian | Macro F1 grouped CV | Macro F1 validasi | Recall di_luar_konteks (validasi) |")
    print("| :--- | ---: | ---: | ---: |")
    di_luar_konteks = val["intent"] == "di_luar_konteks"
    for nama, prediksi in prediksi_validasi.items():
        recall = recall_score(di_luar_konteks, prediksi == "di_luar_konteks", zero_division=0)
        print(f"| {nama} | {skor_cv[nama]:.3f} | {skor_validasi[nama]:.3f} | {recall:.3f} |")
    print("\nVarian teratas (rata-rata grouped CV dan validasi):", terbaik)
    laporkan_prediksi(val, model_kandidat[terbaik], prediksi_validasi[terbaik], "validasi")
    sys.exit(0)

if a.compare_v5:
    label_asli = val["intent"].to_numpy()
    kelas_transaksi = ["pemasukan", "pengeluaran"]
    transaksi_asli = np.isin(label_asli, kelas_transaksi)

    print("\nPerbandingan fitur arah uang (C=10)")
    print(f"{'Varian':<6}  {'Macro F1 CV':>11}  {'Macro F1 val':>12}  {'Arah tertukar (val)':>19}")
    for nama, prediksi in prediksi_validasi.items():
        tertukar = transaksi_asli & np.isin(prediksi, kelas_transaksi) & (label_asli != prediksi)
        print(f"{nama:<6}  {skor_cv[nama]:>11.3f}  {skor_validasi[nama]:>12.3f}  {tertukar.sum():>19}")

    for nama, prediksi in prediksi_validasi.items():
        laporkan_prediksi(val, model_kandidat[nama], prediksi, f"validasi {nama}")
    sys.exit(0)

model = latih(pd.concat([train, val], ignore_index=True), VARIAN[terbaik])

test = baca(a.test)
lebar_varian = max(map(len, model_kandidat))
print("\nPerbandingan varian (Macro F1 sebelum latih ulang)")
print(f"{'Varian':<{lebar_varian}}  {'CV grup':>7}  {'Validasi':>8}  {'Uji awal':>8}")
for nama, kandidat in model_kandidat.items():
    cv = f"{skor_cv[nama]:.3f}" if nama in skor_cv else "-"
    skor_uji = f1_score(test["intent"], kandidat.predict(test["text"]), average="macro")
    print(f"{nama:<{lebar_varian}}  {cv:>7}  {skor_validasi[nama]:>8.3f}  {skor_uji:>8.3f}")

print("\nVarian terpilih (rata-rata grouped CV dan validasi):", terbaik)

pred = model.predict(test["text"])
print("\nEvaluasi model final pada data uji")
print(f"Macro F1  {f1_score(test['intent'], pred, average='macro'):.3f}")
laporkan_prediksi(test, model, pred, "uji model final")

# Ambang konfirmasi: jika confidence tertinggi < tau, aplikasi meminta Pak Tommy memastikan intent.
# Ambang ditentukan dari prediksi out-of-fold pada data latih saja, bukan dari data uji.
tau = None
if pembagian_cv:
    conf_oof, benar_oof = kumpulkan_oof(train, VARIAN[terbaik], pembagian_cv)
    tau = pilih_ambang(conf_oof, benar_oof, a.maks_tanya)
    ambang_tampil = sorted({0.50, 0.60, 0.70, tau})
    cetak_tabel_ambang("Ambang konfirmasi pada prediksi out-of-fold (data latih):", conf_oof, benar_oof, ambang_tampil)
    print(f"\nAmbang terpilih: {tau:.2f} (maksimal {a.maks_tanya:.0%} pesan ditanya)")

    conf_uji = model.predict_proba(test["text"]).max(axis=1)
    benar_uji = pred == test["intent"].to_numpy()
    cetak_tabel_ambang("Ambang terpilih pada data uji (hanya untuk dilaporkan):", conf_uji, benar_uji, [tau])
else:
    print("\nAmbang konfirmasi dilewati: data latih tidak punya cukup group_id.")

(ROOT / "models").mkdir(exist_ok=True)
joblib.dump(model, ROOT / "models" / "intent_model.joblib")
(ROOT / "models" / "intent_config.json").write_text(
    json.dumps({"varian": terbaik, "ambang_konfirmasi": tau}, indent=2), encoding="utf-8",
)
print("\nModel tersimpan di models/intent_model.joblib")
print("Konfigurasi tersimpan di models/intent_config.json")
