"""Measure compact cosmetics with the Nexus browser fixture and local RTP.

Start a loopback test TURN server and set NEXUS_TEST_TURN_PORT.
Pass another checkout as the first positional argument to measure a baseline.
"""
import importlib.util
import json
import os
import sys
from pathlib import Path


site = Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parents[1])
spec = importlib.util.spec_from_file_location("nexus_fixture", site / "tests" / "test_browser.py")
fixture = importlib.util.module_from_spec(spec)
spec.loader.exec_module(fixture)
suite = fixture.NexusBrowserTests
suite.setUpClass()
test = suite()
test.setUp()
try:
    test.page.set_viewport_size({"width": 1440, "height": 900})
    test.page.emulate_media(reduced_motion="no-preference")
    test.load()
    session = test.context.new_cdp_session(test.page)
    session.send("Performance.enable")
    test.page.evaluate("""() => {
        document.documentElement.dataset.profileMotion = 'true';
        document.documentElement.dataset.reduceMotion = 'false';
        const grid = document.createElement('main');
        grid.id = 'nexus-benchmark';
        grid.style.cssText = 'position:fixed;inset:0;display:grid;overflow:auto;grid-template-columns:repeat(12,1fr);grid-auto-rows:81px;place-items:center;background:#1a1b26;z-index:99999';
        const themes = Object.keys(NX_PREMIUM_THEMES);
        for (let i = 0; i < 240; i++) {
            const avatar = document.createElement('div');
            avatar.className = 'avatar';
            avatar.style.cssText = 'position:relative;width:42px;height:42px;';
            avatar.textContent = (i % 9) + 1;
            nxWearPaint(avatar, 'avatar', {frame:themes[i % themes.length]});
            grid.append(avatar);
        }
        document.body.append(grid);
    }""")
    test.page.wait_for_function(
        "document.querySelector('#nexus-benchmark img').complete && [...document.querySelectorAll('#nexus-benchmark img')].some(i=>!i.src.includes('-still.'))"
    )
    test.page.wait_for_timeout(1100)
    result = test.page.evaluate("""async ({source,port}) => {
        const call = eval(source)(port);
        const gaps = [];
        const mark = performance.now();
        let prior = mark;
        await new Promise(resolve => {
            function tick(now) {
                gaps.push(now - prior);
                prior = now;
                if (now - mark < 5500) requestAnimationFrame(tick);
                else resolve();
            }
            requestAnimationFrame(tick);
        });
        gaps.shift();
        const total = gaps.reduce((sum, gap) => sum + gap, 0);
        gaps.sort((a,b) => a-b);
        const images = [...document.querySelectorAll('#nexus-benchmark img')];
        return {
            entries:images.length,
            animated:images.filter(image => !image.src.includes('-still.')).length,
            p95_frame_ms: Math.round(gaps[Math.floor(gaps.length * .95)] * 10) / 10,
            mean_raf_hz: Math.round(gaps.length / total * 10000) / 10,
            long_frames: gaps.filter(gap => gap > 34).length,
            delivery: (await call).receiving
        };
    }""", {
        "source": (site / "tests" / "webrtc-loopback.js").read_text(),
        "port": int(os.environ["NEXUS_TEST_TURN_PORT"])
    })
    metrics = {entry["name"]: entry["value"] for entry in session.send("Performance.getMetrics")["metrics"]}
    result["js_heap_mib"] = round(metrics["JSHeapUsedSize"] / 1024**2, 2)
    result["dom_nodes"] = metrics["Nodes"]
    print(json.dumps(result, indent=2))
finally:
    test.doCleanups()
    suite.doClassCleanups()
