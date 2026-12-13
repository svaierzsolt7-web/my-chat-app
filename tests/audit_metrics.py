"""Collect repeatable fixture performance evidence; no live network or production data."""
import json
import statistics
import time
from pathlib import Path
from acceptance_matrix import NexusAcceptance, ART

NexusAcceptance.setUpClass()
case=NexusAcceptance()
case.setUp()
results=[]
try:
    for device,width,height in [("desktop",1440,900),("mobile",390,844)]:
        loads=[]
        for i in range(3):
            page=case.context(width,height,device=="mobile")
            before=time.perf_counter()
            start_requests=len(case.requests)
            page.goto("https://nexus.test/")
            page.wait_for_function("nxReleaseNotesReady && !nxVersionBusy")
            loads.append({"ready_ms":round((time.perf_counter()-before)*1000,1),
                          "routed_requests":len(case.requests)-start_requests,
                          "dom_nodes":page.evaluate("document.querySelectorAll('*').length")})
            page.close()
        page=case.context(width,height,device=="mobile")
        page.goto("https://nexus.test/")
        page.wait_for_function("nxReleaseNotesReady && !nxVersionBusy")
        page.evaluate("user={id:'fixture'}; $('auth').hidden=true; $('app').hidden=false; openCreate()")
        cdp=page.context.new_cdp_session(page)
        cdp.send("Performance.enable")
        cdp.send("HeapProfiler.collectGarbage")
        def snapshot():
            data={r["name"]:r["value"] for r in cdp.send("Performance.getMetrics")["metrics"]}
            return {"dom_nodes":data.get("Nodes"),"js_heap_mib":round(data.get("JSHeapUsedSize",0)/1024**2,3),
                    "documents":data.get("Documents"),"listeners":data.get("JSEventListeners")}
        start=snapshot()
        durations=[]
        for i in range(20):
            tick=time.perf_counter()
            page.locator("#closeDialog").click()
            page.evaluate("openCreate()")
            page.locator("#dialogTitle").wait_for(state="visible")
            durations.append(round((time.perf_counter()-tick)*1000,1))
        cdp.send("HeapProfiler.collectGarbage")
        end=snapshot()
        results.append({"device":device,"cold_loads":loads,
                        "median_fixture_ready_ms":statistics.median(x["ready_ms"] for x in loads),
                        "median_dialog_reopen_ms":statistics.median(durations),
                        "dialog_reopens":20,"before":start,"after":end})
        page.close()
    data={"scope":"Chromium synthetic fixture, local routed requests, not production latency or proof of no memory leaks",
          "results":results,"page_errors":case.errors,"unexpected_requests":case.unexpected}
    ART.mkdir(parents=True,exist_ok=True)
    (ART/"performance-metrics.json").write_text(json.dumps(data,indent=2))
    print("PERFORMANCE METRICS "+json.dumps(data))
    if case.errors or case.unexpected:
        raise RuntimeError("Unexpected browser errors or requests; inspect metrics")
finally:
    case.doCleanups()
    NexusAcceptance.doClassCleanups()
