[中文](README.md) ｜ [English](README.en.md) ｜ [**日本語**](README.ja.md)

> **西儒耳目資シリーズ**：[拼音方案 siqyin-pinyin-xiruermuzi](https://github.com/SiqYin/siqyin-pinyin-xiruermuzi) ｜ **字音検索 xiruermuzi-ziyin** ｜ [明末漢語拼音入力方式 mingmohanyu-shurufa](https://github.com/SiqYin/mingmohanyu-shurufa)

# 西儒耳目資 字音検索 · xiruermuzi-ziyin

> 『西儒耳目資』の単字字音をオンラインで検索するサイトです。各字について**本方案の拼音**、**Unt 転写の国際音標**、**西儒原書の注音**を並べ、反切・小韻・摂号も併記します。表示言語は中文（台湾正体）・English・日本語の三つで、システム言語と IP 地域から自動判定し、右上で手動切替もできます。

- **オンライン**：<https://siqyin.github.io/xiruermuzi-ziyin/>
- **収録規模**：字頭 10,453 字／字音 14,472 項目（多音字 2,984 字）
- **表示言語**：中文（臺灣正體）・English・日本語
- **配色**：朱紅 `#B03A2E`・素白 `#FCFAF5`・淡青 `#E9F4F9`・金 `#B4924F`。明末刻本の朱印・月白・箋紙をイメージしています
- **字形対応**：簡体字・繁体字・香港／台湾標準字形・異体字をすべて西表の字頭へ対映
- **字音データ**：osfans/MCPDict『西儒耳目資·列音韻譜』。音標は UntPhesoca（phesoca）「AWs-343『西儒耳目資』音系」による転写

---

## 目次

1. [機能](#s1)
2. [検索規則](#s2)
3. [結果カードの項目](#s3)
4. [簡繁・異体字の対映](#s4)
5. [表示言語の判定](#s5)
6. [拼音方案の概要](#s6)
7. [音系モーダル](#s7)
8. [構成とローカル確認](#s8)
9. [データの再生成](#s9)
10. [公開](#s10)
11. [謝辞](#s11)

---

<a id="s1"></a>

## 1. 機能

当サイトはバックエンドを持たない純粋な静的単一ページで、同梱の `data/xiru.json`・`data/variants.json`・`data/i18n.json` のみを読み込みます。

- **単字検索**：一度に最大 30 字の漢字を入力し、字ごとにカードを表示（重複字は除く）。
- **拼音逆引き**：本方案の拼音（`si`・`gu`・`chun` など）または声調数字付き（`si1`・`gu3` など）で、その音節の字を一覧。
- **多音字**：陰平・陽平・上声・去声・入声の順に並べます。
- **共有リンク**：検索語を `?q=…` に書き込むので、URL をコピーすれば同じ結果を再現できます。
- **音系モーダル**：五声調の表と方案の要点を表示（第 7 節）。

---

<a id="s2"></a>

## 2. 検索規則

| 項目 | 規則 |
|---|---|
| 字数制限 | 一度に最大 30 字。重複字は 1 枚のカードのみ |
| 句読点・空白 | 自動的に無視 |
| 混在入力 | 漢字とラテン文字が混在する場合は分けて検索するよう案内 |
| 簡繁・異体字 | Unicode NFKC で正規化した後、異体字表で対映。未対映は未収録として扱う |
| 拼音逆引き | 変体字母 û・î・é は本体字母 u・i・e で入力可能。声調数字 1–5 は任意 |
| 未収録字 | 「『西儒耳目資』未収録」と明示 |

---

<a id="s3"></a>

## 3. 結果カードの項目

カード左側に西表の字頭、右側に全読音を表示します。各読音には次を含みます。

| 項目 | 内容 | 例（西） |
|---|---|---|
| 拼音 | 本方案の表記。変体字母を残し、声調は末尾の数字 1–5 | `si1` |
| 国際音標 | Unt 転写の音標。右上は調値 | `[si⁴⁴]` |
| 西儒原書注音 | 原書の声母字母＋小韻（原調号つき） | `sī` |
| 声調 | 調類と調値（表示言語に合わせる） | 陰平 44 |
| 反切 | 原書の反切上字＋下字 | 色衣切 |
| 小韻 | 原書の小韻（声調記号つき） | `ī` |
| 摂号 | 原書の摂号 | 3 |
| 半圏字 | 原書で半圏を付した全濁上声字 | — |

声調の対応：

| 声調 | 原書の調号 | 調値 | 声調番号 | 例 |
|---|---|---|---|---|
| 陰平（清平） | ¯（ā） | 44 | 1 | 西 si1 |
| 陽平（濁平） | ˆ（â） | 21 | 2 | 秦 cin2 |
| 上声 | ˋ（à） | 53 | 3 | 古 gu3 |
| 去声 | ´（á） | 35 | 4 | 大 da4 |
| 入声 | ˘（ă） | 23 | 5 | 八 baq5 |

入声はさらに韻尾 `-q` で声門閉鎖音 [ʔ] を表します（國 `guéq5`・月 `yuéq5`・出 `chûq5`）。

---

<a id="s4"></a>

## 4. 簡繁・異体字の対映

原表には「羣・畱・爲・甎・脣・䘏・賉・擡・臿・廪・亩」など異体字が多く含まれます。`tools/build_data.py` は異体字の連結グラフを作り、どの入力字形からでも西表の字頭へ対映します。

- **OpenCC**：`STCharacters`・`TSCharacters`（簡繁双方向）、`HKVariants`（香港字形）、`TWVariants`（台湾字形）。
- **Unicode Unihan**：`kTraditionalVariant`・`kSimplifiedVariant`・`kZVariant`・`kSemanticVariant`・`kSpecializedSemanticVariant` など。
- **手動補完**：OpenCC／Unihan が結ばない少数の組（懸↔縣、恤↔䘏／賉、留↔畱、磚↔甎、濱↔濵、鍤↔臿）。

これにより簡体字「国」は「國」、「悬」は「縣」、「恤」は「䘏／賉」、「砖」は「甎」、「群」は「羣」、「唇」は「脣」、「为」は「爲」に対映します。

---

<a id="s5"></a>

## 5. 表示言語の判定

**中文（台湾正体）**・**English**・**日本語**の三言語に対応しています。判定順は次のとおりです。

1. URL パラメータ `?lang=zh|en|ja` で強制指定。`?lang=auto` は手動設定を消去、`?lang=debug` は判定過程を表示。
2. `localStorage` に保存された手動選択（右上の切替）。
3. **システム言語**：`navigator.languages` に簡体中国語・繁体中国語および各地の変種（`zh`・`zh-CN`・`zh-TW`・`zh-HK`・`zh-MO`・`zh-Hans`・`zh-Hant` など）があれば中文、`ja` なら日本語。
4. **IP 地域**（システム言語が中文・日本語でない場合のみ）：中国大陸・香港・台湾・マカオ → 中文、日本 → 日本語、その他 → English。`api.country.is` を試し、失敗時は Cloudflare `cdn-cgi/trace` を使用。
5. いずれも判定できなければ English をフォールバックとします。

---

<a id="s6"></a>

## 6. 拼音方案の概要

本サイトの拼音は系列リポジトリ [siqyin-pinyin-xiruermuzi](https://github.com/SiqYin/siqyin-pinyin-xiruermuzi) の方案です。下図は方案の概要と表記規則の例図です。

![西儒耳目資拼音方案の概要](images/scheme-overview.ja.png)

![表記規則](images/scheme-rules.ja.png)

- 声母 21（ゼロ声母を含む）、韻母 62（舒声 45・入声 17）。
- 声調は数字 1–5 を音節末に付し、入声は韻尾 `-q` を伴う。
- 舌尖・央母音：`î` [ɨ]（`în` [ɨn]、`îng` [ɨŋ]；`iq` [ɪʔ]）、`y` [ɯ]、`û` [ʉ]/[ʊ]/[ɵ]；`é` [ɛ] と `e` [ə] を区別。
- 合口韻：`ui` [uj]、`uei` [uj~wəj]、`un` [un]、`uen` [un~wən]。原書の `oei` は拼音列で `uei` と書く。
- 韻母 `ao` は `au`、`iao` は `iau`、`yao` は `yau`（刀 `dau`・蕭 `siau`・腰 `yau`）。
- ゼロ声母の斉歯韻は `y`、合口韻は `w` で始める。`yi`・`wu` は保持し、例外は `yiuq`（玉・欲、`yuq` と並存）。`yun`・`yué` などは `iun`・`iué` と書かない。`ium` のゼロ声母形は `yung` と書きます：ここでは [juŋ] の `u` が `y`（`yu`）と混同されない（`yiuq`／`yuq` と同様）ため、理論上は `yiung` となりますが、`yiung`／`yung` は対立しないので `yung` と簡略化します。

声母・韻母・音素の完全な対応表は[拼音方案リポジトリ](https://github.com/SiqYin/siqyin-pinyin-xiruermuzi)を参照してください。

---

<a id="s7"></a>

## 7. 音系モーダル

検索欄の下にある「西儒耳目資の音系」バーを押すと、モーダルが開き、次を表示します。

- 文献の背景と音系の概要。
- 五声調の対応表（原書の調号・調値・声調番号・例）。
- 拼音方案の主な表記規則。
- 系列リポジトリへのリンク。

`Esc`、背景クリック、または右上の閉じるボタンで閉じます。

---

<a id="s8"></a>

## 8. 構成とローカル確認

```text
xiruermuzi-ziyin/
├── index.html                 検索ページ
├── favicon.ico                タブ用アイコン（朱紅の「明」、16/32 PNG と apple-touch-icon 付き）
├── assets/
│   ├── style.css              スタイル（朱紅・白・淡青）
│   └── app.js                 検索・言語判定・異体字・モーダル
├── images/                    三言語の例図（概要、表記規則）
├── data/
│   ├── xiru.json              字頭と読音（10,453 字／14,472 項目）
│   ├── variants.json          異体字対映・規範字形・簡体字
│   └── i18n.json              中文／English／日本語の画面文言
├── tools/
│   ├── source.tsv             西表＋Unt 転写の元データ（1522 行）
│   ├── build_data.py          xiru.json・variants.json を生成
│   └── make_i18n.py           i18n.json を生成
├── README.md                  中文（台湾正体）
├── README.en.md               English
└── README.ja.md               日本語
```

ローカル確認（HTTP サーバ経由で開いてください。`file://` では JSON を読めません）：

```bash
python -m http.server 8000
# ブラウザで http://localhost:8000/?lang=ja
```

---

<a id="s9"></a>

## 9. データの再生成

```bash
python tools/build_data.py   # data/xiru.json と data/variants.json を再生成
python tools/make_i18n.py    # data/i18n.json を再生成
```

`build_data.py` の初回実行時は OpenCC 辞書（`STCharacters`・`TSCharacters`・`HKVariants`・`TWVariants`）と Unicode Unihan データを `tools/.cache/` にダウンロードします（ネットワークが必要）。以降はオフラインでも再生成できます。

---

<a id="s10"></a>

## 10. 公開

GitHub Pages により `main` ブランチのルートから直接公開しています。

<https://siqyin.github.io/xiruermuzi-ziyin/>

---

<a id="s11"></a>

## 11. 謝辞

- **字音データ**：osfans/MCPDict プロジェクト所収の『西儒耳目資·列音韻譜』データ表（<https://github.com/osfans/MCPDict>）。
- **音標転写**：UntPhesoca（phesoca）「AWs-343『西儒耳目資』音系」（<https://phesoca.com/aws/343/>）。
- **異体字データ**：OpenCC プロジェクト（<https://github.com/BYVoid/OpenCC>）および Unicode Unihan データベース。

以上の資料と著者に深く感謝いたします。

---

## 12. AI 推定読音（原表未収録の字）

- 粤拼字庫（rime-cantonese）では 27,006 字に粤語拼音があり、そのうち 17,208 字は『西儒耳目資』原表（10,453 字）に未収録です。
- `tools/ai_derived.tsv` はこれら 17,208 字について 25,433 条の理論読音（各字 1 読音以上）を収録し、すべて「AI推定」と標示して、結果カードでは金色の枠線で表示します。
- 導出順序：韻書（『切韻正心』『広韻』『集韻』）の小韻を原表字音に対応づけ、次に異体字対応、粤語同音字（同一粤拼・官話音一致・韻書と整合するものを優先）、最後に粤拼音節対応で導出します。原表 `tools/source.tsv` は変更していません。
