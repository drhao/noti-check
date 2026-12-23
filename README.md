# 法定傳染病病例定義小幫手

一個 Chrome 擴充功能（Manifest V3），讓你順手查詢台灣法定傳染病的**病例定義**——通報定義、臨床／檢驗／流行病學條件與病例分類，並協助把一段病例文字對照這些定義。資料取自衛福部疾管署，並透過 [drhao/notifiable_diseases](https://github.com/drhao/notifiable_diseases) 每日同步。

🔗 **[Chrome Web Store 一鍵安裝 →](https://chromewebstore.google.com/detail/gpmdgfdccaljialgejkkfdjedoobjefb)** ｜ **[線上互動展示與介紹頁 →](https://drhao.github.io/noti-check/)** ｜ 授權：MIT

<p align="center">
  <img src="assets/screenshots/popup.png" width="270" alt="病例定義詳情" />
  <img src="assets/screenshots/list.png" width="270" alt="多筆相符結果" />
  <img src="assets/screenshots/notfound.png" width="270" alt="查無結果附官方連結" />
</p>

## 功能

- **工具列彈出視窗（popup）**：點右上角圖示，輸入疾病名稱即時查詢。
- **側邊欄（side panel）**：釘在瀏覽器側邊，看病歷／網頁時對照不擋內容。
- **選取文字右鍵查詢**：在任何網頁選取疾病名稱 → 右鍵「查詢病例定義」→ 直接帶出。
- **比對病例**：把病例文字和全部條文組成提示詞，貼到自己的 AI 逐條對照（見〈[比對病例](#比對病例)〉）。
- **完整全欄並列**：通報定義（強調）、臨床條件、檢驗條件、流行病學條件、疾病分類（可能／極可能／確定病例）、檢體採檢送驗事項，並附 CDC 原始 PDF 連結。
- **搜尋寬鬆**：支援中文名稱、英文名（如 `Rabies`）、常用縮寫與俗名（如 `TB`、`A肝`、`猴痘`）、分類（如 `第一類`）、部分關鍵字與內文比對；全形／半形通用。

## 比對病例

側邊欄的「比對病例」分頁會把病例文字、比對規則和全部疾病的條文組成一段提示詞，貼到你慣用的 AI，就能得到逐條對照的結果。不需要 API 金鑰。

1. 帶入病例：直接貼上，或在網頁選取文字 → 右鍵 →「用這段文字比對通報定義」。右鍵帶入的文字會失去換行（Chrome 的限制），檢驗表格建議直接貼上。
2. 選擇想確認的疾病（可不選）。不論有沒有選，都會一併找其他可能符合的疾病。也可以從疾病頁按「用病例比對這個定義」。
3. 看過遮蔽結果後，按「複製比對提示詞」，貼到 AI 送出。

AI 會列出讀到的病例事實，並對每個相關疾病逐條標示「符合／不符合／資訊不足」、引用條文原句、列出還缺什麼。

> ⚠️ **結果是依條文字面的篩檢提示，不是診斷，也不是通報判定。** 本工具不會核對 AI 引用的條文是否正確，是否通報由醫師或防疫人員判定，並以疾管署最新公告為準。
>
> 🔒 **本工具不會傳送病例，但你貼上的 AI 服務會收到。** 身分證字號、電話、病歷號等會自動遮蔽，但可能有遺漏；姓名、地址請自行刪除，並先確認所屬機構的規範。

- 提示詞約 3.6 萬字。AI 顯示內容太長時，勾選「精簡版」會省略通報定義沒有引用到的條件。
- 條文只寫「流行地區」時，一律標「資訊不足」，請另查疾管署國際旅遊疫情建議等級。

比對規則取自 [notifiable_diseases 的 case-screening skill](https://github.com/drhao/notifiable_diseases/tree/main/skill/case-screening)。

## 資料策略（線上抓取 + 本地備援）

1. 開啟時先用**本地快取**或**內建 `data/diseases.json`** 立即顯示，確保離線可用。
2. 背景每 6 小時向 GitHub raw 抓取最新版（`raw.githubusercontent.com/drhao/notifiable_diseases/main/diseases.json`），抓到就更新快取並即時刷新畫面；側邊欄整天開著也會定期檢查。筆數明顯不足的資料不會採用。
3. 狀態列會標示資料來源：**線上最新／本地快取／內建備援**與更新時間。

## 安裝

### 方式一：Chrome Web Store 一鍵安裝（推薦）

1. 前往商店頁面：**<https://chromewebstore.google.com/detail/gpmdgfdccaljialgejkkfdjedoobjefb>**
2. 點「**加到 Chrome**」→「**新增擴充功能**」。
3. 工具列出現「報」字圖示即安裝完成，日後新版會**自動更新**。

### 方式二：從原始碼載入（開發者／想自行修改的人）

**第 1 步：把 repo 下載到電腦**，任選一種方式：

**方式 A — 下載 ZIP（不用裝 git）**

1. 開啟本專案頁面：<https://github.com/drhao/noti-check>
2. 點綠色的「**`<> Code`**」按鈕 → 「**Download ZIP**」。
3. 到「下載」資料夾，**解壓縮**那個 ZIP（雙擊即可），會得到一個 `noti-check-main` 資料夾。
4. 記住這個資料夾的位置（例如 `下載/noti-check-main`）。**之後不要刪除或搬移它**——Chrome 會一直從這個位置讀取擴充功能。

**方式 B — 用 git 複製（之後更新比較方便）**

```bash
git clone https://github.com/drhao/noti-check.git
```

會在目前目錄產生 `noti-check` 資料夾。

**第 2 步：在 Chrome 載入**

1. 開啟 Chrome，網址列輸入 `chrome://extensions` 後按 Enter。
2. 打開右上角的「**開發人員模式 / Developer mode**」開關。
3. 點左上角「**載入未封裝項目 / Load unpacked**」。
4. 選擇第 1 步解壓縮／複製出來的資料夾（裡面要看得到 `manifest.json` 的那一層，例如 `noti-check-main` 或 `noti-check`），按「選擇」。
5. 工具列會出現「報」字圖示即代表安裝完成。

## 開始使用

- **點工具列圖示** → 彈出視窗輸入疾病名稱查詢。
- 視窗右上的「**側邊欄 ⤢**」可把查詢移到側邊欄常駐。
- 在任何網頁**選取疾病名稱 → 右鍵** →「查詢病例定義」。
- 在任何網頁**選取病例文字 → 右鍵** →「用這段文字比對通報定義」。

> 找不到圖示？點工具列的拼圖（擴充功能）圖示，把本擴充功能旁的圖釘點亮即可固定到工具列。

## 更新到最新版

- **商店版**：Chrome 會自動推送更新，不需處理。
- **資料**：每日線上自動同步，不需處理。
- **原始碼載入版**要更新程式本身（介面/功能）時：
  - 方式 A（ZIP）：重新下載 ZIP、解壓縮覆蓋原資料夾。
  - 方式 B（git）：在資料夾內執行 `git pull`。

  更新後到 `chrome://extensions`，在本擴充功能卡片上點**重新整理（↻ / Reload）**即可生效。

## 更新內建備援資料（維護者用）

線上抓取已會自動更新；若要同步更新打包的離線備援（每次發新版前都要做）：

```bash
curl -fsSL https://raw.githubusercontent.com/drhao/notifiable_diseases/main/diseases.json -o data/diseases.json
```

## 測試（維護者用）

測試在瀏覽器裡執行，不用安裝套件。在專案目錄啟動網頁伺服器：

```bash
python3 -m http.server 8000
```

再開啟 <http://localhost:8000/tests/>，頁面會列出每一項的結果。

## 檔案結構

```
manifest.json          擴充功能設定（MV3）
background.js           service worker：右鍵選單 → 開側邊欄帶入文字
data/diseases.json      內建備援資料
shared/
  data.js               資料載入（快取/備援/線上）與搜尋
  aliases.js            縮寫、俗名對照
  view.js               疾病詳情渲染（純 textContent，防注入）
  redact.js             遮蔽病例文字中的識別資料
  prompt.js             組出比對提示詞（規則與條文）
  app.js                共用 UI 控制器（popup 與側邊欄共用）
  styles.css            樣式
popup/                  工具列彈出視窗
sidepanel/              側邊欄（查定義、比對病例兩個分頁）
icons/                  16/48/128 圖示
tests/                  瀏覽器測試（不用打包上架）
```

## 注意

- 本工具僅供醫療人員快速查閱參考，實際通報請以疾管署最新公告為準。
- 線上更新需要網路；無網路時自動使用快取或內建資料。
