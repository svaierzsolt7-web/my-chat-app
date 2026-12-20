# Nexus 3D Studio 1.0.1

## If the desk shows “Selection changed”

Version 1.0.1 lets you approve a plan that only adds objects after you change the selection in the same scene. It also puts **Apply reviewed changes** and **Reject** above the object list. Any plan with an edit still checks the selected meshes and transforms. If the selection changes for an edit, click **Reject**, select the intended meshes, then choose **Refresh selection → Preview plan → Send to Blender for approval** in Nexus.

To update, save your work, click **Stop connection** in Blender, then disconnect in Nexus. In **Edit → Preferences → Add-ons**, disable and remove the previous Nexus 3D Studio add-on. Restart Blender, install the new version and pair again. Leave Ollama and its downloaded models installed.

## Pair once per session

1. Sign into [Nexus](https://svaierzsolt7-web.github.io/my-chat-app/) as the owner on the same computer as Blender. Open **Nexus AI → 3D Studio → Connection** and download the add-on.
2. In Blender, use **Edit → Preferences → Add-ons → ▾ → Install from Disk**. Select either the single file `nexus_studio.py` from Nexus or the packaged add-on ZIP, and enable **Nexus 3D Studio**. The panel heading should read **Nexus 3D Studio 1.0.1**.
3. In a 3D Viewport, switch to **Object Mode**, press **N**, choose **Nexus**, then **Start and copy pairing code**. Paste into the pairing field in 3D Studio and click **Pair**. Allow the local connection for this site if the browser prompts. Never send the code in a message.
4. Go back to main chat and type **Build me a desk on Blender**. Nexus shows a scale preview in chat and queues the built-in plan for review on the paired computer. Review the object list in Blender's Nexus panel and choose **Apply reviewed changes**. Use **Ctrl+Z** in Blender to undo. Check the result with **Refresh selection**. Save your project in Blender as usual.
5. Select an unlocked mesh, then try **Make selected red** or **Move selected up 2**. Try **Make selected red in Blender** in chat. For a preview first, ask **Preview a red cube in Blender**. The `Blender:` shortcut still opens the manual editor. Use Material Preview to see colours. Reject unwanted plans in Blender. The scale preview shows object bounds, not rendered geometry.

The add-on has no auto-update mechanism. The one-time code expires after 10 minutes. The session ends after two hours, loading another file or stopping the bridge. On reload, sign-out, an occupied port or an expired pairing, stop the connection and start it again. Close any standalone connector before using Blender. Use Blender's Stop connection before leaving a shared PC.

## More requests in main chat

- **Is Blender connected?** checks the pairing on this PC and reports how many objects are editable. This check stays out of both chat models.
- **Build me a gaming desk with a chair in Blender** includes a monitor, keyboard and mouse. **Preview a desk with two blue chairs in Blender** shows the layout before sending.
- **Move selected up 2 and paint it blue in Blender** combines both changes into one approval. You can chain up to four supported selection edits with “and” or “then”.
- **Resize selected to 2 x 3 x 1 in Blender** sets XYZ dimensions. **Scale selected by 150% in Blender** scales each editable mesh around its own origin.

## Local answers and coding

The desk, chair, workstation, basic shapes and common selection edits need no model. Custom plans use your installed local model and wait for you to review the preview before sending. Chat can recognise a correction such as **No, on Blender** immediately after **Build me a desk**. Local scene requests and previews are temporary and are excluded from saved chat history. For custom plans and general chat, install [Ollama](https://ollama.com/download/windows) and download a model once, for example with `ollama pull qwen2.5-coder:7b`. Use `qwen2.5-coder:3b` on lower-memory hardware. You can select an installed local GGUF model in **Connection → Refresh connection**. Cloud entries are excluded. For additional isolation, disable Ollama cloud features in its settings or set `OLLAMA_NO_CLOUD=1` before starting Ollama. Chat without Blender is also supported by running `py nexus_studio.py` from its directory with Python 3.10+ and using the code printed in that terminal.

- **Pairing leaves chat unchanged.** Choose **Back to chat** to return to the same conversation. Use **Use local chat** in the chat toolbar once a model is available, or **Use hosted chat** to start a separate conversation on OpenRouter. Switching asks before clearing a draft or temporary conversation. Your source preference survives a reload. The key, local transcript and examples do not. Sign-in and owner verification still require Nexus. The gateway never receives local chat or scene plans. Losing the connection does not redirect to a hosted model. Open **Chats** in Hosted mode to return to saved conversations.
- **Research** in Local mode asks before sending the current public topic for lookup. Optional free reviewers are off by default. They can suggest relevant passage IDs. Nexus discards their prose and sends the selected public passages to the PC for synthesis. Check the sources. Model judgements can be wrong.
- **Teach** accepts question and corrected-answer pairs. Export JSONL before closing to keep them. Import a saved set and reuse up to three matching examples per local question. This is retrieval, not weight training.
- **Engineer** accepts source text. Local replies can check fenced Python and JSON syntax and request a single revision. Hosted replies can check JavaScript and JSON. Neither path runs generated code. Context, hardware, time, file size and provider limits apply.

## Limits and safety

The separate Python process listens only on 127.0.0.1 port 38473. It restricts browser origins, pairs once and holds a random session key in memory. The local code grants access to the local connector. Keep it private. No Nexus access token goes to the connector. Blender sends a selection snapshot containing names and transforms, not scene files. HTTP cannot apply edits. Blender approves and runs typed operations on its main thread. No generated scripts, remote file paths, deletion, automatic saving or arbitrary command execution.

Supported new meshes include cubes, spheres, cylinders, cones and tori. A plan can contain up to 64 operations. Edits use absolute location, dimensions, XYZ Euler degrees and RGBA values. Use positive sizes and colours in 0–1. Select up to 32 simple, local XYZ meshes in Object Mode. Rigged, linked, animated, parented, constrained, modified and transform-locked objects are excluded. Recolouring requires a single-user mesh with at most one material. Every plan is restricted to the original scene and requires Object Mode for approval. The manual JSON field still accepts up to 250 new objects with the original format.

## Verification

Run `blender -b --factory-startup --python-exit-code 3 --python integrations/blender/test_scene.py` from the repository root in a test session with the connector stopped. Run `python3 integrations/blender/test_model.py` to check the local inference adapter using fixtures. The Blender test uses disposable objects and a real loopback connection. It never contacts a live account.
