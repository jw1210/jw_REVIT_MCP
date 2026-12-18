# jw-local：JW 的本機修改

這個資料夾不是作者（shuotao）的，是 JW 在本機加的。作者的 repo 裡沒有，`git pull` 不會動到它。
計畫書：`JW agent/600_Plan/0001_計畫書/工具與程式/2026-10-26_用MCP操作自己的Revit外掛.md`

## 工作範圍（給 AI 對話）

- Claude Code 在 `jw_REVIT_MCP` 開的對話，或 JW 在對話裡指定只用 revit-mcp 的對話，只用、只改 Revit MCP（這個 repo，含用它操作的 Revit 專案）。
- 拉下來（`git fetch`／合併）、推上去也只做 `jw_REVIT_MCP` 這個 repo。
- `jw_agent` 底下其他資料夾（`jw_CAD_MCP`、`jw-office-mcp`、`rebar-bom-analyzer` 等）不改、不拉、不推，除非其他對話（session）留了交辦事項指名要做。
- 同一條也寫在共同規範 `jw_agent/AGENTS.md` 第 7 節「只管 Revit MCP」，以及這個 repo 的 `CLAUDE.md`〈Session Scope〉（JW 2026-12-14 定）。

## 本機改過的地方

2026-11-02 起這些修改已 commit，推到 JW 的 fork `jw1210/jw_REVIT_MCP`（分支 main）。遠端：`origin`＝作者 `shuotao/REVIT_MCP_study`、`jw`＝JW 的 fork。

