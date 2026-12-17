#!/usr/bin/env node
/**
 * Zero-network self-test suite for kurocat-mcp v2.0.0.
 * Run via: node mcp/test.mjs (or npm test inside mcp/)
 */
import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  SERVER_INFO,
  Spec,
  TOOLS,
  validateCatSkin,
  validateKeyboardSkin,
  handleToolCall,
  handleMessage,
} from "./server.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SERVER_PATH = path.join(__dirname, "server.mjs");

// Minimal valid 1x1 transparent PNG (base64)
const TINY_PNG_B64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

let passed = 0;
async function test(name, fn) {
  await fn();
  passed += 1;
  console.log(`  ✓ ${name}`);
}

function makeMarks(count, space = "body") {
  const out = [];
  for (let i = 0; i < count; i++) {
    out.push({
      space,
      kind: "stroke",
      color: "#3A3A3A",
      width: 2.0,
      brush: i % 2 === 0 ? "round" : "soft",
      softness: 0.6,
      points: [
        [-20 + (i % 40), -60 + (i % 50)],
        [-10 + (i % 40), -50 + (i % 50)],
      ],
    });
  }
  return out;
}

async function run() {
  console.log("Running kurocat-mcp v2.0.0 test suite...\n");

  // 1. Metadata & Spec alignment
  await test("SERVER_INFO is kurocat-mcp v2.0.0 and aligned with spec.js", () => {
    assert.equal(SERVER_INFO.name, "kurocat-mcp");
    assert.equal(SERVER_INFO.version, "2.0.0");
    assert.equal(Spec.FORMAT_VERSION_MAX, 2);
    assert.equal(Spec.MAX_MARKS, 1024);
    const bundledSpecPath = path.resolve(__dirname, "spec.js");
    assert.equal(fs.existsSync(bundledSpecPath), true, "mcp/spec.js must be bundled alongside server.mjs");
    const rootSpecPath = path.resolve(__dirname, "..", "spec.js");
    if (fs.existsSync(rootSpecPath)) {
      assert.equal(
        fs.readFileSync(bundledSpecPath).equals(fs.readFileSync(rootSpecPath)),
        true,
        "mcp/spec.js drifted from root spec.js; run `npm --prefix mcp run sync-spec`"
      );
    }
  });

  // 2. .kurocat v2 full generation & validation
  await test("generate_cat_skin produces valid .kurocat v2 with extended parts, gradients, textures & >256 marks", async () => {
    const res = await handleToolCall("generate_cat_skin", {
      name: "V2 Starlight Tabby",
      author: "Tester",
      preset: "tabby",
      palette: {
        body: "#8C7D6B",
        headBody: "#958674",
        irisLeft: "#5EA3F5",
        irisRight: "#E8B938",
        pupilLeft: "#111111",
        pupilRight: "#111111",
        hindLeg: "#756756",
        hindPaw: "#EFE8DC",
      },
      shape: {
        build: "standard",
        bodyWidth: 1.12,
        earSpacing: 1.08,
        armLength: 1.05,
        hindLegWidth: 1.1,
      },
      regions: [
        {
          space: "leftArm",
          fill: "#EFE8DC",
          anchors: [
            { x: 10, y: -8 },
            { x: 60, y: -8 },
            { x: 60, y: 8 },
            { x: 10, y: 8 },
          ],
        },
        {
          space: "hindLeg",
          fill: "#5E5244",
          anchors: [
            { x: 12, y: -6 },
            { x: 48, y: -6 },
            { x: 48, y: 6 },
            { x: 12, y: 6 },
          ],
        },
      ],
      marks: makeMarks(400, "rightArm"),
      partGradients: {
        body: { from: "#8C7D6B", to: "#6B5E4E", stop: 0.55 },
        tail: { from: "#756756", to: "#3F372E", stop: 0.6 },
      },
      partTextures: {
        head: TINY_PNG_B64,
        leftIris: TINY_PNG_B64,
      },
      partTextureOptions: {
        hideDefaultPupil: true,
        hideDefaultNose: false,
        hideDefaultMouth: false,
      },
      decorations: [
        {
          png: TINY_PNG_B64,
          anchor: "headTop",
          offsetX: 0,
          offsetY: -12,
          scale: 0.9,
          rotation: 5,
        },
      ],
    });
    assert.equal(res.isError, undefined);
    const parsed = JSON.parse(res.content[0].text);
    assert.equal(parsed.ok, true);
    assert.equal(parsed.formatVersion, 2);
    assert.equal(parsed.skin.formatVersion, 2);
    assert.equal(parsed.skin.marks.length, 400);
    assert.equal(validateCatSkin(parsed.skin).valid, true);
  });

  await test("validateCatSkin accepts exactly 1024 marks (v2 max limit)", () => {
    const skin = {
      formatVersion: 2,
      name: "1024 Marks Cat",
      palette: { body: "#22242A", stripes: "#444854" },
      marks: makeMarks(1024, "body"),
    };
    const res = validateCatSkin(skin);
    assert.equal(res.valid, true, res.errors.join("; "));
  });

  await test("validateCatSkin rejects 1025 marks (>1024 limit)", () => {
    const skin = {
      formatVersion: 2,
      name: "Too Many Marks",
      palette: { body: "#22242A", stripes: "#444854" },
      marks: makeMarks(1025, "body"),
    };
    const res = validateCatSkin(skin);
    assert.equal(res.valid, false);
    assert.ok(res.errors.some((e) => e.includes("1024")));
  });

  await test("validateCatSkin remains backwards-compatible with .kurocat v1", () => {
    const v1Skin = {
      formatVersion: 1,
      name: "Classic V1 Black",
      palette: { body: "#161618", iris: "#C7F03E" },
      shape: { build: "standard" },
      headSurface: "dome",
    };
    const res = validateCatSkin(v1Skin);
    assert.equal(res.valid, true, res.errors.join("; "));
    assert.equal(res.formatVersion, 1);
  });

  await test("validateCatSkin rejects invalid colors, invalid formatVersion, invalid partGradients & invalid partTextures", () => {
    assert.equal(validateCatSkin({ formatVersion: 3, name: "Future", palette: { body: "#112233" } }).valid, false);
    assert.equal(validateCatSkin({ formatVersion: 2, name: "Bad Color", palette: { body: "red" } }).valid, false);
    assert.equal(validateCatSkin({ formatVersion: 2, name: "", palette: { body: "#112233" } }).valid, false);
    assert.equal(
      validateCatSkin({
        formatVersion: 2,
        name: "Bad Gradient",
        palette: { body: "#112233" },
        partGradients: { body: { from: "#112233", to: "not-hex" } },
      }).valid,
      false
    );
    assert.equal(
      validateCatSkin({
        formatVersion: 2,
        name: "Bad Texture",
        palette: { body: "#112233" },
        partTextures: { head: "not-a-valid-png" },
      }).valid,
      false
    );
  });

  // 3. .kurokb v1 generation & validation
  await test("generate_keyboard_theme produces full valid .kurokb v1 theme", async () => {
    const res = await handleToolCall("generate_keyboard_theme", {
      name: "Matcha Cream 65%",
      author: "Tester",
      colors: {
        key: "#F6F3EA",
        accent: "#6B8F71",
        deck: "#DCE2D6",
        darkText: true,
      },
    });
    assert.equal(res.isError, undefined);
    const parsed = JSON.parse(res.content[0].text);
    assert.equal(parsed.ok, true);
    assert.equal(parsed.keyboard.formatVersion, 1);
    for (const k of ["mouseBody", "mouseBorder", "wheel", "base", "deck", "key", "keyBorder", "accent"]) {
      assert.match(parsed.keyboard.colors[k], /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/);
    }
    assert.equal(validateKeyboardSkin(parsed.keyboard).valid, true);
  });

  await test("validateKeyboardSkin rejects malformed .kurokb payloads", () => {
    assert.equal(validateKeyboardSkin(null).valid, false);
    assert.equal(validateKeyboardSkin({ formatVersion: 2, name: "Bad Ver", colors: { key: "#FFFFFF" } }).valid, false);
    assert.equal(validateKeyboardSkin({ formatVersion: 1, name: "", colors: { key: "#FFFFFF" } }).valid, false);
    assert.equal(validateKeyboardSkin({ formatVersion: 1, name: "No Key", colors: { deck: "#EEEEEE" } }).valid, false);
    assert.equal(validateKeyboardSkin({ formatVersion: 1, name: "Bad Hex", colors: { key: "#FFF" } }).valid, false);
    assert.equal(validateKeyboardSkin({ formatVersion: 1, name: "Bad DarkText", colors: { key: "#FFFFFF", darkText: "yes" } }).valid, false);
  });

  // 4. MCP JSON-RPC direct handler tests
  await test("JSON-RPC initialize, ping, tools/list, resources/read, prompts/get & tools/call succeed", async () => {
    const init = await handleMessage({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} });
    assert.equal(init.result.serverInfo.version, "2.0.0");

    const ping = await handleMessage({ jsonrpc: "2.0", id: 2, method: "ping" });
    assert.deepEqual(ping.result, {});

    const tList = await handleMessage({ jsonrpc: "2.0", id: 3, method: "tools/list" });
    assert.equal(tList.result.tools.length, TOOLS.length);

    const specRes = await handleMessage({
      jsonrpc: "2.0",
      id: 4,
      method: "resources/read",
      params: { uri: "kurocat://spec/skin-format" },
    });
    assert.ok(specRes.result.contents[0].text.includes("1024"));

    const promptRes = await handleMessage({
      jsonrpc: "2.0",
      id: 5,
      method: "prompts/get",
      params: { name: "design_my_cat", arguments: { description: "Fluffy ginger cat", cat_name: "Mochi" } },
    });
    assert.ok(promptRes.result.messages[0].content.text.includes("Mochi"));

    const valCall = await handleMessage({
      jsonrpc: "2.0",
      id: 6,
      method: "tools/call",
      params: {
        name: "validate_kurocat_json",
        arguments: {
          kind: "cat",
          json: { formatVersion: 2, name: "Smoke Cat", palette: { body: "#181A1F" }, marks: makeMarks(300) },
        },
      },
    });
    const valParsed = JSON.parse(valCall.result.content[0].text);
    assert.equal(valParsed.valid, true);
  });

  // 5. Real stdio transport smoke test (newline JSON + Content-Length framing)
  await test("stdio transport handles both NDJSON and Content-Length framing cleanly", async () => {
    const runStdio = (payload) =>
      new Promise((resolve, reject) => {
        const child = spawn(process.execPath, [SERVER_PATH], { stdio: ["pipe", "pipe", "pipe"] });
        let stdout = "";
        let stderr = "";
        child.stdout.on("data", (d) => { stdout += d.toString("utf8"); });
        child.stderr.on("data", (d) => { stderr += d.toString("utf8"); });
        child.on("error", reject);
        child.on("close", (code) => {
          if (code !== 0) reject(new Error(`Server exited ${code}: ${stderr}`));
          else resolve({ stdout, stderr });
        });
        child.stdin.end(payload);
      });

    // NDJSON mode
    const ndRes = await runStdio(JSON.stringify({ jsonrpc: "2.0", id: 10, method: "initialize" }) + "\n");
    const ndParsed = JSON.parse(ndRes.stdout.trim());
    assert.equal(ndParsed.id, 10);
    assert.equal(ndParsed.result.serverInfo.version, "2.0.0");

    // Content-Length framing mode
    const body = JSON.stringify({ jsonrpc: "2.0", id: 11, method: "ping" });
    const clPayload = `Content-Length: ${Buffer.byteLength(body, "utf8")}\r\n\r\n${body}`;
    const clRes = await runStdio(clPayload);
    assert.ok(clRes.stdout.startsWith("Content-Length:"));
    const clJson = clRes.stdout.split("\r\n\r\n")[1];
    assert.equal(JSON.parse(clJson).id, 11);
  });

  // 6. Standalone npm pack + symlink bin invocation smoke test (no parent ../spec.js)
  await test("npm pack tarball works standalone without parent ../spec.js and launches via bin symlink", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "kurocat-mcp-pack-"));
    try {
      const npmCmd = process.platform === "win32" ? "npm.cmd" : "npm";
      const packOut = execFileSync(npmCmd, ["pack", __dirname, "--silent"], {
        cwd: tmpDir,
        encoding: "utf8",
      }).trim();
      const tarballName = packOut.split(/\r?\n/).pop().trim();
      const tarballPath = path.join(tmpDir, tarballName);
      assert.equal(fs.existsSync(tarballPath), true, `Expected packed tarball at ${tarballPath}`);

      const extractDir = path.join(tmpDir, "isolated", "nested");
      fs.mkdirSync(extractDir, { recursive: true });
      execFileSync("tar", ["-xzf", tarballPath, "-C", extractDir]);

      const unpackedDir = path.join(extractDir, "package");
      const unpackedServer = path.join(unpackedDir, "server.mjs");
      const unpackedSpec = path.join(unpackedDir, "spec.js");
      const parentSpec = path.resolve(unpackedDir, "..", "spec.js");
      assert.equal(fs.existsSync(unpackedServer), true, "Packed tarball must include server.mjs");
      assert.equal(fs.existsSync(unpackedSpec), true, "Packed tarball must include spec.js");
      assert.equal(fs.existsSync(parentSpec), false, "Isolated unpack directory must not contain parent ../spec.js");

      const binDir = path.join(tmpDir, "bin");
      fs.mkdirSync(binDir, { recursive: true });
      const symlinkPath = path.join(binDir, "kurocat-mcp");
      fs.symlinkSync(unpackedServer, symlinkPath);

      const res = await new Promise((resolve, reject) => {
        const child = spawn(process.execPath, [symlinkPath], {
          cwd: tmpDir,
          stdio: ["pipe", "pipe", "pipe"],
        });
        let stdout = "";
        let stderr = "";
        child.stdout.on("data", (d) => { stdout += d.toString("utf8"); });
        child.stderr.on("data", (d) => { stderr += d.toString("utf8"); });
        child.on("error", reject);
        child.on("close", (code) => {
          if (code !== 0) reject(new Error(`Symlink server exited ${code}: ${stderr}`));
          else resolve({ stdout, stderr });
        });
        child.stdin.end(JSON.stringify({ jsonrpc: "2.0", id: 99, method: "initialize", params: {} }) + "\n");
      });

      assert.ok(res.stdout.trim().length > 0, "Symlink invocation must emit MCP initialize response (not silent exit)");
      const parsed = JSON.parse(res.stdout.trim());
      assert.equal(parsed.id, 99);
      assert.ok(parsed.result.protocolVersion, "Expected protocolVersion in initialize response");
      assert.equal(parsed.result.serverInfo.name, "kurocat-mcp");
      assert.equal(parsed.result.serverInfo.version, "2.0.0");
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  console.log(`\n✅ All ${passed} kurocat-mcp v2.0.0 tests passed!`);
}

run().catch((err) => {
  console.error("\n❌ kurocat-mcp test failed:", err);
  process.exit(1);
});
