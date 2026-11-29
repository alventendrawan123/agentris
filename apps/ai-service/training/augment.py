import random
import pandas as pd

SINGKATAN = {
    "tolong": ["tolg", "tlg", "tlong"], "catat": ["ctt", "catet", "ctat"],
    "sudah": ["udh", "sdh"], "belanja": ["blnja", "belnja"],
    "pengeluaran": ["pngeluaran", "pengluaran", "pngluaran"],
    "pemasukan": ["pmasukan", "pemasukn"], "berapa": ["brp"],
    "dengan": ["dgn"], "yang": ["yg"], "untuk": ["utk", "buat"],
    "tidak": ["ga", "gak", "nggak"], "tadi": ["td"],
}


def _salah_ketik(kata: str, rng: random.Random) -> str:
    if len(kata) < 5:
        return kata
    i = rng.randrange(1, len(kata) - 1)
    op = rng.choice(["hapus", "tukar", "gandakan"])
    if op == "hapus":
        return kata[:i] + kata[i + 1:]
    if op == "tukar":
        return kata[:i] + kata[i + 1] + kata[i] + kata[i + 2:]
    return kata[:i] + kata[i] + kata[i:]


def augment_text(text: str, rng: random.Random) -> str:
    hasil = []
    for w in text.split():
        inti = w.strip(".,!?").lower()
        if inti in SINGKATAN and rng.random() < 0.5:
            hasil.append(rng.choice(SINGKATAN[inti]))
        elif w.isalpha() and rng.random() < 0.15:
            hasil.append(_salah_ketik(w, rng))
        else:
            hasil.append(w)
    return " ".join(hasil)


def augment_df(df: pd.DataFrame, copies: int = 2, seed: int = 42) -> pd.DataFrame:
    rng = random.Random(seed)
    baru = []
    for _, r in df.iterrows():
        for _ in range(copies):
            t = augment_text(r["text"], rng)
            if t != r["text"]:
                baru.append({"text": t, "intent": r["intent"]})
    return pd.concat([df[["text", "intent"]], pd.DataFrame(baru)], ignore_index=True)