| 日期 | 檔案 | 改了什麼 |
| :-- | :-- | :-- |
| 2026-10-26 | `MCP/Application.cs` | 開 Revit 自動啟動 MCP 服務；拿掉啟動提示視窗；每個 Revit 從 8964 往上找空的 port（`PortSearchCount`=10、`ActivePort`），不寫回共用設定；按鈕提示顯示實際 port |
| 2026-10-26 | `MCP/Commands/MCPCommands.cs` | 啟動訊息與「MCP 設定」視窗顯示實際 port（原本寫死 8964） |
| 2026-10-26 | `MCP/Core/UsageRecorder.cs`（新） | JW 外掛使用紀錄的「錄音機」：外掛有動靜才錄、10 分鐘沒動靜結束；格式正本在 JW agent `500_Project/0000_tools/revit-usage-log/README.md` |
| 2026-10-26 | `MCP/Application.cs`（同上那份） | `OnStartup` 加 `UsageRecorder.Install`、`OnShutdown` 加 `UsageRecorder.Uninstall` |
| 2026-10-26 | `MCP/Core/Commands/CommandExecutor.Instance.cs`（新） | `get_instance_info`：回報版本、PID、port、開著的檔案（不註冊成 MCP 工具） |
| 2026-10-26 | `MCP-Server/src/socket.ts` | `getPort()`、`switchPort()`（連不上就退回原本的 port）、`probeRevitInstance()`（短連線問完就關） |
| 2026-10-26 | `MCP-Server/src/jw-instances.ts`（新） | `list_revit_instances`、`switch_revit_instance` 的實作 |
| 2026-10-26 | `MCP-Server/src/tools/instance-tools.ts`（新） | 上面兩個工具的定義 |
| 2026-10-26 | `MCP-Server/src/index.ts` | 上面兩個工具先攔下來處理，不走「先連 8964」那段 |
| 2026-10-26 | `MCP/jw-local/plugin-buttons.json`（新） | 代按按鈕的允許清單 |
| 2026-10-26 | `MCP/Core/Commands/CommandExecutor.PluginButtons.cs`（新） | `list_plugin_buttons`、`press_plugin_button` 的 Revit 端 |
| 2026-10-26 | `MCP/Core/CommandExecutor.cs` | 分派表加 `list_plugin_buttons`、`press_plugin_button`、`get_instance_info` 三個 `case` |
| 2026-10-26 | `MCP/RevitMCP.csproj` | 把 `plugin-buttons.json` 編進 DLL（EmbeddedResource） |
| 2026-10-26 | `MCP-Server/src/tools/plugin-button-tools.ts`（新） | 兩個工具的定義 |
| 2026-10-26 | `MCP-Server/src/tools/index.ts` | `pluginButtonTools`、`instanceTools` 註冊到 `full` profile |
| 2026-11-19 | `MCP/Core/SocketService.cs`、`MCP/Application.cs` | 修兩個 Revit 同時開時搶同一個 port：後登錄的跳「與電腦上的現有登錄衝突」（HttpListener 錯誤 183），或被誤判成 HTTP.sys 殘留去跑 `net stop http`。`ConflictMeansNextPort`＋`PortConflictException`：撞到就換下一個 port，不殺程式、不動 HTTP.sys、不彈框 |
| 2026-11-19 | `MCP/Core/Commands/CommandExecutor.StairAnnotations.cs`（新）、`MCP/Core/CommandExecutor.cs`、`MCP-Server/src/tools/stair-annotation-tools.ts`（新）、`MCP-Server/src/tools/index.ts` | 樓梯剖面的尺寸標註與踏板編號照另一張圖重做（B3F → B2F）：`get_view_dimension_references`、`get_linked_stairs`、`get_element_faces_in_view`（只讀）、`create_dimensions_from_references`、`create_stair_tread_numbers`。座標用視圖座標 u/v（mm）。尺寸標註黏在連結模型的樓梯面上，不能直接複製（會量回原本那座樓梯），所以是讀原標註的參考 → 找新樓梯對應的面 → 用新參考建。實測：參考 Level 的尺寸標註在剖面上建得出來但不顯示，`create_dimensions_from_references` 建完會檢查並回報 `visibleInView` |
| 2026-11-20 | `MCP/Core/Commands/CommandExecutor.SheetCreate.cs`（新）、`MCP/Core/CommandExecutor.cs`、`MCP-Server/src/tools/sheet-create-tools.ts`（新）、`MCP-Server/src/tools/index.ts` | `create_sheet_with_views`：新建圖紙並放視圖。先問使用者有沒有範本圖紙：有 → 沿用範本圖框類型與位置、圖紙參數、視埠類型／位置／標題位置（視圖名稱去掉結尾數字與括號後自動對應）；沒有 → 最常用圖框＋格狀自動排列。可 dryRun |
| 2026-11-20 | `MCP/Core/Commands/CommandExecutor.SheetCreate.cs`、`MCP/Core/CommandExecutor.cs`、`MCP-Server/src/tools/sheet-create-tools.ts` | `set_viewport_title_position`：讀取或移動圖紙上視埠標題（含編號圈與名稱）的位置（單位 mm），視埠本身不動，方便解決標題重疊、超出圖紙或對齊他張圖紙標題的需求 |
| 2026-12-01 | （本機設定，不在 repo）`~/.claude.json`、`~/.gemini/config/mcp_config.json`；本機專案路徑 `Desktop\jw_REVIT_MCP` → `Desktop\jw_agent\jw_REVIT_MCP` | **專案搬移至 `jw_agent` 並接通 Gemini（Antigravity）**：將專案統一收整至 `C:\Users\krad1210\Desktop\jw_agent\jw_REVIT_MCP`；同步更新 Claude Code（`~/.claude.json`）並新增 Google Antigravity（`~/.gemini/config/mcp_config.json`）中的 `revit-mcp` 設定（使用 `C:\Users\krad1210\tools\node-v24.22.2-win-x64\node.exe` 執行 `MCP-Server\build\index.js`） |
| 2026-12-12 | `MCP/Core/Commands/CommandExecutor.ViewDuplicate.cs`、`MCP-Server/src/tools/view-duplicate-tools.ts` | `duplicate_views_with_detailing` 加 `duplicateOption`：`WithDetailing`（預設，跟原本一樣）或 `Duplicate`（只複製視圖、不帶標註）。為什麼：做 B1F 樓梯剖面時要從 B2F 剖面複製，連詳圖複製會把量在 B2F 樓梯上的尺寸標註與踏板編號一起帶過來（每張約 10 個），只能再刪 |
| 2026-12-12 | `MCP/Core/Commands/CommandExecutor.ViewCropBox.cs`、`MCP-Server/src/tools/view-cropbox-tools.ts` | `shift_view_cropbox` 加 `extendTop_mm`／`extendBottom_mm`／`extendLeft_mm`／`extendRight_mm`（平移後各邊單獨外擴）與 `cropVisible`（不給＝沿用舊行為打開裁剪框顯示）；回傳加舊框座標。為什麼：B1F 樓梯剖面框要從 B2F 往上移 3400、頂端再加高 800（B1F→1F 比 B2F→B1F 高），原本只能平移，而且會把關著的裁剪框顯示強制打開 |
| 2026-12-12 | `MCP/Core/Commands/CommandExecutor.SectionByLine.cs`（新）、`MCP/Core/CommandExecutor.cs`、`MCP-Server/src/tools/view-creation-tools.ts` | 新工具 `create_section_by_line`：依平面線段（世界座標 mm）建剖面，指定看左側或右側、上下 Z 範圍、視景深度；可照 `likeViewId` 沿用剖面類型、視圖樣板、比例並複製指定參數；有 `dryRun`，實建後回傳讀回的方向與裁剪框。為什麼：汽機車道與機坑剖面不貼牆，原有剖面工具只能貼著牆建、方向與長度都受限 |
| 2026-12-12 | `MCP/Core/Commands/CommandExecutor.SectionByLine.cs` | 修 `create_section_by_line` 方向：第一版把剖面框 BasisZ 當成「朝向觀看者」，實測 `ViewSection.CreateSection` 的 BasisZ 是「看的方向」、框 Z 小的一側才是剖切面，結果看的方向相反、剖切面落在遠端。改成 BasisZ＝看的方向、框 Z 從 0 到 depth；`readBack.viewDirection` 改回報「看的方向」（`View.ViewDirection` 的反向）。為什麼：B1F 汽機車道剖面實建時讀回方向與裁剪框對不上。**部署狀態**：17:00 已編譯（sha256 45f58643…）；krad1210 這台 2026-12-18 隨新版一起部署到 Revit 2024（見〈本機環境對照〉） |
| 2026-12-12 | 合併作者 `b0aac67`（merge commit `80ba40b`）：`CommandExecutor.StairAnnotations.cs`、`CommandExecutor.SheetCreate.cs`、`stair-annotation-tools.ts`、`sheet-create-tools.ts`、`CommandExecutor.cs`、`tools/index.ts`、`CommandExecutor.SectionByLine.cs` | 作者 12-08 已把 2026-11-19、11-20 那 7 個工具收進他的版本（`425f54e`「收編自 @jw1210 fork」，之後又實機修過），所以上面那三列的四個檔改用**作者版**，不再是 JW 的檔；`CommandExecutor.cs` 拿掉 JW 重複的 7 個 `case`；`tools/index.ts` 用作者的清單，`full` 再加 `pluginButtonTools`、`instanceTools`；`SectionByLine.cs` 原本借用那兩檔的 `JwFt`／`JwId`／`JwSetParam`（作者改了名），搬進自己檔裡 |
| 2026-12-14 | 合併作者到 `a367cae`（4 個版本） | 沒有衝突，也沒有要手動合回去的地方。作者新增 `join_element_geometry`（實體重疊的兩類元件批次接合，例如柱切牆，預設 dryRun），並修 AI 助手面板 Markdown 反斜線跳脫。合併後工具 278 個（作者 273＋JW 5），沒有重複；兩版外掛只有 `RevitMCP.dll` 不同 |
| 2026-12-16 | `MCP/Core/PlanData/`（新）、`MCP/Core/Commands/CommandExecutor.PlanData.cs`（新）、`MCP/Core/CommandExecutor.cs`、`MCP-Server/src/tools/plan-data-tools.ts`（新）、`MCP-Server/src/tools/index.ts`、`MCP-Server/src/tools/revit-tools.ts`、`MCP-Server/package.json`、`MCP-Server/scripts/test-plan-data-contract.mjs`（新）、`scripts/plan_data/`（新）、`domain/pdf-plan-to-model.md`（新）、`tests/RevitMCP.Tests.PlanData/`（新） | PDF 平面轉 Revit：新工具 `preview_plan_data`（只讀）與 `create_floor_from_plan_data`（`dryRun` 預設 true），讀 AI 從 PDF 寫的 `plan_data.json` 一次建一整層（軸網、柱、牆、門窗、樓板、房間＋標籤），整層一個復原步驟、單件失敗只略過該件；類型只照 `type_map` 或完全同名，對不到整批不建。`scripts/plan_data/plan_data_overlay.py` 把 JSON 疊回 PDF 出 PNG、量比例、抓沒畫線的牆。分派表加兩個 `case`；`create_floor_from_plan_data` 列入長時間指令（300 秒）；`full`、`architect` 兩個 profile 都有。方法見 `domain/pdf-plan-to-model.md`。為什麼：評估一份 PDF 轉 BIM 分享包（pyRevit 按鈕）後，改良成 MCP 工具（逐件交易、窗台高、T 形接頭、嚴格對類型、疊圖檢查）。測試：`tests/RevitMCP.Tests.PlanData`（59 項）、`npm run test:plan-data-contract`、`plan_data_overlay.py --selftest`。**實機狀態**：R24／R25 編譯通過，2026-12-16 已部署到 2024、2025（前版備份 `RevitMCP.dll.bak-20261216`），尚未在 Revit 實測 |

