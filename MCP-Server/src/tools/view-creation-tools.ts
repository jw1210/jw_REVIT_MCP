import { Tool } from "@modelcontextprotocol/sdk/types.js";

export const viewCreationTools: Tool[] = [
    {
        name: "create_floor_plans_from_template",
        description: "以指定的 FloorPlan 視圖作為範本，在多個 Level 上批次建立新的樓層平面視圖。複製範本的 ViewFamilyType、View Template、Phase、Phase Filter。適用於補齊缺漏的正式建築圖系列（例：A- 前綴的樓層平面圖）。已存在同名 view 時會跳過並在回傳的 Skipped 清單中記錄原因。",
        inputSchema: {
            type: "object",
            properties: {
                templateViewId: {
                    type: "number",
                    description: "要複製設定的範本 FloorPlan 視圖 ElementId（例：A-十層平面圖）"
                },
                creations: {
                    type: "array",
                    description: "要建立的視圖清單；每一項指定 Level 名稱與新視圖名稱",
                    items: {
                        type: "object",
                        properties: {
                            levelName: {
                                type: "string",
                                description: "目標樓層名稱，需與專案 Level 名稱完全一致（例：11FL）"
                            },
                            newName: {
                                type: "string",
                                description: "新視圖名稱；若已存在同名 view 則會跳過"
                            }
                        },
                        required: ["levelName", "newName"]
                    }
                },
                applyViewTemplate: {
                    type: "boolean",
                    description: "是否套用範本的 View Template。預設 true。",
                    default: true
                }
            },
            required: ["templateViewId", "creations"]
        }
    },
    {
        name: "batch_apply_view_template",
        description: "批次將指定的 ViewTemplate 套用到多個 views。支援透過圖紙（sheets）、view ID、view 名稱或名稱子字串來選取目標 views。可搭配 viewTypeFilter 篩選特定視圖類型。dryRun 模式可預覽變更內容而不實際修改。觸發條件：使用者提到批次修改 view template、套用視圖樣版、sheet 中的 view 改 template。",
        inputSchema: {
            type: "object",
            properties: {
                viewTemplateId: {
                    type: "number",
                    description: "目標 ViewTemplate 的 ElementId（與 viewTemplateName 二擇一）"
                },
                viewTemplateName: {
                    type: "string",
                    description: "目標 ViewTemplate 的名稱（與 viewTemplateId 二擇一；精確匹配）"
                },
                sheetIds: {
                    type: "array",
                    items: { type: "number" },
                    description: "圖紙 ElementId 清單 — 套用到這些圖紙上所有 viewport 對應的 views"
                },
                sheetNumbers: {
                    type: "array",
                    items: { type: "string" },
                    description: "圖紙編號清單（如 ['A101', 'A102']）— 套用到這些圖紙上所有 viewport 對應的 views"
                },
                viewIds: {
                    type: "array",
                    items: { type: "number" },
                    description: "目標 view ElementId 清單（精確指定）"
                },
                viewNames: {
                    type: "array",
                    items: { type: "string" },
                    description: "目標 view 名稱清單（精確匹配）"
                },
                viewNameContains: {
                    type: "string",
                    description: "view 名稱包含此字串（substring match，case-insensitive）"
                },
                viewTypeFilter: {
                    type: "array",
                    items: { type: "string" },
                    description: "限定 view type，例: ['FloorPlan', 'CeilingPlan', 'Section', 'Elevation', 'ThreeD']"
                },
                dryRun: {
                    type: "boolean",
                    description: "設為 true 時僅預覽變更清單，不實際修改。預設 false"
                },
                skipIfSameTemplate: {
                    type: "boolean",
                    description: "若 view 已使用相同 template 則跳過。預設 true"
                }
            },
            required: []
        }
    },
    // JW 本機修改（2026-12-12）：依平面線段建立剖面。C# 端在 MCP/Core/Commands/CommandExecutor.SectionByLine.cs。
    {
        name: "create_section_by_line",
        title: "依平面線段建立剖面",
        description:
            "依平面上一條線段（startMm→endMm，世界座標＝內部原點，mm）建立剖面視圖，不必貼著牆：剖切面就在這條線上，" +
            "lookSide=left 看沿 start→end 走時的左手邊（視圖裡 start 在左、end 在右），right 看右手邊（end 在左、start 在右）。" +
            "zMinMm/zMaxMm＝裁剪框上下（世界 Z，mm），depthMm＝視景深度（從剖切面往看的方向，預設 1000），extendMm＝裁剪框左右各多留。" +
            "likeViewId 給一個既有剖面時，沿用它的剖面類型、視圖樣板、比例，copyParameters 可再複製它的指定參數（例如分組參數）；" +
            "viewTemplateId / viewFamilyTypeId / scale / parameterOverrides 可個別覆寫（viewTemplateId 給 0 = 不套樣板）。" +
            "建議先 dryRun:true 把方向、範圍給使用者確認；實建後回傳 readBack（視圖實際方向與裁剪框世界座標）供驗證。",
        inputSchema: {
            type: "object",
            properties: {
                startMm: {
                    type: "object",
                    properties: { x: { type: "number" }, y: { type: "number" } },
                    required: ["x", "y"],
                    description: "剖面線起點（世界座標 mm）",
                },
                endMm: {
                    type: "object",
                    properties: { x: { type: "number" }, y: { type: "number" } },
                    required: ["x", "y"],
                    description: "剖面線終點（世界座標 mm）",
                },
                lookSide: { type: "string", enum: ["left", "right"], description: "看哪一側（沿 start→end 走時的左手或右手），預設 left" },
                zMinMm: { type: "number", description: "裁剪框底（世界 Z，mm）" },
                zMaxMm: { type: "number", description: "裁剪框頂（世界 Z，mm）" },
                depthMm: { type: "number", description: "視景深度（mm），預設 1000" },
                extendMm: { type: "number", description: "裁剪框左右各多留（mm），預設 0" },
                viewName: { type: "string", description: "視圖名稱（不能跟既有的重複）" },
                likeViewId: { type: "number", description: "照樣剖面視圖 ID（沿用剖面類型、視圖樣板、比例）" },
                viewFamilyTypeId: { type: "number", description: "剖面類型 ID（選填，覆寫 likeViewId 的）" },
                viewTemplateId: { type: "number", description: "視圖樣板 ID（選填；0 = 不套樣板）" },
                scale: { type: "number", description: "比例（如 50 = 1:50），選填" },
                copyParameters: { type: "array", items: { type: "string" }, description: "從 likeViewId 複製的參數名稱，例如 [\"FU_專案視圖\"]" },
                parameterOverrides: { type: "object", description: "直接指定的視圖參數 {名稱: 值}" },
                dryRun: { type: "boolean", description: "true＝只回報方向與範圍，不建立。預設 false" },
            },
            required: ["startMm", "endMm", "zMinMm", "zMaxMm", "viewName"],
        },
    }
];
