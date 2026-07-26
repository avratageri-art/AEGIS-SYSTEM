import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("Vite does not inject the Gemini API key into browser code", async () => {
  const config = await readFile(new URL("../vite.config.ts", import.meta.url), "utf8");
  assert.doesNotMatch(config, /process\.env\.GEMINI_API_KEY|VITE_GEMINI_API_KEY/);
});

test("the browser service calls the server investigation endpoint", async () => {
  const service = await readFile(
    new URL("../src/services/geminiService.ts", import.meta.url),
    "utf8",
  );
  assert.match(service, /\/api\/investigate/);
  assert.doesNotMatch(service, /GoogleGenAI|GEMINI_API_KEY/);
});