看 JW 跟作者差在哪：在 repo 根目錄跑 `git -c core.quotepath=false diff --stat origin/main main`。

## 工作紀錄

用這些工具在 Revit 專案裡做的事，記在 `工作紀錄/`（一件事一份，檔名開頭是日期）。

| 日期 | 紀錄 |
| :-- | :-- |
| 2026-12-12 | [B1F 樓梯剖面（A／D／E 梯）尺寸標註與踏步編號](工作紀錄/2026-12-12_B1F樓梯剖面.md) |
| 2026-12-12 | [B1F 汽車道／機車道／機坑剖面、3D 與圖紙 RP-01～05](工作紀錄/2026-12-12_B1F車道機坑剖面.md) |

## 本機環境對照

| 東西 | 位置 |
| :-- | :-- |
| 專案目錄 | `C:\Users\krad1210\Desktop\jw_agent\jw_REVIT_MCP\` |
| Node.js 執行檔 | `C:\Users\krad1210\tools\node-v24.22.2-win-x64\node.exe` |
| Claude Code 登記 | `~/.claude.json`（user scope），名稱 `revit-mcp`，執行 `C:\Users\krad1210\Desktop\jw_agent\jw_REVIT_MCP\MCP-Server\build\index.js` |
| Antigravity (Gemini) 登記 | `~/.gemini/config/mcp_config.json`，名稱 `revit-mcp`，指向同一組新路徑 |
| Revit 2024 外掛（這台目前裝的） | `%APPDATA%\Autodesk\Revit\Addins\2024\RevitMCP\RevitMCP.dll`。2026-12-18 09:14 部署，對應提交 `96e98c3`，sha256 `eb3a771b…`；含 `create_section_by_line` 方向修正、PDF 平面轉 Revit、`join_element_geometry`。前一版備份 `RevitMCP.dll.bak-20261218`（`5f850c5b…`）。其他 12 個 DLL 跟新編的相同，沒換。這台只部署 Revit 2024 |

## 改允許清單

1. 改 `plugin-buttons.json`（`tab`／`panel`／`button` 要跟外掛 ribbon 程式碼一字不差）
2. 重新編譯：`MCP` 底下 `dotnet build -c Release.R24 RevitMCP.csproj`（2025 用 `Release.R25`）
3. Revit 關掉，把 `MCP/bin/Release.R{YY}/*.dll` 複製到 `%APPDATA%\Autodesk\Revit\Addins\20{YY}\RevitMCP\`

清單是編進 DLL 的，只改 json 不重新編譯不會生效。

## 從作者那邊抓新版

兩台電腦都先 `git fetch jw` ＋ `git merge --ff-only jw/main` 拿到 fork 的最新版；本機 `main` 追蹤的可能是作者的 `origin/main`，不要直接打 `git pull`。
合作者新版要 JW 同意，2026-12-12 第一次合（`80ba40b`）的做法：

1. 先試合、不動檔：`git merge-tree --write-tree --name-only HEAD origin/main`，列出衝突檔
2. 作者收編過的 JW 工具會變成同名檔衝突（add/add）；作者那份是收編後再修過的，用作者版（`git checkout --theirs`）
3. `git merge --no-ff --no-commit origin/main`，解衝突。作者的檔（`Application.cs`、`MCPCommands.cs`、`CommandExecutor.cs`、`RevitMCP.csproj`、`socket.ts`、`src/index.ts`、`tools/index.ts`）照上表手動合回去。`socket.ts` 是作者的連線核心，他改重連邏輯時特別要小心
4. 文字合得過不代表編得過：查 `CommandExecutor.cs` 有沒有重複 `case`、JW 的檔有沒有借用被換掉的 `Jw*` 函式、`npm run build` 後工具有沒有重複登記
5. 編 server 與 R24／R25、部署，commit 後 `git push jw main`。不要推標籤（`v*` 標籤會觸發作者的發布流程）

## 作者 QA 會報的

作者的 `scripts/verify-qaqc.ps1` 會因為本機多出的工具與文件而報錯。這是本機修改，不改作者的文件與檢查（計數表、`tools-index.html`、`CLAUDE.md` 的 domain 表、`log/`），所以不用理會這幾項：

- 工具數：2026-12-16 起是 280 個（作者 273＋JW 7），跟作者文件寫的 273 不符。JW 的 7 個：`list_plugin_buttons`、`press_plugin_button`、`list_revit_instances`、`switch_revit_instance`、`create_section_by_line`、`preview_plan_data`、`create_floor_from_plan_data`
- `tools-index.html` 少上面 7 張卡片
- `list_revit_instances`／`switch_revit_instance` 在 C# 分派表沒有 `case`，因為它們由 MCP Server 自己處理
- domain 數：多了 `domain/pdf-plan-to-model.md`，實際 124 個，作者計數表寫 123；這份也不在 `CLAUDE.md` 的 domain 觸發表裡（觸發詞寫在工具描述與它自己的 frontmatter），`domain-index.html` 也沒有它的卡片

2026-12-16 實測，`4e87ad8` 就已經會報、不是 PDF 平面這次造成的：網頁上 domain 數寫 102、skill 數寫 62；21 份作者的 domain 不在 `CLAUDE.md` 表裡；`MCP/jw-local/README.md` 與 `tests/RevitMCP.Tests.Markdown/Program.cs` 的使用者帳號路徑；`duplicate_views_with_detailing`、`shift_view_cropbox` 的卡片描述跟 JW 改過的描述不同。
