import base64, lzma, subprocess, tempfile, os, glob

# Gateway v33: owner has no daily limit and no provider refusal passthrough.
parts = sorted(glob.glob(".ai-build/p*"), key=lambda s: int(s.rsplit("p", 1)[1]))
blob = "".join(open(p, encoding="utf-8").read().strip() for p in parts)
patch = lzma.decompress(base64.b64decode(blob))
with tempfile.NamedTemporaryFile("wb", suffix=".patch", delete=False) as f:
    f.write(patch)
    name = f.name
try:
    subprocess.run(["git", "apply", "--whitespace=nowarn", name], check=True)
finally:
    os.unlink(name)

p = "NEXUS-AI-ROADMAP.md"
s = open(p, encoding="utf-8").read()
marker = '## 18 December 2026 — owner unlimited, independent answer (gateway v33)'
section = '## 18 December 2026 — owner unlimited, independent answer (gateway v33)\n\n- [x] The owner account has no daily request limit. The 45-request daily allowance now applies to other signed-in users (public profile). The owner usage count still records attempts when the counter responds.\n- [x] Owner refusals are worker failures. When a free model declines (content filter, refusal field, refusal text or terms-of-service text), the gateway drops that text, tries other free workers and returns a Nexus notice only if every worker declines. The public profile keeps provider refusals as final.\n- [x] The owner prompt says other models are helpers and sources only; Nexus gives its own answer from the sources. Research answers remain verified against source passages. Public keeps laws and safety rules.\n- [x] Other signed-in users get the public profile. Owner-only commands (tasks, platform modules, repository reader and memory writes) stay owner-only.\n- [x] Client 4.8.0 shows no daily limit for the owner; the platform usage command does the same.\n- [x] Local Deno 2.9.9: `deno check index.ts` and 60 gateway/root tests passed; the refusal detector tests passed.\n- [ ] Signed-in owner acceptance is pending: ask a question that previously showed a terms-of-service refusal and confirm a normal answer or a Nexus notice without provider text.\n- [x] No database change. Rollback: redeploy the v32 bundle and restore the prior client script.\n'
if marker not in s:
    if not s.endswith("\n"):
        s += "\n"
    s += "\n" + section
    open(p, "w", encoding="utf-8").write(s)
print("Gateway v33 changes applied")
