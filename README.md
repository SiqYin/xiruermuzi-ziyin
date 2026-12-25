[**中文**](README.md) ｜ [English](README.en.md) ｜ [日本語](README.ja.md)

> **西儒耳目資系列**：[拼音方案 siqyin-pinyin-xiruermuzi](https://github.com/SiqYin/siqyin-pinyin-xiruermuzi) ｜ **字音查詢 xiruermuzi-ziyin** ｜ [明末漢語拼音輸入法 mingmohanyu-shurufa](https://github.com/SiqYin/mingmohanyu-shurufa)

# 西儒耳目資字音查詢 · xiruermuzi-ziyin

> 《西儒耳目資》單字字音線上查詢：每一字並列**本方案拼音**、**Unt 轉寫國際音標**與**西儒原書注音**，另附反切、小韻與攝號。介面備有中文（臺灣正體）、English、日本語三版，依系統語言與 IP 地區自動判定，亦可於右上角手動切換。

- **線上查詢**：<https://siqyin.github.io/xiruermuzi-ziyin/>
- **收字規模**：字頭 10,453 字 ／ 字音 14,472 條（多音字 2,984 字）
- **介面語言**：中文（臺灣正體）· English · 日本語
- **頁面配色**：朱紅 `#B03A2E` · 素白 `#FCFAF5` · 淡青 `#E9F4F9` · 金 `#B4924F`，取明末刻本文獻之朱印、月白與箋紙意象
- **相容字形**：簡體字、繁體字、香港／臺灣標準字形、異體字均自動對映至西表字頭
- **字音資料**：osfans/MCPDict《西儒耳目資·列音韻譜》；音標依 UntPhesoca（phesoca）〈AWs-343《西儒耳目資》音系〉轉寫

---

## 目錄

1. [線上功能](#s1)
2. [查詢規則](#s2)
3. [結果卡片欄位](#s3)
4. [簡繁與異體字對映](#s4)
5. [介面語言判定](#s5)
6. [拼音方案摘要](#s6)
7. [音系浮窗](#s7)
8. [目錄結構與本機預覽](#s8)
9. [重新建立資料](#s9)
10. [部署](#s10)
11. [致謝](#s11)

---

<a id="s1"></a>

## 一、線上功能

本站為純靜態單頁網站，無後端服務。載入後僅讀取隨站部署的 `data/xiru.json`、`data/variants.json`、`data/i18n.json`，即可查詢單字在《西儒耳目資》中的全部讀音。

- **單字查詢**：輸入一至三十個漢字，逐字列出讀音卡片；重複字自動去重。
- **拼音反查**：輸入本方案拼音（如 `si`、`gu`、`chun`）或帶調號數字之拼音（如 `si1`、`gu3`），列出該音節所轄字頭。
- **多音字**：依陰平、陽平、上聲、去聲、入聲之序排列。
- **連結分享**：查詢內容寫入網址 `?q=…`，複製連結即可重現查詢結果。
- **音系浮窗**：可查看五聲調表與方案要點（見第七節）。

---

<a id="s2"></a>

## 二、查詢規則

| 項目 | 規則說明 |
|---|---|
| 字數限制 | 單次最多查 30 個漢字，重複字僅列一張卡片 |
| 標點與空白 | 自動忽略空白及中英文標點 |
| 混排輸入 | 同時含漢字與拉丁字母時提示分開查詢 |
| 簡繁異體 | 輸入字先經 Unicode NFKC 正規化，再查異體字表；無法對映者視為詞表未收 |
| 拼音反查 | 變體字母 û、î、é 可以本體字母 u、i、e 輸入；調號數字 1–5 可加可不加 |
| 未收字 | 明確顯示「《西儒耳目資》未收此字」，不靜默跳過 |

---

<a id="s3"></a>

## 三、結果卡片欄位

每張卡片左側為西表字頭，右側為全部讀音。每一讀音包含：

| 欄位 | 內容 | 示例（西） |
|---|---|---|
| 拼音 | 本方案拼寫；變體字母保留，聲調以數字 1–5 標於末尾 | `si1` |
| 國際音標 | Unt 轉寫之音標，右上角為調值 | `[si⁴⁴]` |
| 西儒原書注音 | 原書聲母字母＋小韻（保留原調號） | `sī` |
| 聲調 | 調類與調值（隨介面語言顯示） | 陰平 44 |
| 反切 | 原書反切上字＋下字 | 色衣切 |
| 小韻 | 原書小韻（韻母帶調號） | `ī` |
| 攝號 | 原書攝號 | 3 |
| 半圈字 | 原書以半圈標記之全濁上聲字 | — |

聲調對照如下：

| 調類 | 原書調號 | 調值 | 標調數字 | 例 |
|---|---|---|---|---|
| 陰平（清平） | ¯（ā） | 44 | 1 | 西 si1 |
| 陽平（濁平） | ˆ（â） | 21 | 2 | 秦 cin2 |
| 上聲 | ˋ（à） | 53 | 3 | 古 gu3 |
| 去聲 | ´（á） | 35 | 4 | 大 da4 |
| 入聲 | ˘（ă） | 23 | 5 | 八 baq5 |

入聲另以韻尾 `-q` 表喉塞音 [ʔ]；如 國 `guéq5`、月 `yuéq5`、出 `chûq5`。

---

<a id="s4"></a>

## 四、簡繁與異體字對映

《西儒耳目資》原稿用字豐富，含大量異體字（如「羣、畱、爲、甎、脣、䘏、賉、擡、臿、廪、亩」等）。本站在 `tools/build_data.py` 中建立異體字連通圖，將**任一輸入字形**對映至西表字頭：

- **來源一：OpenCC** — `STCharacters`、`TSCharacters`（簡繁雙向）、`HKVariants`（香港字形）、`TWVariants`（臺灣字形）。
- **來源二：Unicode Unihan** — `kTraditionalVariant`、`kSimplifiedVariant`、`kZVariant`、`kSemanticVariant`、`kSpecializedSemanticVariant` 等異體欄位。
- **來源三：人工補連** — 西表實際用字與現代規範字形間，OpenCC／Unihan 未連上之少數幾組，如 懸↔縣、恤↔䘏／賉、留↔畱、磚↔甎、濱↔濵、鍤↔臿。

循此，輸入簡體「国」得「國」，輸入「悬」得「縣」（懸之異體），輸入「恤」得「䘏／賉」，輸入「砖」得「甎」，輸入「群」得「羣」，輸入「唇」得「脣」，輸入「为」得「爲」；均與原書字頭相接。

---

<a id="s5"></a>

## 五、介面語言判定

介面支援三種語言：**中文（臺灣正體）**、**English**、**日本語**。判定順序如下：

1. 網址參數 `?lang=zh|en|ja` 可強制指定；`?lang=auto` 清除手動設定；`?lang=debug` 於頁面顯示判定過程。
2. 本機儲存之手動選擇（右上角切換後寫入 `localStorage`）。
3. **系統語言**：`navigator.languages` 中凡簡體中文、繁體中文及其各地變體（`zh`、`zh-CN`、`zh-TW`、`zh-HK`、`zh-MO`、`zh-Hans`、`zh-Hant` 等）一律接中文；日語（`ja`）接日本語。
4. **IP 地區**（僅於系統語言非中文、非日語時啟用）：中國大陸、香港、臺灣、澳門 → 中文；日本 → 日本語；其餘 → English。IP 查詢先試 `api.country.is`，失敗時改試 Cloudflare `cdn-cgi/trace`。
5. 以上皆無法判定時，以 English 兜底。

---

<a id="s6"></a>

## 六、拼音方案摘要

本方案即系列倉庫 [西儒耳目資拼音方案](https://github.com/SiqYin/siqyin-pinyin-xiruermuzi)。下圖為方案總覽與拼寫規則例圖，要點列於其後：

![西儒耳目資拼音方案總覽](images/scheme-overview.zh-Hant.png)

![拼寫規則例解](images/scheme-rules.zh-Hant.png)

要點如下：

- 聲母 21 個（含零聲母），韻母 62 個（舒聲 45、入聲 17）。
- 聲調五類以數字 1–5 標於音節末；入聲另帶韻尾 `-q`。
- 舌尖元音：`î` [ɨ]（`în` [ɨn]、`îng` [ɨŋ]；`iq` [ɪʔ]）、`y` [ɯ]、`û` [ʉ]／[ʊ]／[ɵ]；`é` [ɛ] 與 `e` [ə] 分立。
- 合口韻：`ui` [uj]、`uei` [uj~wəj]；`un` [un]、`uen` [un~wən]；原書 `oei` 拼寫在拼音列作 `uei`。
- 韻母 `ao` 作 `au`、`iao` 作 `iau`、`yao` 作 `yau`（如 刀 `dau`、蕭 `siau`、腰 `yau`）。
- 零聲母齊齒韻以 `y` 起首、合口韻以 `w` 起首；`yi`、`wu` 保留，例外為 `yiuq`（玉、欲，與 `yuq` 並存）；`yun`、`yué` 等不寫作 `iun`、`iué`。`ium` 的零聲母作 `yung`：此處 [juŋ] 的 `u` 不與 `y`（`yu`）相混（與 `yiuq`／`yuq` 同理），理論上應作 `yiung`，但因不構成 `yiung`／`yung` 對立，故簡寫為 `yung`。

完整聲母、韻母、音素對照表請見[拼音方案倉庫](https://github.com/SiqYin/siqyin-pinyin-xiruermuzi)。

---

<a id="s7"></a>

## 七、音系浮窗

點選搜尋區下方「西儒耳目資音系」橫條，可開啟浮窗，內容包括：

- 方案緣起與音系概要。
- 五聲調對照表（原書調號、調值、標調數字、例字）。
- 拼音方案主要拼寫規則。
- 系列倉庫連結。

按 `Esc`、點擊遮罩或右上角關閉鈕即可關閉。

---

<a id="s8"></a>

## 八、目錄結構與本機預覽

```text
xiruermuzi-ziyin/
├── index.html                 查詢頁面
├── favicon.ico                網址列圖示（朱紅「明」字；另備 16／32 PNG 與 apple-touch-icon）
├── assets/
│   ├── style.css              樣式（朱紅、素白、淡青）
│   └── app.js                 查詢、語言判定、異體對映、浮窗
├── images/                    三語例圖（總覽、拼寫規則）
├── data/
│   ├── xiru.json              字頭與讀音資料（10,453 字／14,472 條）
│   ├── variants.json          異體字對映、規範字形、簡體字
│   └── i18n.json              中文／English／日本語介面文字
├── tools/
│   ├── source.tsv             西表＋Unt 轉寫來源（1522 行）
│   ├── build_data.py          建立 xiru.json、variants.json
│   └── make_i18n.py           建立 i18n.json
├── README.md                  中文（臺灣正體）
├── README.en.md               English
└── README.ja.md               日本語
```

本機預覽（需以 HTTP 服務開啟，直接以 `file://` 開啟無法讀取 JSON）：

```bash
python -m http.server 8000
# 瀏覽 http://localhost:8000/?lang=zh
```

---

<a id="s9"></a>

## 九、重新建立資料

```bash
python tools/build_data.py   # 重建 data/xiru.json 與 data/variants.json
python tools/make_i18n.py    # 重建 data/i18n.json
```

`build_data.py` 首次執行會下載 OpenCC 字典（`STCharacters`、`TSCharacters`、`HKVariants`、`TWVariants`）與 Unicode Unihan 資料至 `tools/.cache/`，需網路連線；之後可離線重建。

---

<a id="s10"></a>

## 十、部署

本站以 GitHub Pages 直接自 `main` 分支根目錄發布，網址為：

<https://siqyin.github.io/xiruermuzi-ziyin/>

---

<a id="s11"></a>

## 十一、致謝

- **字音資料**：osfans/MCPDict 專案所收《西儒耳目資·列音韻譜》數據表（<https://github.com/osfans/MCPDict>）。
- **音標轉寫**：UntPhesoca（phesoca）〈AWs-343《西儒耳目資》音系〉（<https://phesoca.com/aws/343/>）。
- **異體字資料**：OpenCC 專案（<https://github.com/BYVoid/OpenCC>）與 Unicode Unihan 資料庫。

謹向上述資料來源與作者致謝。

---

## 十二、AI 推導讀音（原表未收之字）

- 對照粵拼字庫（rime-cantonese）：27,006 個漢字有粵語拼音，其中 17,208 字為《西儒耳目資》原表（10,453 字）所未收。
- `tools/ai_derived.tsv` 為這 17,208 字折合出 20,229 條理論讀音（每字至少一讀），全部標記為「AI推導」，於本頁以金色框線與「AI推導」標籤顯示（英文介面 AI-derived、日文介面 AI推定）。
- 推導次序：先查韻書（《切韻正心》《廣韻》《集韻》）中同小韻之原表字音；無韻書者次用異體字映射、粵語同音字（同粵拼、官話音相合且與韻書對得上者優先），最末按粵拼音節對應推導。原表 `tools/source.tsv` 未有改動。
