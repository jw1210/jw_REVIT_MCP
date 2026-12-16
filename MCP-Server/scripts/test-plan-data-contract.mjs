import assert from "node:assert/strict";
import { planDataTools } from "../build/tools/plan-data-tools.js";
import { withAnnotations } from "../build/tools/annotations.js";
import { commandTimeoutMs } from "../build/tools/revit-tools.js";
import { registerRevitTools } from "../build/tools/index.js";

const preview = planDataTools.find(({ name }) => name === "preview_plan_data");
const create = planDataTools.find(({ name }) => name === "create_floor_from_plan_data");
assert.ok(preview, "preview_plan_data must be registered");
assert.ok(create, "create_floor_from_plan_data must be registered");

for (const tool of [preview, create]) {
    const props = tool.inputSchema.properties;
    // The plan comes either as a file next to the PDF (the normal case) or inline.
    assert.equal(props.planDataPath?.type, "string", `${tool.name}: planDataPath`);
    assert.equal(props.planData?.type, "object", `${tool.name}: planData`);
    assert.equal(props.levelName?.type, "string", `${tool.name}: levelName overrides the JSON level`);
    assert.equal(tool.inputSchema.required, undefined, `${tool.name}: either planDataPath or planData, so neither is required by schema`);
    assert.match(tool.description, /domain\/pdf-plan-to-model\.md/, `${tool.name}: must point at the method file`);
    assert.match(tool.description, /type_map/, `${tool.name}: must say types come from type_map`);
}

// Dry run first: the write tool must not write unless asked.
assert.equal(create.inputSchema.properties.dryRun?.type, "boolean");
assert.equal(create.inputSchema.properties.dryRun?.default, true);
assert.match(create.description, /preview_plan_data/, "create must say preview comes first");
assert.match(create.description, /復原/, "create must say the whole floor is one undo step");
assert.match(preview.description, /不改模型/, "preview must say it does not change the model");

const p = withAnnotations(preview).annotations;
assert.equal(p.readOnlyHint, true, "preview_plan_data opens no transaction");
const c = withAnnotations(create).annotations;
assert.equal(c.readOnlyHint, false, "create_floor_from_plan_data writes the model");
assert.equal(c.destructiveHint, false, "adds elements, deletes none");

// One element per transaction across a whole floor: give it the long tier.
assert.equal(commandTimeoutMs("create_floor_from_plan_data"), 300000);

// Registered in the full profile (the one JW's clients use) and the architect profile.
const names = registerRevitTools().map(({ name }) => name);
assert.ok(names.includes("preview_plan_data") && names.includes("create_floor_from_plan_data"), "full profile");
process.env.MCP_PROFILE = "architect";
const architect = registerRevitTools().map(({ name }) => name);
assert.ok(architect.includes("create_floor_from_plan_data"), "architect profile");
delete process.env.MCP_PROFILE;

console.log("plan data MCP contract: PASS");
