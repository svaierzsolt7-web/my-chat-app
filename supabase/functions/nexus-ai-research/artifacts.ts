// Local parse checks only. Never resolve imports, run scripts or echo parser errors.
// deno-lint-ignore no-import-prefix -- The Edge Function deploys without an import map.
import { parse } from "npm:acorn@8.15.0";

type Check = { kind: string; ok: boolean; detail: string };
const ok = (kind: string, detail: string): Check => ({
  kind,
  ok: true,
  detail,
});
const fail = (kind: string, detail: string): Check => ({
  kind,
  ok: false,
  detail,
});
const limit = 16_000;
const maxChecks = 5;

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function manifest(value: unknown): Check {
  const kind = "package.json";
  if (!record(value)) return fail(kind, "The manifest must be a JSON object.");
  if ("type" in value && value.type !== "module" && value.type !== "commonjs") {
    return fail(kind, "Set the package type to module or commonjs.");
  }
  for (
    const key of [
      "scripts",
      "dependencies",
      "devDependencies",
      "peerDependencies",
      "optionalDependencies",
      "engines",
    ]
  ) {
    const section = value[key];
    if (section === undefined) continue;
    if (
      !record(section) ||
      Object.entries(section).some(([k, v]) =>
        !k.trim() || typeof v !== "string" || !v.trim()
      )
    ) {
      return fail(kind, "Use nonempty names and string values in " + key + ".");
    }
  }
  const prod = value.dependencies, dev = value.devDependencies;
  if (
    record(prod) && record(dev) &&
    Object.keys(prod).some((key) =>
      Object.hasOwn(dev, key) && prod[key] !== dev[key]
    )
  ) {
    // Different ranges can overlap. Do not assert a conflict without resolving them.
    return ok(
      kind,
      "JSON parsed. Review different version ranges for the same direct and development dependency.",
    );
  }
  return ok(
    kind,
    "JSON parsed and basic manifest fields checked. Dependency versions were not resolved.",
  );
}

function json(text: string, explicitManifest: boolean, offset: number): Check {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch (error) {
    // V8 messages may contain arbitrary input. Extract only numeric coordinates.
    const coords = error instanceof SyntaxError &&
      /\(line (\d{1,5}) column (\d{1,5})\)$/.exec(error.message);
    const at = coords
      ? " at line " + (offset + Number(coords[1])) + ", column " + coords[2]
      : "";
    return fail(
      explicitManifest ? "package.json" : "JSON",
      "Invalid JSON" + at + ".",
    );
  }
  return explicitManifest ? manifest(value) : ok("JSON", "Valid JSON syntax.");
}

function javascript(text: string, label: string, offset: number): Check {
  const kind = "JavaScript";
  // Plain .js may be a classic script or an ES module.
  const modes: ("module" | "script")[] = label === "mjs"
    ? ["module"]
    : label === "cjs"
    ? ["script"]
    : ["module", "script"];
  let location = "";
  for (const sourceType of modes) {
    try {
      parse(text, {
        ecmaVersion: 2025,
        sourceType,
        allowReturnOutsideFunction: label === "cjs",
      });
      return ok(
        kind,
        "Parsed as an ES2025 " + sourceType + ". Code was not run.",
      );
    } catch (error) {
      if (!(error instanceof SyntaxError)) {
        return fail(
          kind,
          "Parsing could not complete. Try a smaller or less deeply nested example.",
        );
      }
      const loc = (error as { loc?: { line: number; column: number } }).loc;
      if (!location && loc) {
        location = " at line " + (loc.line + offset) + ", column " +
          (loc.column + 1);
      }
    }
  }
  return fail(kind, "Could not parse ES2025 syntax" + location + ".");
}

function inspect(text: string, label: string, offset: number) {
  if (label === "json" || label === "package.json") {
    return json(text, label === "package.json", offset);
  }
  return javascript(text, label, offset);
}

function scan(text: string, filename: string): Check[] {
  const name = filename.slice(-256).toLowerCase();
  // Attachments truncated by the UI are fragments, not whole documents.
  if (/\(first \d+ characters\)$/.test(name)) return [];
  const file = /(?:^|[\\/])package\.json$/.test(name)
    ? "package.json"
    : /\.(js|mjs|cjs|json)$/.exec(name)?.[1];
  if (text.length > limit) {
    return [fail("Input", "Static check limited to 16,000 characters.")];
  }
  if (file) return [inspect(text, file, 0)];
  const checks: Check[] = [];
  const lines = text.split(/\r\n?|\n/);
  let fence = "", label = "", start = 0;
  for (const [index, line] of lines.entries()) {
    if (!fence) {
      const opening = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
      if (!opening) continue;
      fence = opening[1];
      const language = opening[2].trim().toLowerCase();
      label = /^json\s+package\.json$/.test(language)
        ? "package.json"
        : /^(js|javascript|mjs|cjs|json|package\.json)(?:\s|$)/.exec(language)
          ?.[1] ?? "";
      start = index + 1;
      continue;
    }
    const close = /^ {0,3}(`{3,}|~{3,})\s*$/.exec(line);
    if (!close || close[1][0] !== fence[0] || close[1].length < fence.length) {
      continue;
    }
    if (label) {
      if (checks.length === maxChecks) {
        checks[maxChecks - 1] = fail(
          "Input",
          "Too many code blocks. Split the input into groups of five.",
        );
        return checks;
      }
      checks.push(inspect(lines.slice(start, index).join("\n"), label, start));
    }
    fence = "";
  }
  if (fence && label) {
    checks[Math.min(checks.length, maxChecks - 1)] = fail(
      "Code block",
      "Unclosed fence on line " + start + ".",
    );
  }
  return checks;
}

export function inspectArtifacts(text: string, filename = "") {
  const checks = scan(text, filename);
  return { checks, invalid: checks.some((c) => !c.ok) };
}

// This larger bound is only for a verified public repository blob.
export function inspectRepositoryFile(text:string,path:string):Check {
  if(text.length>120000)return fail("Input","File exceeds the 120,000 character static check limit.");
  const kind=/(?:^|\/)package\.json$/i.test(path)?"package.json":/\.(js|mjs|cjs|json)$/i.exec(path)?.[1].toLowerCase();
  if(!kind)return fail("Input","Unsupported source type.");
  return inspect(text,kind,0);
}
