# AI 課程群島

純靜態網站，不需要安裝或建置。把整個資料夾放上 GitHub Pages、Netlify 或 Cloudflare Pages 就能使用。

## 改內容
所有文字都在 `data.json`，存檔後重新整理網頁即可。

- **補一份課例**：在 `cases` 找到同名項目，填入 `problem`、`flow`、`prompts`、`keep`、`materials`，再把 `state` 從「簡介」改成「完整課例」。新課例請複製一筆並換一個 `id`。
- **flow 的寫法**：`["步驟", "做什麼", "學習 AI"]`，第三格留空代表不用 AI。
- **補國小課例**：在 `pds` 該校那一列的最後一格，填入課例的 `id`，就會從「整理中」變成「看課例」。
- **補大學課程**：把課例 `id` 加進 `unis` 或 `center` 的 `known`，剩餘位置會自動減少。
- **東華大學加入後**：刪掉該筆的 `"fog": true`，薄霧就會散開。
- **開放教材下載**：在 `resources` 填入 `url`。
- **接上社群 Padlet**：在 `community` 的 `groups` 找到該社群，把網址填進 `padlet`（要以 https:// 開頭），按鈕就會出現。
- **社群內容**：`ask` 是討論題，`cases`、`prompts`、`sheets`、`pds` 填入對應的 `id` 或組別編號；`to` 是光線要連到的地方（`hub`、`uni0` 到 `uni4`、`isle0` 到 `isle4`）。
- **情境按鈕**：`modes` 的 `lit` 是要亮的島，0 到 4 代表第 1 到第 5 座，5 是社群島。

## 在自己的電腦預覽
直接點兩下 `index.html` 讀不到 `data.json`。請在資料夾執行 `python -m http.server`，再開啟 http://localhost:8000 。

## 公開前請確認
- 課例與教材的老師是否同意公開。
- 計畫數字是否為最新。
- 不放學生姓名、照片、對話紀錄與名冊。

3D 引擎為 Three.js 0.160.0（MIT 授權）。
