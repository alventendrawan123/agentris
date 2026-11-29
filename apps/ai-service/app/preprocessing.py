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


_HARI_TANGGAL = r"(?:0?[1-9]|[12]\d|3[01])"
_BULAN_TANGGAL = r"(?:0?[1-9]|1[0-2])"
_TANGGAL_V3 = re.compile(
    rf"\b(?:(?:(?:tgl|tanggal)\s+)?{_HARI_TANGGAL}[/-]{_BULAN_TANGGAL}[/-]20\d{{2}}"
    rf"|(?:tgl|tanggal)\s+{_HARI_TANGGAL})\b(?![.,/:-]\d)"
)
_WAKTU_V3 = re.compile(r"\b(?:jam|pukul)\s+(?:[01]?\d|2[0-3])(?:[.:][0-5]\d)?\b(?![.:]\d)")
_TAHUN_V3 = re.compile(r"\b(?:tahun|thn)\s+20\d{2}\b(?![.,]\d)")
_NOMINAL_DIGIT_V3 = re.compile(r"\b(?:rp\.?\s*)?\d+(?:[.,]\d+)*(?:\s*(?:ribu|juta|rb|jt|k))?\b")
_NOMINAL_HURUF_V3 = re.compile(
    rf"\b(?:rp\.?\s*)?(?:seribu|sejuta|(?:{_KATA_ANGKA}\s+)+(?:ribu|juta|rb|jt|k))\b"
)
_HURUF_BERULANG = re.compile(r"([a-z])\1{2,}")
_SINGKATAN_V3 = {
    "tlg": "tolong", "tolg": "tolong", "tlong": "tolong",
    "ctt": "catat", "catet": "catat", "ctat": "catat",
    "blnja": "belanja", "belnja": "belanja",
    "trf": "transfer", "tf": "transfer", "brp": "berapa",
    "ga": "tidak", "gak": "tidak", "nggak": "tidak", "gk": "tidak",
    "udh": "sudah", "sdh": "sudah", "dgn": "dengan", "yg": "yang", "utk": "untuk",
    "td": "tadi", "bln": "bulan", "rkap": "rekap",
    "pngeluaran": "pengeluaran", "pengluaran": "pengeluaran", "pngluaran": "pengeluaran",
    "pmasukan": "pemasukan", "pemasukn": "pemasukan",
    "bru": "baru", "byr": "bayar", "nti": "nanti",
}
_ORG_LAIN = re.compile(
    r"\b(?:masjid|takmir|dkm|majelis|gereja|vihara|posyandu|osis|bem|ukm|panti|yayasan|"
    r"serikat|teater|komunitas|komite|koperasi|bumdes|arisan|karang taruna|pkk|dasawisma|"
    r"pramuka|gugus|desa|dusun|kelurahan|ormas|perkumpulan|paguyuban|himpunan|ikatan|"
    r"rt|rw|panitia|alumni|reuni)\b"
)
_PECAHAN = re.compile(rf"\b{_KATA_ANGKA}\s+per\s+{_KATA_ANGKA}\b")
_NON_UANG = re.compile(r"\b(?:kalori|persen|penjumlahan|pengurangan|pecahan)\b")
_TANPA_NOMINAL = re.compile(
    r"\b(?:nominal|nomnl|jumlah|angka|harga)\w*\s+(?:\w+\s+){0,2}?(?:belum|nanti|nti|nyusul|menyusul)\b")

def _normalize_text_v3(text: str, token_tanya: bool) -> str:
    text = text.lower()
    text = _TANGGAL_V3.sub(" tanggal ", text)
    text = _WAKTU_V3.sub(" waktu ", text)
    text = _TAHUN_V3.sub(" tahun ", text)
    text = _NOMINAL_HURUF_V3.sub(" nominal ", text)
    text = _NOMINAL_DIGIT_V3.sub(" nominal ", text)
    if token_tanya:
        text = text.replace("?", " tanya ")
    text = _HURUF_BERULANG.sub(r"\1", text)
    tokens = _NON_WORD.sub(" ", text).split()
    return " ".join(_SINGKATAN_V3.get(token, token) for token in tokens)


def normalize_text_v3(text: str) -> str:
    return _normalize_text_v3(text, token_tanya=False)


def normalize_text_v3_tanya(text: str) -> str:
    return _normalize_text_v3(text, token_tanya=True)

def normalize_text_v4(text: str) -> str:
    text = text.lower()
    text = _ORG_LAIN.sub(" organisasilain ", text)
    text = _PECAHAN.sub(" matematika ", text)
    text = _NON_UANG.sub(" matematika ", text)
    text = _TANPA_NOMINAL.sub(" tanpanominal ", text)
    return _normalize_text_v3(text, token_tanya=False)