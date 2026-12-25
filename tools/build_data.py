#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""从 tools/source.tsv（《西儒耳目資·列音韻譜》＋ Unt 轉寫）建立查詢站資料。

輸出：
  data/xiru.json      字頭與讀音（拼音、IPA、西儒原書注音、反切、攝號）
  data/variants.json  簡體、繁體、香港／臺灣字形、異體字 → 字表字頭 對映

用法（在倉庫根目錄）：python tools/build_data.py
首次執行會下載 OpenCC 字典與 Unihan 異體資料到 tools/.cache/（需網路）。
"""
import csv
import io
import json
import os
import re
import sys
import tempfile
import unicodedata
import urllib.request
import zipfile
from collections import defaultdict, deque
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "tools" / "source.tsv"
CACHE = ROOT / "tools" / ".cache"
OUT = ROOT / "data"

TONES = "\u0304\u0302\u0300\u0301\u0306"
TONE_NUM = {"\u0304": 1, "\u0302": 2, "\u0300": 3, "\u0301": 4, "\u0306": 5}
SUP = str.maketrans("0123456789", "⁰¹²³⁴⁵⁶⁷⁸⁹")

INIT_PY = {
    "p": "b", "p͑": "p", "t": "d", "t͑": "t", "k": "g", "k͑": "k",
    "m": "m", "n": "n", "g": "ng", "c̹": "z", "c̹͑": "c", "ch": "zh", "c͑h": "ch",
    "f": "f", "v": "v", "s": "s", "x": "sh", "h": "h", "l": "l", "j": "r", "Ø": "",
}
R_INIT = {"ch", "c͑h", "x", "j"}


def strip_tone(f):
    return "".join(c for c in f if c not in TONES)


def tone_number(f):
    for m, n in TONE_NUM.items():
        if m in f:
            return n
    return 0


_OPEN = {
    "a": "a", "ai": "ai", "am": "ang", "an": "an", "ao": "au",
    "e": "é", "eam": "iang", "eao": "iau", "em": "eng", "eu": "eu",
    "ia": "ia", "iai": "iai", "iam": "iang", "iao": "iau", "ie": "ié",
    "ieu": "ieu", "iue": "yué", "iuen": "yuén", "ium": "iung", "iun": "yun", "iụ": "yu",
    "o": "o", "oa": "ua", "oai": "uai", "oam": "uang",
    "oei": "uei", "oen": "uen",
    "u": "u", "ua": "ua", "uai": "uai", "uam": "uang", "uan": "uan",
    "uei": "uei", "uem": "ueng", "ui": "ui", "um": "ung",
    "uo": "uo", "uon": "uon", "u̇": "y", "ụ": "û",
}
_ENTER = {
    "a": "aq", "e": "éq", "ė": "eq", "ia": "iaq", "ie": "iéq", "iė": "iq",
    "io": "ioq", "iȯ": "iuq", "iue": "yuéq", "iụ": "yuq", "o": "oq", "oa": "uaq",
    "ȯ": "uq", "ua": "uaq", "ue": "uéq", "uo": "uoq",
}
_ZERO_OPEN = {
    "i": "yi", "ia": "ya", "iai": "yai", "iam": "yang", "iao": "yau", "ie": "yé",
    "ien": "yén", "ieu": "yeu", "im": "ying", "in": "yin", "iuen": "yuén",
    "ium": "yung", "iun": "yun", "iụ": "yu", "o": "o", "u": "wu", "ua": "wa",
    "uai": "wai", "uam": "wang", "uan": "wan", "uei": "wei", "uen": "wen",
    "ui": "wei", "ul": "yl", "um": "wung", "uo": "wo", "uon": "won",
}
_ZERO_ENTER = {
    "ia": "yaq", "ie": "yéq", "iė": "yiq", "io": "yoq", "iȯ": "yiuq",
    "iue": "yuéq", "iụ": "yuq", "o": "oq", "ua": "waq", "uo": "woq", "uȯ": "wuq",
}


def pinyin_syllable(init, final):
    """西表聲母字母＋小韻 → (本方案拼音，去調號數字)。"""
    b = strip_tone(final)
    ru = "\u0306" in final
    tone = tone_number(final)
    if init == "Ø":
        name = _ZERO_ENTER.get(b) if ru else _ZERO_OPEN.get(b)
        if name is None:
            raise KeyError(("zero", b, ru))
        return name, tone
    r = init in R_INIT
    ip = INIT_PY[init]
    if ru:
        if b in _ENTER:
            pf = _ENTER[b]
        elif b == "oe":
            pf = "uéq" if init == "h" else "ueq"
        elif b == "u":
            pf = "uq"
        elif b == "u̇":
            pf = "ueq"
        elif b == "uȯ":
            pf = "uéq" if init == "k" else "uq"
        elif b == "ụ":
            pf = "yuq" if init == "s" else "ûq"
        else:
            raise KeyError(("enter", b, init))
    else:
        if b in _OPEN:
            pf = _OPEN[b]
        elif b == "en":
            pf = "én" if r else ("uen" if init == "v" else "en")
        elif b == "i":
            pf = "î" if r else "i"
        elif b == "ien":
            pf = "én" if r else "ién"
        elif b == "im":
            pf = "îng" if r else "ing"
        elif b == "in":
            pf = "în" if r else "in"
        elif b == "oan":
            pf = "uén" if init == "x" else "uan"
        elif b == "uen":
            pf = "uén" if r else "uen"
        elif b == "un":
            pf = "ûn" if r else "un"
        else:
            raise KeyError(("open", b, init))
    return ip + pf, tone


def display_py(py, tone):
    """歌词/歌曲用拼音展示：变体字母保留、加调号数字，如 chûn2、si1。"""
    return f"{py}{tone}" if tone else py


def ipa_display(ipa_init, ipa_final, val):
    return f"{ipa_init}{ipa_final}{val.translate(SUP)}"


# ───────────────────────── 異體字資料 ─────────────────────────

def fetch(url, path):
    if path.exists() and path.stat().st_size > 0:
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    print("下載", url)
    urllib.request.urlretrieve(url, path)


def load_opencc(path):
    table = {}
    for line in path.read_text(encoding="utf-8").splitlines():
        if not line or line.startswith("#"):
            continue
        parts = line.split("\t")
        if len(parts) != 2:
            continue
        key, values = parts[0].strip(), parts[1].split()
        if len(key) == 1:
            table.setdefault(key, set()).update(v for v in values if len(v) == 1)
    return table


def prepare_caches():
    base = "https://raw.githubusercontent.com/BYVoid/OpenCC/master/data/dictionary/"
    for name in ("STCharacters.txt", "TSCharacters.txt", "HKVariants.txt", "TWVariants.txt"):
        fetch(base + name, CACHE / name)
    uz = CACHE / "Unihan.zip"
    fetch("https://www.unicode.org/Public/UCD/latest/ucd/Unihan.zip", uz)
    if not (CACHE / "Unihan_Variants.txt").exists():
        with zipfile.ZipFile(uz) as z:
            (CACHE / "Unihan_Variants.txt").write_bytes(z.read("Unihan_Variants.txt"))


def build_variants(chars):
    prepare_caches()
    st = load_opencc(CACHE / "STCharacters.txt")
    ts = load_opencc(CACHE / "TSCharacters.txt")
    hk = load_opencc(CACHE / "HKVariants.txt")
    tw = load_opencc(CACHE / "TWVariants.txt")
    graph = defaultdict(set)

    def link(a, b):
        if a != b and a and b:
            graph[a].add(b)
            graph[b].add(a)

    for table in (st, ts, hk, tw):
        for k, vs in table.items():
            for v in vs:
                link(k, v)

    fields = {"kSemanticVariant", "kZVariant", "kTraditionalVariant",
              "kSimplifiedVariant", "kSpecializedSemanticVariant"}
    for line in (CACHE / "Unihan_Variants.txt").read_text(encoding="utf-8").splitlines():
        if not line or line.startswith("#"):
            continue
        p = line.split("\t")
        if len(p) < 3 or p[1] not in fields:
            continue
        a = chr(int(p[0][2:], 16))
        for m in re.finditer(r"U\+([0-9A-Fa-f]{4,6})", p[2]):
            link(a, chr(int(m.group(1), 16)))

    # 西表實際用字與現代規範字形間、OpenCC／Unihan 未連上的幾組
    for a, b in [("懸", "縣"), ("恤", "䘏"), ("恤", "賉"), ("䘏", "賉"),
                 ("留", "畱"), ("磚", "甎"), ("濱", "濵"), ("鍤", "臿")]:
        link(a, b)

    # 只保留能走到字表字頭的連通分量
    comp_of = {}
    candidates = set(graph.keys())
    for c in chars:
        candidates.add(c)
    for c in candidates:
        if c in comp_of:
            continue
        seen = {c}
        q = deque([c])
        while q:
            x = q.popleft()
            for y in graph.get(x, ()):
                if y not in seen:
                    seen.add(y)
                    q.append(y)
        hits = seen & chars
        if not hits:
            continue
        for x in seen:
            comp_of[x] = hits

    mapping = {}
    for x, hits in comp_of.items():
        ordered = sorted(hits, key=lambda h: (h != x, h))
        mapping[x] = ordered
    for c in chars:
        mapping.setdefault(c, [c])

    # 規範字形：臺灣標準（TWVariants）、簡體（TSCharacters）
    std = {}
    simp = {}
    for c in chars:
        twv = tw.get(c)
        s = sorted(twv)[0] if twv else c
        if s != c:
            std[c] = s
        sv = ts.get(c)
        si = sorted(sv)[0] if sv else c
        if si != c and si != std.get(c):
            simp[c] = si
    return mapping, std, simp


# ───────────────────────── 主資料 ─────────────────────────

def is_han(ch):
    o = ord(ch)
    return (0x3400 <= o <= 0x4DBF or 0x4E00 <= o <= 0x9FFF or 0xF900 <= o <= 0xFAFF
            or 0x20000 <= o <= 0x2A6DF or 0x2A700 <= o <= 0x2EBEF
            or 0x30000 <= o <= 0x3134F or 0x2F800 <= o <= 0x2FA1F)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    raw = SRC.read_text(encoding="utf-8-sig").splitlines()
    reader = csv.reader(raw, delimiter="\t")
    header = next(reader)
    assert header[0] == "攝號" and header[5] == "汉字", header
    readings = defaultdict(list)
    seen = defaultdict(set)

    for row in reader:
        if len(row) < 12:
            continue
        she, ts_init, ts_final, fan_up, fan_down = row[0], row[1], row[2], row[3], row[4]
        c6 = row[5] if len(row) > 5 else ""
        c7 = row[6] if len(row) > 6 else ""
        chars = c6 + c7
        if not chars.strip():
            continue
        ipa_init, ipa_final, tone_name, val = row[7], row[8], row[9], row[10]
        try:
            py, tone = pinyin_syllable(ts_init, ts_final)
        except KeyError as e:
            print("轉換失敗", e, row[:3], file=sys.stderr)
            continue
        xiru = ("" if ts_init == "Ø" else ts_init) + ts_final
        ipa_full = ipa_init + ipa_final
        fanqie = (fan_up + fan_down + "切") if fan_up else ""
        base = {
            "pinyin": py,
            "tone": tone,
            "xiru": xiru,
            "ipa": unicodedata.normalize("NFC", ipa_full),
            "ipa_sup": ipa_display(ipa_init, ipa_final, val),
            "value": val,
            "initial": ts_init,
            "final": ts_final,
            "fanqie": fanqie,
            "she": she,
            "half": False,
        }
        # 去重鍵：拼音＋聲調＋IPA 相同視為同一讀音
        for ch in chars:
            if not is_han(ch):
                continue
            key = (py, tone, ipa_full, ts_init, ts_final)
            if key in seen[ch]:
                continue
            seen[ch].add(key)
            readings[ch].append(dict(base, half=(ch in c7 and ch not in c6)))

    # 載入全庫讀音優先級表（若存在）：按 Tier 1 存古 -> 創新 -> T2 -> T3 -> T4 排序，絕不刪除任何讀音
    pri_map = {}  # (src, ch, py, tone) -> (tier, priority)
    pri_path = ROOT.parent / "mingmohanyu-shurufa" / "tools" / "reading_priority.tsv"
    if pri_path.exists():
        for pr in csv.DictReader(pri_path.read_text(encoding="utf-8").splitlines(), delimiter="\t"):
            key = (pr["來源"], pr["漢字"], pr["拼音"], int(pr["聲調"]))
            val = (int(pr["層級"]), int(pr["優先分"]))
            old = pri_map.get(key)
            if old is None or val[0] < old[0] or (val[0] == old[0] and val[1] > old[1]):
                pri_map[key] = val

    def reading_sort_key(src_tag, ch, r):
        t, p = pri_map.get((src_tag, ch, r["pinyin"], r["tone"]), (2, 3000))
        return (t, -p, tone_rank.get(r["tone"], 9), r["pinyin"], r["xiru"])

    records = []
    tone_rank = {1: 1, 2: 2, 3: 3, 4: 4, 5: 5}
    for ch in sorted(readings, key=lambda x: ord(x)):
        items = readings[ch]
        # 同一字、同拼音、同聲調、同 IPA 但原書拼法不同（如 ue/uȯ）：只留優先級最高者
        dedup, seen2 = [], set()
        for it in sorted(items, key=lambda r: reading_sort_key("ORIG", ch, r)):
            k = (it["pinyin"], it["tone"], it["ipa"])
            if k in seen2:
                continue
            seen2.add(k)
            dedup.append(it)
        records.append({"character": ch, "readings": dedup})

    # AI 推導讀音（原表未收、由韻書與粵音折合）：不覆蓋原表，獨立標記 derived
    ai_path = ROOT / "tools" / "ai_derived.tsv"
    if ai_path.exists():
        ai_readings = defaultdict(list)
        ai_seen = set()
        for r in csv.DictReader(ai_path.read_text(encoding="utf-8").splitlines(), delimiter="\t"):
            ch = r["字"]
            if ch in readings:
                continue
            key = (r["拼音"], r["调"], unicodedata.normalize("NFC", r["IPA"]))
            if (ch, key) in ai_seen:
                continue
            ai_seen.add((ch, key))
            ai_readings[ch].append({
                "pinyin": r["拼音"], "tone": int(r["调"]), "xiru": r["西儒"],
                "ipa": unicodedata.normalize("NFC", r["IPA"]), "ipa_sup": r["IPA_sup"],
                "value": r["调值"], "initial": r["声母"], "final": r["韵母"],
                "fanqie": r["反切"], "she": r["摄号"], "half": r["半圈"] == "是",
                "derived": True, "src": r["来源"], "note": r["备注"], "pos": r["中古地位"],
            })
        ai_chars = 0
        for ch in sorted(ai_readings, key=ord):
            items = sorted(ai_readings[ch], key=lambda r: reading_sort_key("AI", ch, r))
            records.append({"character": ch, "readings": items})
            ai_chars += 1
        print(f"AI 推導字頭 {ai_chars}、讀音 {sum(len(v) for v in ai_readings.values())}")
        records.sort(key=lambda r: ord(r["character"]))

    print(f"字頭 {len(records)}、讀音 {sum(len(r['readings']) for r in records)}")
    all_chars = {r["character"] for r in records}
    mapping, std, simp = build_variants(all_chars)
    print(f"異體對映 {len(mapping)} 個字、規範字形 std {len(std)}、simp {len(simp)}")

    (OUT / "xiru.json").write_text(
        json.dumps(records, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    (OUT / "variants.json").write_text(
        json.dumps({"map": mapping, "std": std, "simp": simp}, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8")
    print("已寫入 data/xiru.json、data/variants.json")


if __name__ == "__main__":
    main()
