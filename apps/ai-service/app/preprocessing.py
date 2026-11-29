import re

# Satu fungsi ini dipakai saat training DAN saat API berjalan,
# supaya pipeline teksnya identik.
_NOMINAL = re.compile(r"\b\d+(?:[.,]\d+)*\s*(?:rb|ribu|k|jt|juta)?\b")
_NON_WORD = re.compile(r"[^a-z\s]")
_SPACES = re.compile(r"\s+")


def normalize_text(text: str) -> str:
    text = text.lower().strip()
    text = _NOMINAL.sub(" nominal ", text)  # "20rb", "17.000", "15k" -> "nominal"
    text = _NON_WORD.sub(" ", text)
    return _SPACES.sub(" ", text).strip()

# angka dalam huruf ("tujuh puluh dua ribu") dianggap nominal ---
_KATA_ANGKA = r"(?:satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|sebelas|seratus|belas|puluh|ratus)"
_HURUF = re.compile(rf"\b(?:{_KATA_ANGKA}\s+)+(?:ribu|juta)\b")


def normalize_text_v2(text: str) -> str:
    text = _HURUF.sub(" nominal ", text.lower())
    return normalize_text(text)