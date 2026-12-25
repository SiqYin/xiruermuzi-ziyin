[中文](README.md) ｜ [**English**](README.en.md) ｜ [日本語](README.ja.md)

> **Xiru Ermuzi series**: [Pinyin Scheme siqyin-pinyin-xiruermuzi](https://github.com/SiqYin/siqyin-pinyin-xiruermuzi) ｜ **Character Lookup xiruermuzi-ziyin** ｜ [Late-Ming Chinese Pinyin Input Method mingmohanyu-shurufa](https://github.com/SiqYin/mingmohanyu-shurufa)

# Xiru Ermuzi Character Reading Lookup · xiruermuzi-ziyin

> An online lookup for single-character readings in the *Xiru Ermuzi* (西儒耳目資). Each character is shown with **this scheme's pinyin**, **Unt's IPA transcription** and the **original Xiru Ermuzi spelling**, together with fanqie, xiaoyun and she number. The interface is available in Chinese (Taiwan Traditional), English and Japanese; it is chosen automatically from the system language and IP region, and can also be switched at the top right.

- **Live site**: <https://siqyin.github.io/xiruermuzi-ziyin/>
- **Coverage**: 10,453 characters / 14,472 readings (2,984 polyphonic characters)
- **Languages**: 中文（臺灣正體）· English · 日本語
- **Palette**: vermilion `#B03A2E` · paper white `#FCFAF5` · pale blue `#E9F4F9` · gold `#B4924F`, inspired by late-Ming woodblock printing, vermilion seals and pale-blue writing paper
- **Character forms**: simplified, traditional, Hong Kong/Taiwan standard and variant characters are all mapped to the source head characters
- **Data**: *Xiru Ermuzi · Lieyin Yunpu* in osfans/MCPDict; IPA follows UntPhesoca (phesoca), “AWs-343 *Xiru Ermuzi* phonology”

---

## Contents

1. [Features](#s1)
2. [Search rules](#s2)
3. [Result card fields](#s3)
4. [Simplified, traditional and variant mapping](#s4)
5. [Interface language selection](#s5)
6. [Pinyin scheme summary](#s6)
7. [Phonology modal](#s7)
8. [Layout and local preview](#s8)
9. [Rebuilding the data](#s9)
10. [Deployment](#s10)
11. [Acknowledgements](#s11)

---

<a id="s1"></a>

## 1. Features

The site is a purely static single-page application with no backend. It reads only the bundled `data/xiru.json`, `data/variants.json` and `data/i18n.json`, and displays all readings of a character recorded in the *Xiru Ermuzi*.

- **Character lookup**: enter up to 30 Chinese characters; a card is shown for each character, and duplicates are removed.
- **Pinyin reverse lookup**: enter this scheme's spelling (e.g. `si`, `gu`, `chun`) or a spelling with a tone digit (e.g. `si1`, `gu3`) to list the characters with that reading.
- **Polyphonic characters**: readings are sorted by yin-ping, yang-ping, shang, qu and ru.
- **Shareable links**: the query is stored in `?q=…`, so copying the URL reproduces the result.
- **Phonology modal**: five-tone table and key points of the scheme (see section 7).

---

<a id="s2"></a>

## 2. Search rules

| Item | Rule |
|---|---|
| Length limit | Up to 30 Chinese characters per search; duplicates produce one card |
| Punctuation and spaces | Ignored automatically |
| Mixed input | Chinese characters and Latin letters together prompt a separate-search message |
| Simplified/traditional/variants | Input is NFKC-normalised, then looked up in the variant map; unmapped characters are treated as not recorded |
| Pinyin reverse lookup | Variant letters û, î, é may be typed as u, i, e; the tone digit 1–5 is optional |
| Missing characters | The page explicitly says the character is not recorded in the source |

---

<a id="s3"></a>

## 3. Result card fields

Each card shows the source head character on the left and all its readings on the right. Each reading contains:

| Field | Content | Example (西) |
|---|---|---|
| Pinyin | This scheme's spelling; variant letters kept, tone number 1–5 at the end | `si1` |
| IPA | Unt transcription, with the tone value in superscript | `[si⁴⁴]` |
| Original spelling | Source initial letter + final with original tone mark | `sī` |
| Tone | Tone category and pitch value (localised) | Yin-ping 44 |
| Fanqie | Source upper + lower fanqie characters | 色衣切 |
| Xiaoyun | Source final with tone mark | `ī` |
| She | Source rhyme-group number | 3 |
| Half-circle | Full-voiced rising-tone characters marked by a half circle in the source | — |

Tone correspondence:

| Tone | Source mark | Pitch value | Tone number | Example |
|---|---|---|---|---|
| Yin-ping (clear level) | ¯（ā） | 44 | 1 | 西 si1 |
| Yang-ping (muddy level) | ˆ（â） | 21 | 2 | 秦 cin2 |
| Shang (rising) | ˋ（à） | 53 | 3 | 古 gu3 |
| Qu (departing) | ´（á） | 35 | 4 | 大 da4 |
| Ru (entering) | ˘（ă） | 23 | 5 | 八 baq5 |

Entering-tone syllables also take the coda `-q` for the glottal stop [ʔ], e.g. 國 `guéq5`, 月 `yuéq5`, 出 `chûq5`.

---

<a id="s4"></a>

## 4. Simplified, traditional and variant mapping

The source uses many variant characters (e.g. 羣、畱、爲、甎、脣、䘏、賉、擡、臿、廪、亩). `tools/build_data.py` builds a connected-component graph so that any input form maps to the source head characters:

- **OpenCC**: `STCharacters`, `TSCharacters` (simplified ↔ traditional), `HKVariants` (Hong Kong forms), `TWVariants` (Taiwan forms).
- **Unicode Unihan**: `kTraditionalVariant`, `kSimplifiedVariant`, `kZVariant`, `kSemanticVariant`, `kSpecializedSemanticVariant`, etc.
- **Manual links**: a few pairs between the source glyphs and modern standard forms that OpenCC/Unihan do not connect, such as 懸↔縣, 恤↔䘏／賉, 留↔畱, 磚↔甎, 濱↔濵, 鍤↔臿.

Thus simplified 「国」 finds 「國」, 「悬」 finds 「縣」, 「恤」 finds 「䘏／賉」, 「砖」 finds 「甎」, 「群」 finds 「羣」, 「唇」 finds 「脣」 and 「为」 finds 「爲」.

---

<a id="s5"></a>

## 5. Interface language selection

Three languages are supported: **Chinese (Taiwan Traditional)**, **English** and **Japanese**. The order of decision is:

1. URL parameter `?lang=zh|en|ja` forces a language; `?lang=auto` clears the manual choice; `?lang=debug` shows the decision on the page.
2. A manual choice stored in `localStorage` (set by the switcher at the top right).
3. **System language**: any Simplified Chinese, Traditional Chinese or regional variant (`zh`, `zh-CN`, `zh-TW`, `zh-HK`, `zh-MO`, `zh-Hans`, `zh-Hant`, etc.) in `navigator.languages` selects Chinese; `ja` selects Japanese.
4. **IP region** (used only when the system language is neither Chinese nor Japanese): mainland China, Hong Kong, Taiwan and Macau → Chinese; Japan → Japanese; elsewhere → English. The check tries `api.country.is` first and falls back to Cloudflare `cdn-cgi/trace`.
5. If none applies, English is used as the fallback.

---

<a id="s6"></a>

## 6. Pinyin scheme summary

This is the scheme of the sibling repository [siqyin-pinyin-xiruermuzi](https://github.com/SiqYin/siqyin-pinyin-xiruermuzi). The figures below show the scheme at a glance and its spelling rules, followed by the key points:

![Xiru Ermuzi Pinyin Scheme overview](images/scheme-overview.en.png)

![Spelling rules](images/scheme-rules.en.png)

- 21 initials (including the zero initial) and 62 finals (45 open-syllable, 17 entering-tone).
- Five tones, written as digits 1–5 at the end of a syllable; entering-tone syllables also carry `-q`.
- Apical and central vowels: `î` [ɨ] (`în` [ɨn], `îng` [ɨŋ]; `iq` [ɪʔ]), `y` [ɯ], `û` [ʉ]/[ʊ]/[ɵ]; `é` [ɛ] is distinguished from `e` [ə].
- Closed finals: `ui` [uj], `uei` [uj~wəj]; `un` [un], `uen` [un~wən]; source `oei` is written `uei` in the pinyin column.
- Final `ao` is written `au`, `iao` as `iau`, `yao` as `yau` (刀 `dau`, 蕭 `siau`, 腰 `yau`).
- Zero-initial i-medial finals start with `y`, u-medial finals with `w`; `yi` and `wu` are retained; the exception is `yiuq` (玉, 欲), which coexists with `yuq`; `yun`, `yué` etc. are never written `iun`, `iué`. The zero-initial form of `ium` is written `yung`: here the `u` of [juŋ] does not merge with `y` (`yu`) (as with `yiuq`/`yuq`), so it would theoretically be `yiung`, but since `yiung` and `yung` do not contrast, it is abbreviated to `yung`.

For the full tables of initials, finals and phonemes, see the [pinyin scheme repository](https://github.com/SiqYin/siqyin-pinyin-xiruermuzi).

---

<a id="s7"></a>

## 7. Phonology modal

Clicking the “Xiru Ermuzi phonology” bar below the search area opens a modal with:

- Background of the work and an overview of its phonology.
- The five-tone table (source mark, pitch value, tone number, example).
- Key orthographic rules of the scheme.
- Links to the sibling repositories.

Press `Esc`, click the backdrop or use the close button to dismiss it.

---

<a id="s8"></a>

## 8. Layout and local preview

```text
xiruermuzi-ziyin/
├── index.html                 lookup page
├── favicon.ico                browser tab icon (vermilion 明; 16/32 PNG and apple-touch-icon included)
├── assets/
│   ├── style.css              styles (vermilion, white, pale blue)
│   └── app.js                 search, language detection, variants, modal
├── images/                    localized figures (overview, spelling rules)
├── data/
│   ├── xiru.json              characters and readings (10,453 / 14,472)
│   ├── variants.json          variant map, standard and simplified forms
│   └── i18n.json              Chinese / English / Japanese UI strings
├── tools/
│   ├── source.tsv             source table + Unt transcription (1,522 rows)
│   ├── build_data.py          builds xiru.json and variants.json
│   └── make_i18n.py           builds i18n.json
├── README.md                  Chinese (Taiwan Traditional)
├── README.en.md               English
└── README.ja.md               Japanese
```

Local preview (serve over HTTP; `file://` cannot fetch JSON):

```bash
python -m http.server 8000
# open http://localhost:8000/?lang=en
```

---

<a id="s9"></a>

## 9. Rebuilding the data

```bash
python tools/build_data.py   # rebuild data/xiru.json and data/variants.json
python tools/make_i18n.py    # rebuild data/i18n.json
```

On its first run, `build_data.py` downloads the OpenCC dictionaries (`STCharacters`, `TSCharacters`, `HKVariants`, `TWVariants`) and the Unicode Unihan data into `tools/.cache/` (network required); later runs work offline.

---

<a id="s10"></a>

## 10. Deployment

The site is published by GitHub Pages directly from the root of the `main` branch:

<https://siqyin.github.io/xiruermuzi-ziyin/>

---

<a id="s11"></a>

## 11. Acknowledgements

- **Reading data**: the *Xiru Ermuzi · Lieyin Yunpu* table in the osfans/MCPDict project (<https://github.com/osfans/MCPDict>).
- **IPA transcription**: UntPhesoca (phesoca), “AWs-343 *Xiru Ermuzi* phonology” (<https://phesoca.com/aws/343/>).
- **Variant data**: the OpenCC project (<https://github.com/BYVoid/OpenCC>) and the Unicode Unihan database.

We gratefully acknowledge these sources and their authors.

---

## 12. AI-derived readings (characters absent from the source table)

- Compared with the rime-cantonese syllabary: 27,006 Chinese characters have Cantonese readings, of which 17,208 are absent from the Xiru Ermuzi source table (10,453 characters).
- `tools/ai_derived.tsv` provides 20,229 theoretical readings (at least one per character) for these 17,208 characters. They are all marked “AI-derived” and shown with a gold frame in the result cards.
- Derivation order: rime-book positions first (Qieyun Zhengxin / Guangyun / Jiyun) matched to source-table small rhymes; then variant-character mapping; then Cantonese homophones (same jyutping, matching Mandarin and consistent with rime books); finally syllable-level Cantonese correspondence. The original `tools/source.tsv` is untouched.
